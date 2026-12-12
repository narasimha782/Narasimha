import os, re, uuid, base64, json, asyncio, logging, hashlib, math
from datetime import datetime, timedelta, date, timezone
from zoneinfo import ZoneInfo
from pathlib import Path
from threading import RLock
from contextlib import asynccontextmanager
from dotenv import load_dotenv
from pydantic import BaseModel, Field, StrictStr, StrictBool
from typing import Literal, Any
from fastapi import FastAPI, HTTPException, Depends, Header, Request
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient, ReturnDocument
from pymongo.errors import DuplicateKeyError
from argon2 import PasswordHasher
import jwt
from cryptography.fernet import Fernet
load_dotenv()
TZ=ZoneInfo('Asia/Kolkata'); ph=PasswordHasher(); lock=RLock()
db=MongoClient(os.getenv('MONGO_URI','mongodb://localhost:27017'),serverSelectionTimeoutMS=5000)[os.getenv('MONGO_DB','MintxSolutions')]
secret=os.getenv('JWT_SECRET',''); key=os.getenv('FACE_KEY','')
def now(): return datetime.now(TZ)
def stamp(): return now().isoformat()
def uid(): return uuid.uuid4().hex
def fail(msg,code=400): raise HTTPException(code,msg)
def clean(x): return {k:v for k,v in x.items() if k not in ('_id','password_hash','version','face','faceScore')}
def password(p):
    if not isinstance(p,str) or len(p)<8 or len(p)>128 or not all(re.search(r,p) for r in ('[A-Z]','[a-z]','[0-9]')): fail('Password needs 8–128 characters, upper/lowercase and number')
    return ph.hash(p)
def config(): return db.config.find_one({'_id':'company'})
def setconfig(k,v): db.config.update_one({'_id':'company'},{'$set':{k:v}})
def rows(c,q=None): return [clean(x) for x in db[c].find(q or {})]
def insert(c,d): d={**d,'id':d.get('id',uid())}; db[c].insert_one(d); return clean(d)
def audit(u,a,d='',t='settings'): insert('audit',dict(actor=u['name'],role=u['role'],action=a,detail=d,type=t,time=stamp()))
def notify(title,body,to=None,users=None,kind='announcement'): insert('notifications',dict(title=title,body=body,to=to or [],users=users or [],readBy=[],type=kind,time=stamp()))
def role(u,*r):
    if u['role'] not in r: fail('Forbidden',403)
def get(c,i):
    x=db[c].find_one({'id':i});
    if not x: fail('Record not found',404)
    return x
def patch(c,i,d): get(c,i); db[c].update_one({'id':i},{'$set':d})
def today(): return now().date().isoformat()
def locked(d): return bool(db.locks.find_one({'id':d[:7],'locked':True}))
def clock(s): return datetime.fromisoformat(s).astimezone(TZ).strftime('%I:%M %p') if s else None
EMPTY=dict(checkedIn=False,inAt=None,outAt=None,onBreak=False,breakStart=None,breakMs=0,late=0,method=None)
class LoginBody(BaseModel):
    username: StrictStr = Field(min_length=1,max_length=254)
    password: StrictStr = Field(min_length=1,max_length=128)
    role: Literal['employee','hr','admin']
class FaceBody(BaseModel):
    image: StrictStr = Field(min_length=1,max_length=4_100_000)
    consent: StrictBool
class PunchBody(BaseModel):
    image: StrictStr = Field(default='',max_length=4_100_000)
class ActionBody(BaseModel):
    args: list[Any] = Field(default_factory=list,max_length=3)
def throttle(bucket, limit, seconds):
    t=datetime.now(timezone.utc); window=int(t.timestamp())//seconds
    k=hashlib.sha256(f'{bucket}:{window}'.encode()).hexdigest()
    x=db.attempts.find_one_and_update({'_id':k},{'$inc':{'count':1},'$setOnInsert':{'expires':t+timedelta(seconds=seconds*2)}},upsert=True,return_document=ReturnDocument.AFTER)
    if x['count']>limit: fail('Too many attempts. Try again later.',429)
