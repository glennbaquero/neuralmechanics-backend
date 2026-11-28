export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

export const badRequest = (details, message = 'Validation failed') =>
  new HttpError(400, message, details);

export const notFound = (message = 'Resource not found') => new HttpError(404, message);
