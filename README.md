# MinTX WorkTrack — integrated development build

Original React screens/assets retained. Backend uses FastAPI and MongoDB, with a role-scoped state API and explicit server actions. No demo accounts are seeded. Initial admin is created on first startup. All employee/HR accounts must be created by authorized staff.

## Windows setup (PowerShell)
Install Python 3.11 or 3.12, Node 22.12+ (or 24), MongoDB Community Server, and Android Studio (for APK). Start MongoDB locally or set MONGO_URI to Atlas.

Terminal 1:
```
cd Backend
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe setup_env.py
.\.venv\Scripts\python.exe download_models.py
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```
Swagger: http://localhost:8000/docs. Health: http://localhost:8000/api/health.
Model downloads require internet. Keep the encryption key and JWT secret private and back up the encryption key securely. Never commit .env.

Terminal 2:
```
cd Frontend
Copy-Item .env.example .env
npm install
npm run dev
```
Open the Vite URL. Select Admin, sign in with username `admin` and the password you chose. Create HR and Employee accounts from Users. Log out and test each portal. The session is memory-only; refreshing requires login. The original package lock needs npm install to resolve the added Capacitor packages.

## APK
Deploy backend behind HTTPS with persistent MongoDB (Atlas or your own server). Set Frontend/.env VITE_API_URL to the deployed HTTPS URL ending /api. Configure backend CORS for the actual frontend and Capacitor origin. Then:
```
cd Frontend
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
In AndroidManifest.xml add CAMERA permission if needed, test WebView camera access on a physical device, and build a signed release APK in Android Studio. Do not use localhost as the backend URL on a phone. Native Android project is generated locally, not included. Use JDK 21 for Capacitor 7. After frontend edits run npm run android:sync.

## Scope and limitations
- Face verification uses OpenCV YuNet/SFace embeddings, encrypted at rest; no raw photos retained by face endpoints. Default threshold 0.363 is a starting point, not calibrated. **No liveness or replay protection**: a photograph may fool the system. Enrollment is self-service after login, not supervised identity proofing. Do not use for payroll or production until these are addressed, along with consent, deletion/retention policy, rate limits, security review and testing. HR manual correction requires reason. Face models are downloaded separately.
- Notifications are persisted and polled every five seconds while signed in. Existing audio preferences remain local to device; no Firebase background push or automatic server break scheduler. Admin break broadcasts work through API. WFH endpoints exist but original WFH screen is commented out. Role matrix is saved but fixed server role rules are authoritative. Geofencing is not implemented. Shift assignments are saved but attendance lateness uses company shift start. Reports show recorded punches; PDF/Excel export is not fully implemented. No migration of existing browser demo data.
- Intended for one backend worker; in-process lock is not distributed. Add atomic state transitions, stronger schema validation, pagination, request limits, login throttling, backups and integration tests before production. Some original UI actions still have demo-only behavior. This is a development integration, not a certified production system.
- Python syntax checked; live MongoDB, actual face matching, frontend build and APK not verified in the delivery environment.
