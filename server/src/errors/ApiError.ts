/** What the phone and the web page can act on. */
const STATUS = {
  /** The request isn't in the expected form. */
  invalid: 400,
  /** The key isn't the one this match was shared with. */
  forbidden: 403,
  notFound: 404,
  /** The server already has something newer. */
  stale: 409,
  /** The last event to keep isn't the one the server has. Send them all. */
  outOfStep: 409,
  /** The scorer stopped sharing. It can't be started again on this link. */
  removed: 410,
  /** The scoring engine doesn't accept the events. */
  refused: 422,
} as const;

export type ErrorCode = keyof typeof STATUS;

export class ApiError extends Error {
  readonly status: number;
  constructor(
    readonly code: ErrorCode,
    message: string,
    /** The revision the server has, when that is what went wrong. */
    readonly revision?: number,
  ) {
    super(message);
    this.status = STATUS[code];
  }
}
