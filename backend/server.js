import app from './src/app.js';
import { mode, port, host } from './src/config/env.js';
import { startPredictionScheduler } from './src/jobs/predictionScheduler.js';
startPredictionScheduler();
app.listen(port, host, () => console.log(`PashuRaksha API (${mode}) ready`));
