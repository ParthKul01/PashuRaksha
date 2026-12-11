# PashuRaksha — MVC architecture

The Express API uses MVC with a service layer; JSON responses are the API representation, and React is the view layer. React is organized using feature components, pages, hooks (state and controller-like behaviour), and API services, not traditional server-rendered MVC. FastAPI is separated into routes, controllers, schemas, model loading and inference services.

## Request flow

ESP8266 → Express route → device authentication → cow controller → telemetry validation service → cow model/repository → Firestore (or demo memory).

React page → hook → API service → Express route/controller → model → JSON → React view.

Prediction scheduler → AI service → historical readings repository → FastAPI route/controller → inference service → XGBoost bundle → Firestore prediction repository → React AI panel.

Laptop location → browser geolocation hook → React map; no Firebase write or GPS hardware required.

## Folder responsibilities

| Location | Responsibility |
| --- | --- |
| backend/server.js | Process entry and scheduler startup |
| backend/src/app.js | Express application and middleware wiring |
| backend/src/config | Environment and Firebase initialization |
| backend/src/routes | HTTP method and path mapping |
| backend/src/controllers | HTTP requests and responses |
| backend/src/models | Firestore and in-memory data access |
| backend/src/services | Telemetry validation and AI orchestration |
| backend/src/middleware | Device authentication and error handling |
| backend/src/jobs | Five-minute prediction scheduling |
| backend/src/utils | ID validation and timestamp normalization |
| frontend/src/main.jsx | React entry point |
| frontend/src/App.jsx | Top-level routing |
| frontend/src/layouts | Dashboard shell and nested routes |
| frontend/src/pages | Home, Overview, Cattle, Health, Tracking, Analytics |
| frontend/src/components | Layout, sensor cards, charts, map and AI panel |
| frontend/src/hooks | Cattle polling, AI polling and browser location |
| frontend/src/services | HTTP requests |
| frontend/src/utils | Display formatting |
| ml-model/app.py | FastAPI entry point and compatibility exports |
| ml-model/routes | API route definitions |
| ml-model/controllers | Health and prediction handlers |
| ml-model/schemas | Pydantic prediction request |
| ml-model/models | Trained bundle loading |
| ml-model/services | Feature extraction and inference |
| ml-model/train_pashuraksha.py | Original training and shared feature engineering |
| ml-model/test_model.py | Original synthetic replay test |
| firmware | Original firmware reference files |

## Compatibility

Existing endpoints, Firestore collection paths, sensor field validation, device key authentication, polling intervals, prediction schedule, trained model and datasets remain compatible. `app:app` and `from app import predict, Request` remain valid from `ml-model`. The existing browser-location map and absence of a battery card are retained. The desktop metric grid now has three columns. No new npm or Python packages are required. The optional battery API field remains for backward compatibility.
