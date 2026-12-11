# PashuRaksha — Smart IoT Livestock Health Monitoring
Final Year B.Tech Computer Engineering | Division B | Group 3 | Sanjivani College of Engineering, Kopargaon

## 1. Requirements
Node.js 22 LTS, npm, VS Code. Three terminals for live AI (two for demo). Internet access to install npm packages and load map tiles. No Firebase authentication needed for local-only testing. React (Vite), JavaScript, Tailwind, Express, Firebase Admin, Recharts, Leaflet/OpenStreetMap.

## 2. Run demo first
Extract the ZIP. Open PashuRaksha in VS Code. In terminal 1:
```
cd backend
npm install
```
Copy `.env.example` to `.env` (Windows PowerShell: `Copy-Item .env.example .env`; macOS/Linux: `cp .env.example .env`). Set DEVICE_API_KEY to a long random secret (generate using `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`). Keep DATA_MODE=demo. Run `npm run dev`.

In terminal 2, from project root:
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. Vite proxies /api to port 5000. Keep both terminals running. Demo starts with a single explicitly labelled sample record; it does not generate fake continuous readings. Demo writes are in memory and reset on restart. To add another sample reading, run `node send-test.mjs` in backend in a third terminal. Edit its sample packet to test changes. Dashboard polls every 5 seconds, history every 10 seconds.

## 3. Connect your existing Firestore
1. Firebase Console > Project settings > Service accounts > Generate new private key. Save the downloaded JSON privately as `backend/serviceAccountKey.json`. Never share or commit it. If your organization blocks key creation, use an approved Application Default Credentials setup instead.
2. In backend/.env set DATA_MODE=firestore and GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json. Use the strong DEVICE_API_KEY generated above. Keep HOST=127.0.0.1 for laptop-only testing. Restart backend from its directory.
3. Keep Firestore in production mode. `firestore.rules` is an example deny-all client policy; the Admin SDK uses IAM and bypasses rules. Do not replace existing rules if other apps depend on them without review. No frontend Firebase config needed in this architecture because the browser only reads from Express.
4. Run `node send-test.mjs` in backend. It writes sample data marked isDemo=true to cows/COW001 and its readings subcollection; it will overwrite the latest fields for that demo cow. Use a separate ID if COW001 contains real data. Reload dashboard or wait for next poll.
5. Firestore database path: cows/{cowId}, cows/{cowId}/readings/{autoId}. Each accepted packet updates the latest document and appends a history document atomically. Existing name fields are preserved. New timestamps are ISO UTC strings; existing Firestore Timestamp latest fields are supported for display. Use consistent ISO strings for new history records.

## 4. API / physical sensors
GET /api/health; GET /api/cows; GET /api/cows/:id/readings (latest 100); GET /api/cows/:id/prediction; POST /api/sensor-data (requires x-device-key). See backend/send-test.mjs for full JSON schema. Missing numeric measurements are stored as null, not fabricated. Use `temperatureType` ambient for DHT11, skin for contact probe. Optical pulse readings require cattle-specific validation. A false gpsValid clears device GPS coordinates in the API. The current frontend map instead displays browser/laptop location, not cattle location. Server timestamp represents receipt time, not acquisition time. Battery and activity may remain unavailable until implemented. For the hardware, see firmware/README.md and telemetry.h. Supply calibrated sensor code; GPS is optional for the current laptop-location view. Start with one device and 30–60 second packets. Multiple devices need individual keys/ownership enforcement before production. The shared key is for local prototype only.

## 5. Security and limitations
Read endpoints are deliberately local-only while Firebase Authentication is deferred; do not deploy this version publicly or expose it through tunnels. CORS is not authentication. For a trusted LAN hardware test, set HOST=0.0.0.0 temporarily; anyone on that network can read the endpoints, so use an isolated test network with non-sensitive data. Before public deployment implement Firebase Auth ID token verification, per-farm authorization, device-specific credentials, rate limiting, HTTPS and secret management. Firestore polling incurs reads; history is limited to 100 records, and the database retains all writes unless you configure retention. Map tiles are provided by OpenStreetMap with attribution; review tile usage policy before larger deployments. The included XGBoost service is a synthetic-data prototype, not clinical validation. LoRa, veterinary diagnosis and authentication are not implemented. Real device validation and Firebase integration require your credentials and hardware. Frontend build requires dependencies installed. For hosted SPA routes configure fallback to index.html, and use an authenticated backend before deployment.


## 6. MVC structure and ML setup
See `ARCHITECTURE.md` for file ownership and `TESTING.md` for verification. This ZIP excludes `node_modules`, the Windows virtual environment, `.env` and Firebase service account credentials. Copy your existing private configuration from the original project on your own computer (do not commit it). If the credential was shared outside trusted storage, revoke/rotate it in Firebase/Google Cloud; rotate the device key too and update the firmware.

In a third terminal from the project root (Windows PowerShell, Python 3.12):
```powershell
cd ml-model
py -3.12 -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8000
```
Use `python test_model.py` after activating the environment, or ` .\venv\Scripts\python.exe test_model.py` without activation. The model and both CSVs are included. No retraining required. In Firestore mode the backend schedules predictions every five minutes using up to 38 hours of history and excludes demo records. The `/predict` endpoint may report insufficient data, especially when only ambient temperature is available. Visit http://127.0.0.1:8000/docs for the ML API.

The React map uses browser permission and localhost/HTTPS; it represents the laptop, not the animal. Battery is not shown in the UI, but the optional telemetry field remains compatible with existing clients.
