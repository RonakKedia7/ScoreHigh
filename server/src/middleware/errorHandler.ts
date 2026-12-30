import type { ErrorRequestHandler, RequestHandler } from "express";
import { ApiError } from "../errors/ApiError";

type HttpError = Error & { status: number };

/** For addresses that no route has answered. */
export const notFoundHandler: RequestHandler = () => {
  throw new ApiError("notFound", "There is nothing here.");
};

/** Express knows this handles errors because it takes four arguments. */
export const errorHandler: ErrorRequestHandler = (
  error,
  _request,
  response,
  next,
) => {
  if (response.headersSent) return next(error);
  if (error instanceof ApiError) {
    const { status, code, message, revision } = error;
    response.status(status).json({ code, message, revision });
    return;
  }
  // Express's own errors, such as a body that isn't JSON or is too big.
  const { status = 500, message } = (error ?? {}) as Partial<HttpError>;
  if (status >= 400 && status < 500) {
    response.status(status).json({ code: "invalid", message });
    return;
  }
  // The details are for the log, not for visitors.
  console.error(error);
  response
    .status(500)
    .json({ code: "failed", message: "Something went wrong." });
};
