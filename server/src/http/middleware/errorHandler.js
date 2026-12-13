import { ServiceError } from "../errors.js";

export function notFoundHandler(req, _res, next) {
  next(new ServiceError(`Route not found: ${req.method} ${req.path}`, 404));
}

export function errorHandler(error, _req, res, _next) {
  console.error(error);
  const status = error instanceof ServiceError ? error.status : 500;
  const payload = {
    error: status === 500 ? "Unexpected server error" : error.message
  };
  if (error instanceof ServiceError && Object.keys(error.details).length) payload.details = error.details;
  return res.status(status).json(payload);
}
