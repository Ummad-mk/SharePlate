export class AppError extends Error {
  constructor(message, statusCode = 400, code = 'BAD_REQUEST') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function notFoundHandler(_req, res) {
  res.status(404).json({ message: 'Route not found', code: 'NOT_FOUND' });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.name === 'ZodError') {
    const issues = err.issues || err.errors || [];
    const first = issues[0];
    return res.status(400).json({
      message: first ? `${first.path.join('.') || 'input'}: ${first.message}` : 'Validation error',
      code: 'VALIDATION_ERROR',
      issues
    });
  }

  if (err?.name === 'ValidationError') {
    const first = Object.values(err.errors || {})[0];
    return res.status(400).json({
      message: first?.message || 'Validation error',
      code: 'VALIDATION_ERROR'
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      message: 'A record with that unique value already exists',
      code: 'DUPLICATE_KEY'
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier', code: 'INVALID_ID' });
  }

  const status = err?.statusCode || 500;
  const code = err?.code || (status === 500 ? 'INTERNAL_ERROR' : 'ERROR');
  const message = status === 500 && process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : err?.message || 'Internal server error';

  if (status === 500) {
    console.error('[error]', err);
  }

  res.status(status).json({ message, code });
}