def shift_bounds(day,u):
    cfg=config(); st=cfg['settings']; sh=db.shifts.find_one({'id':cfg['assign'].get(u['dept'])}) or {}
    start=datetime.fromisoformat(day+'T'+sh.get('start',st['shiftStart'])).replace(tzinfo=TZ)
    end=datetime.fromisoformat(day+'T'+sh.get('end',st['shiftEnd'])).replace(tzinfo=TZ)
    if end<=start: end+=timedelta(days=1)
    return start,end
def scheduled_notice(k,title,body,users=None,to=None,kind='attendance'):
    db.notifications.update_one({'id':k},{'$setOnInsert':dict(title=title,body=body,users=users or [],to=to or [],readBy=[],type=kind,time=stamp())},upsert=True)
def scheduler_tick():
    n=now()
    with lock:
        for a in db.attendance.find({'checkedIn':True,'outAt':None}):
            if locked(a['date']) or not a.get('inAt'): continue
            u=db.users.find_one({'id':a['userId']})
            if not u: continue
            end=datetime.fromisoformat(a['shiftEndAt']) if a.get('shiftEndAt') else shift_bounds(a['date'],u)[1]
            end=max(end,datetime.fromisoformat(a['inAt']))
            if n<end: continue
            b=a.get('breakMs',0)
            if a.get('onBreak') and a.get('breakStart'): b+=max(0,int((end-datetime.fromisoformat(a['breakStart'])).total_seconds()*1000))
            result=db.attendance.update_one({'id':a['id'],'outAt':None,'onBreak':a.get('onBreak',False),'breakStart':a.get('breakStart')},{'$set':dict(outAt=end.isoformat(),onBreak=False,breakStart=None,breakMs=b,autoClosed=True,needsReview=True)})
            if result.modified_count: scheduled_notice('closure:'+a['id'],'Attendance automatically closed','Missing checkout: please review with HR.',[u['id']],['hr','admin'])
        tt=config()['timetable']
        if tt.get('breakAlerts') and n.strftime('%a') in config()['settings']['workDays'] and not db.holidays.find_one({'date':today()}):
            for slot in tt.get('slots',[]):
                if not slot.get('notify'): continue
                due=datetime.fromisoformat(today()+'T'+slot['start']).replace(tzinfo=TZ)-timedelta(minutes=int(tt.get('leadMinutes',5)))
                if due<=n<due+timedelta(minutes=2): scheduled_notice('break:'+today()+':'+slot['id'],slot['label']+' reminder',slot['start']+' – '+slot['end'],to=['employee','hr'],kind='break')
async def scheduler():
    while True:
        try: await asyncio.to_thread(scheduler_tick)
        except Exception: logging.exception('Attendance scheduler failed')
        await asyncio.sleep(30)
@asynccontextmanager
async def lifespan(app):
    if len(secret)<32: raise RuntimeError('Set JWT_SECRET (32+ characters) in .env')
    Fernet(key.encode())
    db.command('ping')
    for c in ['users','attendance','leaves','notifications','announcements','wfhRequests','locks','depts','shifts','holidays','meetings','audit']:
        db[c].create_index('id',unique=True)
    db.attempts.create_index('expires',expireAfterSeconds=0)
    db.users.create_index('empId',unique=True,sparse=True)
    db.users.create_index('username',unique=True); db.users.create_index('email',unique=True)
    defaults=json.loads((Path(__file__).parent/'defaults.json').read_text())
    db.config.update_one({'_id':'company'},{'$setOnInsert':defaults},upsert=True)
    if not db.users.find_one({'role':'Admin'}):
        pw=os.getenv('ADMIN_PASSWORD',''); username=os.getenv('ADMIN_USERNAME','admin').lower()
        insert('users',dict(id=uid(),empId='Narasimha_Solution'+str(
    db.counters.find_one_and_update(
        {'_id': 'employee_sequence'},
        {'$inc': {'seq': 1}},
        upsert=True,
        return_document=ReturnDocument.AFTER
    )['seq']
).zfill(6),name='Administrator',username=username,email='admin@worktrack.local',role='Admin',dept='Administration',designation='Administrator',status='active',password_hash=password(pw),version=0,joined=today(),phone='',manager=''))
    task=asyncio.create_task(scheduler()) if os.getenv("RUN_SCHEDULER","true").lower()=="true" else None
    try: yield
    finally:
        if task:
            task.cancel()
            await asyncio.gather(task,return_exceptions=True)
