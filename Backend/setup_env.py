from pathlib import Path
from secrets import token_urlsafe
from cryptography.fernet import Fernet
from getpass import getpass
p=Path('.env')
if p.exists(): raise SystemExit('.env already exists; edit it manually')
pw=getpass('Choose initial admin password (8+ chars, upper/lowercase and number): ')
import re
if len(pw)<8 or not all(re.search(x,pw) for x in ('[A-Z]','[a-z]','[0-9]')): raise SystemExit('Password too weak')
import json
s=Path('.env.example').read_text().replace('JWT_SECRET=\n','JWT_SECRET='+token_urlsafe(48)+'\n').replace('FACE_KEY=\n','FACE_KEY='+Fernet.generate_key().decode()+'\n').replace('ADMIN_PASSWORD=\n','ADMIN_PASSWORD='+json.dumps(pw)+'\n');p.write_text(s);print('Created .env')
