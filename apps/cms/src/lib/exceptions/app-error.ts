/** Error thrown by the data layer. `message` is safe to show to the user. */
export class AppError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: string, message: string, status: number, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function errorMessage(err: unknown, fallback = "Something went wrong. Try again.") {
  if (err instanceof AppError) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
