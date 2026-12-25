import { AppError } from './errorHandler.js';
import { logSecurityEvent } from '../utils/auditLog.js';

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    }
    if (!roles.includes(req.user.role)) {
      logSecurityEvent('authz.denied', req, { requiredRoles: roles, actualRole: req.user.role });
      return next(new AppError('Forbidden for your role', 403, 'FORBIDDEN'));
    }
    next();
  };
}
