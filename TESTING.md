# Verification

Performed in the refactoring environment:
- Node syntax checks on backend JavaScript.
- TypeScript parser syntax checks of frontend JSX/JS and backend modules, plus local static import path checks.
- Python compile checks.
- Original `python test_model.py` executed successfully with the existing XGBoost artifact; COW001 synthetic replay returned a valid window, potential estrus detected, score 0.9966752529144287. This is a single synthetic replay, not model accuracy or clinical validation.

Not verified: full frontend Vite build and Express HTTP integration, because npm dependencies were not available in the offline cache. Real Firebase connectivity, hardware and browser location permission also require the user's environment. No claim of production readiness.

## Local smoke checks
1. Restore private backend configuration or use demo mode, install dependencies with `npm ci` in backend and frontend.
2. Start backend (`npm run dev`), frontend (`npm run dev`) and ML (`python -m uvicorn app:app --host 127.0.0.1 --port 8000` from ml-model with the correct environment).
3. Check `/api/health`, `/api/cows`, `/api/cows/COW001/readings`, `/api/cows/COW001/prediction` on port 5000. In demo mode prediction is null by design.
4. In demo mode, `node send-test.mjs` should return 201 when the device key is configured. Do not run sample writes against real cattle records.
5. Navigate all dashboard routes, verify three sensor cards, historical graphs and browser location on Overview and Live Tracking. Allow location permissions. Check mobile layout.
6. Run `npm run build` from frontend and `python test_model.py` from ml-model.
