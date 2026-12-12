
import express from 'express';
import cors from 'cors';

import { frontendOrigin } from './config/env.js';
import apiRoutes from './routes/apiRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

// =====================================================
// INITIALIZE EXPRESS APPLICATION
// =====================================================

const app = express();

// =====================================================
// MIDDLEWARE CONFIGURATION
// =====================================================

app.use(cors({
    origin: frontendOrigin
}));

app.use(express.json({
    limit: '16kb'
}));

// =====================================================
// AI MODEL DEMONSTRATION API
// =====================================================

app.get('/api/ai/demo-predict', async (req, res) => {

    try {

        const aiUrl =
            process.env.AI_URL ||
            'http://127.0.0.1:8000';

        console.log('AI demonstration requested');

        // Request prediction from the FastAPI ML server

        const response = await fetch(
            `${aiUrl.replace(/\/+$/, '')}/demo-predict`,
            {
                signal: AbortSignal.timeout(60000)
            }
        );

        const result = await response.json();

        // Handle unsuccessful ML responses

        if (!response.ok) {

            return res.status(response.status).json({
                ok: false,
                error: result.detail ||
                    'AI prediction failed'
            });

        }

        console.log(
            'AI demonstration completed successfully'
        );

        console.log(
            'Estrus score:',
            result.output?.estrusScore
        );

        console.log(
            'Estrus status:',
            result.output?.estrusStatus
        );

        // Return input parameters and actual prediction

        return res.status(200).json(result);

    } catch (error) {

        console.error(
            'AI demonstration error:',
            error.message
        );

        return res.status(502).json({
            ok: false,
            error: 'Unable to communicate with the ML server',
            detail: error.message
        });

    }

});

// =====================================================
// EXISTING PROJECT API ROUTES
// =====================================================

app.use('/api', apiRoutes);

// =====================================================
// GLOBAL ERROR HANDLER
// =====================================================

app.use(errorHandler);

// =====================================================
// EXPORT APPLICATION
// =====================================================

export default app;