app=FastAPI(title='Narasimha Solutions',lifespan=lifespan)
app.add_middleware(CORSMiddleware,allow_origins=os.getenv('CORS_ORIGINS','http://localhost:5173').split(','),allow_methods=['GET','POST'],allow_headers=['Authorization','Content-Type'])
@app.get('/api/health')
def health(): db.command('ping'); return {'ok':True}
def current(authorization:str=Header(default='')):
    try:
        p=jwt.decode(authorization.removeprefix('Bearer '),secret,algorithms=['HS256']); u=db.users.find_one({'id':p['sub'],'status':'active','version':p['v']})
        if u: return u
    except (jwt.PyJWTError, KeyError, TypeError): pass
    fail('Sign in again',401)
@app.post('/api/auth/login')
def login(d:LoginBody, request:Request):
    d=d.model_dump()
    throttle("login-ip:"+(request.client.host if request.client else "unknown"),30,900)
    throttle("login-account:"+d["username"].strip().lower(),5,900)
    ident=str(d.get('username','')).strip().lower(); u=db.users.find_one({'$or':[{'username':ident},{'email':ident},{'empId':{'$regex':'^'+re.escape(ident)+'$','$options':'i'}}],'status':'active'})
    try: valid=bool(u and ph.verify(u['password_hash'],str(d.get('password',''))))
    except Exception: valid=False
    if not valid or u['role'].lower()!=d.get('role'): fail('Incorrect credentials or portal',401)
    token=jwt.encode({'sub':u['id'],'v':u['version'],'exp':now()+timedelta(minutes=int(os.getenv("JWT_EXPIRE_MINUTES","720")))},secret,algorithm='HS256'); audit(u,'Signed in',t='user'); return {'token':token,'user':clean(u),'role':u['role'].lower()}
