export class ServiceError extends Error {
  constructor(message, status = 400, details = {}) {
    super(message);
    this.name = "ServiceError";
    this.status = status;
    this.details = details;
  }
}

export function notFound(resource) {
  return new ServiceError(`${resource} not found`, 404);
}

export function invalid(message, details = {}) {
  return new ServiceError(message, 400, details);
}
