export function errorHandler(err, req, res, next) {
    console.error(err.message);
    res.status(err.status || 500).json({ error: err.status && err.status < 500 ? err.message : 'Backend operation failed; check server log' });
}