@app.get('/api/state')
def state(u=Depends(current)):
    admin=u['role']=='Admin'; staff=u['role'] in ('Admin','HR'); cfg=config(); own=u['id']; r=u['role'].lower()
    rec=rows('attendance',{} if staff else {'userId':own}); people=rows('users') if staff else [clean(u)]
    for p in people:
        if p['id']!=own:
            for field in ('photo','address','emergencyContact'): p.pop(field,None)
        a=next((x for x in rec if x['userId']==p['id'] and x['date']==today()),{}); p['today']={'state':a.get('state','late' if a.get('late') else 'present' if a.get('checkedIn') else 'absent'),'in':clock(a.get('inAt')),'out':clock(a.get('outAt')),'lateBy':a.get('late',0)}
    depts=rows('depts');
    for d in depts:
        ps=[p for p in people if p['dept']==d['name'] and p['status']=='active']; d.update(total=len(ps),present=sum(p['today']['state'] in ('present','late','half') for p in ps))
    ns=rows('notifications',{'$or':[{'to':r},{'users':own}]}); ns.sort(key=lambda n:n['time'],reverse=True)
    for n in ns: n['read']=own in n['readBy']
    w=rows('wfhRequests',{} if staff else {'employeeId':own}); mine=[x for x in w if x['employeeId']==own]
    locks=rows('locks');
    for i in range(12):
        dt=now().replace(day=1)-timedelta(days=1) if i==1 else now().replace(day=1)
        month=(now().year*12+now().month-1-i); dt=date(month//12,month%12+1,1); k=dt.strftime('%Y-%m')
        if not any(x['id']==k for x in locks): locks.append(dict(id=k,label=dt.strftime('%B %Y'),locked=False,by=None,at=None))
    return dict(user=clean(u),faceEnrolled=bool(u.get('face')),day=today(),records={x['id']:x for x in rec},people=people,depts=depts,settings=cfg['settings'],timetable=cfg['timetable'],perms=cfg['perms'],assign=cfg['assign'],shifts=rows('shifts'),holidays=rows('holidays'),meetings=rows('meetings'),announcements=rows('announcements'),leaves=rows('leaves',{} if staff else {'employeeId':own}),notifications=ns,wfhRequests=w,wfh=mine[-1] if mine else {'status':'none','dates':'','reason':'','verified':False},locks=locks if staff else [],audit=rows('audit') if admin else [])
def embedding(image):
    import cv2, numpy as np
    try:
        if not isinstance(image,str) or len(image)>4_100_000: fail("Invalid image size")
        raw=base64.b64decode(image.split(',')[-1],validate=True)
        if len(raw)>3_000_000: fail('Image too large')
        im=cv2.imdecode(np.frombuffer(raw,np.uint8),cv2.IMREAD_COLOR)
        if im is None or max(im.shape[:2])>2500: fail('Invalid image')
        detector=cv2.FaceDetectorYN.create(os.getenv('FACE_DETECTOR','models/face_detection_yunet_2023mar.onnx').strip(),'',(320,320)); detector.setInputSize((im.shape[1],im.shape[0])); _,faces=detector.detect(im)
        if faces is None or len(faces)!=1: fail('Exactly one clear face is required')
        model=cv2.FaceRecognizerSF.create(os.getenv('FACE_RECOGNIZER','models/face_recognition_sface_2021dec.onnx').strip(),''); v=model.feature(model.alignCrop(im,faces[0])).flatten(); norm=np.linalg.norm(v)
        if not np.isfinite(v).all() or norm<=0: fail("Invalid face features")
        return (v/norm).tolist()
    except HTTPException: raise
    except Exception: fail('Face service unavailable or invalid image',503)
@app.post('/api/face/enroll')
def enroll(d:FaceBody,u=Depends(current)):
    d=d.model_dump()
    throttle("face:"+u["id"],10,60)
    role(u,'Employee','HR');
    if u.get('face'): fail('Ask administrator to reset enrollment')
    if d.get('consent') is not True: fail('Consent required')
    v=embedding(d.get('image','')); db.users.update_one({'id':u['id'],'face':{'$exists':False}},{'$set':{'face':Fernet(key.encode()).encrypt(json.dumps(v).encode()).decode()}}); audit(u,'Face enrolled',t='user'); return {'ok':True}
def verify(u,image):
    throttle("face:"+u["id"],10,60)
    if not u.get('face'): fail('Enroll your face first')
    v=embedding(image); old=json.loads(Fernet(key.encode()).decrypt(u['face'].encode())); score=sum(a*b for a,b in zip(v,old));
    if len(v)!=len(old) or not math.isfinite(score) or score<float(os.getenv('FACE_MATCH_THRESHOLD','0.45')): fail('Face did not match',403)
    return score
@app.post('/api/attendance/{action}')
def punch(action:Literal['check-in','check-out','pause','resume'],d:PunchBody,u=Depends(current)):
    d=d.model_dump()
    role(u,'Employee','HR'); score=verify(u,d.get('image','')) if config()['settings'].get('faceId',True) else None
    with lock:
        day=today()
        if action!='check-in':
            prior=db.attendance.find_one({'userId':u['id'],'checkedIn':True,'outAt':None},sort=[('date',-1)])
            if prior: day=prior['date']
        i=u['id']+':'+day
        if locked(day): fail('Attendance period locked')
        a=db.attendance.find_one({'id':i}) or {**EMPTY,'id':i,'userId':u['id'],'date':day}; a.pop('_id',None); n=now(); t=n.isoformat()
        if action=='check-in' and not a['checkedIn']:
            st=config()['settings']; start,end=shift_bounds(day,u)
            if n>=end: fail('Shift has ended',409)
            if db.attendance.find_one({'userId':u['id'],'checkedIn':True,'outAt':None}): fail('Previous attendance still open',409)
            a['shiftEndAt']=end.isoformat(); late=max(0,int((n-start).total_seconds()/60)); a.update(checkedIn=True,inAt=t,late=late if late>st['graceMinutes'] else 0,method='Office')
        elif a['checkedIn'] and not a['outAt']:
            if action=='pause' and not a['onBreak']: a.update(onBreak=True,breakStart=t)
            elif action in ('resume','check-out') and (a['onBreak'] or action=='check-out'):
                if a['onBreak']: a['breakMs']+=int((n-datetime.fromisoformat(a['breakStart'])).total_seconds()*1000)
                a.update(onBreak=False,breakStart=None)
                if action=='check-out': a['outAt']=t
            else: fail('Invalid attendance transition',409)
        else: fail('Invalid attendance transition',409)
        a['faceScore']=score; a.pop('state',None); db.attendance.replace_one({'id':i},a,upsert=True); audit(u,action,t='attendance'); return {'ok':True}
@app.post('/api/action/{action}')
def act(action:str,d:ActionBody,u=Depends(current)):
    a=d.args
    shapes={'addUser':(dict,), 'updateUser':(str,dict),'resetPassword':(str,str,str),'setPersonStatus':(str,str),'updateProfile':(dict,), 'markRead':(str,), 'markAllRead':(), 'applyLeave':(dict,), 'decideLeave':(str,str), 'requestWfh':(dict,), 'decideWfh':(str,str),'markAttendance':(dict,), 'toggleLock':(str,), 'sendAnnouncement':(dict,), 'addShift':(dict,), 'assignShift':(str,str),'addDept':(dict,), 'updateDept':(str,dict),'removeDept':(str,), 'savePerms':(dict,), 'saveSettings':(dict,), 'saveTimetable':(dict,), 'addHoliday':(dict,), 'updateHoliday':(str,dict),'removeHoliday':(str,), 'broadcastBreak':(dict,), 'saveMeeting':(dict,), 'cancelMeeting':(str,), 'addAudit':(str,str,str)}
    shape=shapes.get(action)
    if shape is None: fail('Unknown action',404)
    if action=='decideLeave' and len(a)==3: shape+=(str,)
    if len(a)!=len(shape) or any(not isinstance(v,t) for v,t in zip(a,shape)): fail('Invalid action arguments',422)
    if len(json.dumps(a))>4_500_000: fail('Request too large',413)
    for v in a:
        if isinstance(v,dict) and any(k.startswith('$') or '.' in k or k=='_id' for k in v): fail('Invalid field name',422)
    return perform_action(action,a,u)
def perform_action(action,a,u):
    try: return action_impl(action,a,u)
    except (KeyError,ValueError,TypeError,IndexError): fail('Invalid action fields',422)
def action_impl(action,a,u):
    r=u['role']; own=u['id']
    with lock:
        if action in ('addUser','updateUser','resetPassword','setPersonStatus'):
            role(u,'Admin','HR'); target=None if action=='addUser' else get('users',a[0]); allowed=['Employee','HR'] if r=='Admin' else ['Employee']
            if target and target['role'] not in allowed: fail('Forbidden',403)
            if action in ('addUser','updateUser'):
                data=a[0] if not target else a[1]; fields={k:str(data.get(k,'')).strip() for k in ('name','email','username','role','dept','designation')}; fields['username']=fields['username'].lower(); fields['email']=fields['email'].lower()
                if fields['role'] not in allowed: fail('Forbidden role',403)
                if not all(fields.values()) or not re.fullmatch(r'[a-z0-9._-]{3,30}',fields['username']) or not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+',fields['email']): fail('Invalid account fields')
                try:
                    if target: patch('users',target['id'],fields)
                    else:
                        if data.get('password')!=data.get('confirm_password'): fail('Passwords do not match')
                        insert('users',dict(**fields,empId='Narasimha_Solution'+str(db.counters.find_one_and_update({'_id':'employee_sequence'},{'$inc':{'seq':1}},upsert=True,return_document=ReturnDocument.AFTER)['seq']).zfill(6),status='active',password_hash=password(data.get('password')),version=0,joined=today(),phone='',manager=''))
                    if not db.depts.find_one({'name':fields['dept']}): insert('depts',dict(name=fields['dept'],head=''))
                except DuplicateKeyError: fail('Username or email already exists',409)
            elif action=='resetPassword':
                if a[1]!=a[2]: fail('Passwords do not match')
                db.users.update_one({'id':target['id']},{'$set':{'password_hash':password(a[1])},'$inc':{'version':1}})
            else:
                if a[1] not in ('active','inactive'): fail('Invalid status')
                db.users.update_one({'id':target['id']},{'$set':{'status':a[1]},'$inc':{'version':1}})
        elif action=='updateProfile': patch('users',own,{k:v for k,v in a[0].items() if k in ('phone','address','emergencyContact','photo')+ (('name',) if r=='HR' else ())})
        elif action in ('markRead','markAllRead'):
            q={'$or':[{'to':r.lower()},{'users':own}]};
            if action=='markRead': q['id']=a[0]
            db.notifications.update_many(q,{'$addToSet':{'readBy':own}})
        elif action=='applyLeave':
            role(u,'Employee','HR'); x=a[0]; start=date.fromisoformat(x['from']); end=date.fromisoformat(x['to']); days=(end-start).days+1
            if days<1 or days>365: fail('Invalid leave dates')
            insert('leaves',dict(type=x['type'],reason=x['reason'],**{'from':str(start),'to':str(end)},days=days,employee=u['name'],employeeId=own,dept=u['dept'],status='pending' if r=='Employee' else 'forwarded',comment='',rejectedBy=None,trail=[dict(role=r,by=u['name'],action='submitted',comment=x['reason'],time=stamp())])); notify('New leave request',u['name'],['hr'] if r=='Employee' else ['admin'],kind='leave')
        elif action=='decideLeave':
            role(u,'HR','Admin'); x=get('leaves',a[0]); status=a[1]; comment=a[2] if len(a)>2 else ''
            if status not in ('approved','rejected') or x['employeeId']==own or x['status']!=('pending' if r=='HR' else 'forwarded'): fail('Invalid leave transition',409)
            status='forwarded' if r=='HR' and status=='approved' else status; patch('leaves',x['id'],dict(status=status,comment=comment,rejectedBy=r if status=='rejected' else None,trail=x['trail']+[dict(role=r,by=u['name'],action=status,comment=comment,time=stamp())])); notify('Leave '+status,x['type'],['admin'] if status=='forwarded' else [],[x['employeeId']],kind='leave')
        elif action=='requestWfh':
            role(u,'Employee','HR'); insert('wfhRequests',dict(dates=a[0]['dates'],reason=a[0]['reason'],employee=u['name'],employeeId=own,dept=u['dept'],status='pending',verified=False)); notify('WFH request',u['name'],['hr','admin'])
        elif action=='decideWfh':
            role(u,'HR','Admin'); x=get('wfhRequests',a[0]);
            if x['employeeId']==own or x['status']!='pending' or a[1] not in ('approved','rejected'): fail('Invalid WFH decision')
            patch('wfhRequests',a[0],{'status':a[1]}); notify('WFH '+a[1],'Request updated',users=[x['employeeId']])
        elif action=='markAttendance':
            role(u,'HR','Admin'); x=a[0]; p=get('users',x['emp']); day=str(date.fromisoformat(x['date']));
            if locked(day) or p['id']==own or p['role']=='Admin': fail('Cannot correct this attendance')
            state={'Present':'present','Late':'late','Absent':'absent','On Leave':'leave','Half Day':'half'}.get(x['status']);
            if not state or not x.get('reason'): fail('Status and reason required')
            i=p['id']+':'+day; db.attendance.update_one({'id':i},{'$setOnInsert':{**EMPTY,'userId':p['id'],'date':day},'$set':{'state':state,'correctionReason':x['reason']}},upsert=True)
        elif action=='toggleLock':
            role(u,'HR','Admin'); k=a[0]; dt=date.fromisoformat(k+'-01'); old=db.locks.find_one({'id':k}) or {}; db.locks.update_one({'id':k},{'$set':dict(label=dt.strftime('%B %Y'),locked=not old.get('locked'),by=u['name'],at=stamp())},upsert=True)
        elif action in ('sendAnnouncement','addShift','assignShift'):
            role(u,'HR','Admin')
            if action=='sendAnnouncement': insert('announcements',{**a[0],'time':stamp()}); notify(a[0]['title'],a[0]['message'],['employee','hr'])
            elif action=='addShift': insert('shifts',a[0])
            else: get('shifts',a[1]); setconfig('assign',{**config()['assign'],a[0]:a[1]})
        elif action in ('addDept','updateDept','removeDept','savePerms','saveSettings','saveTimetable','addHoliday','updateHoliday','removeHoliday','broadcastBreak','saveMeeting','cancelMeeting'):
            role(u,'Admin')
            if action=='addDept': insert('depts',a[0])
            elif action=='updateDept':
                old=get('depts',a[0]); patch('depts',a[0],a[1]); db.users.update_many({'dept':old['name']},{'$set':{'dept':a[1]['name']}})
            elif action=='removeDept':
                old=get('depts',a[0]);
                if db.users.find_one({'dept':old['name']}): fail('Department still has users')
                db.depts.delete_one({'id':a[0]})
            elif action=='savePerms': setconfig('perms',a[0])
            elif action=='saveSettings':
                st={**config()['settings'],**a[0]}; datetime.strptime(st['shiftStart'],'%H:%M'); datetime.strptime(st['shiftEnd'],'%H:%M'); setconfig('settings',st)
            elif action=='saveTimetable':
                setconfig('timetable',a[0]); setconfig('settings',{**config()['settings'],'shiftStart':a[0]['officeStart'],'shiftEnd':a[0]['officeEnd']}); notify('Timetable updated','Check your schedule',['employee','hr'])
            elif action=='addHoliday': insert('holidays',a[0]); notify('New holiday',a[0]['name'],['employee','hr'])
            elif action=='updateHoliday': db.holidays.update_one({'date':a[0]},{'$set':a[1]})
            elif action=='removeHoliday': db.holidays.delete_one({'date':a[0]})
            elif action=='broadcastBreak': notify(a[0]['label']+' reminder',a[0]['start']+' – '+a[0]['end'],['employee','hr'],kind='break')
            elif action=='saveMeeting':
                x={**a[0],'organizer':u['name']}; i=x.get('id') or uid(); x['id']=i; db.meetings.replace_one({'id':i},x,upsert=True)
            elif action=='cancelMeeting': patch('meetings',a[0],{'cancelled':True})
        elif action=='addAudit': role(u,'Admin','HR'); audit(u,str(a[0]),str(a[1]),str(a[2])); return {'ok':True}
        else: fail('Unknown action',404)
        audit(u,action,t='user' if action in ('addUser','updateUser','resetPassword','setPersonStatus') else 'settings'); return {'ok':True}
