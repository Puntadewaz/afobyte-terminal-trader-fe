const HUMAN_MESSAGES: Record<string, string> = {
  VALIDATION_ERROR: "Some fields are invalid. Check the form and try again.",
  NOT_FOUND: "That record no longer exists. Refresh the page to see the current list.",
  INVALID_JSON: "The request could not be read. Try again.",
  FORBIDDEN: "This action is not allowed.",
  UPSTREAM_ERROR: "The backend could not complete the request. Check that the local Python server is running.",
  INTERNAL_ERROR: "The backend hit an internal error. Try again in a moment.",
  CONFIG_ERROR: "The frontend is missing configuration. See the README for the required environment variables.",
  NETWORK_ERROR: "Cannot reach the backend. Check that the local Python server is running.",
};

export interface ApiErrorLike {
  code: string;
  message: string;
}

export function isApiErrorLike(error: unknown): error is ApiErrorLike {
  return (
    typeof error === "object" &&
    error !== null &&
    typeof (error as { code?: unknown }).code === "string" &&
    typeof (error as { message?: unknown }).message === "string"
  );
}

/** Maps an error code from the backend envelope to a message a person can act on. */
export function getErrorMessage(error: unknown): string {
  if (isApiErrorLike(error)) {
    return HUMAN_MESSAGES[error.code] ?? error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Something went wrong. Try again.";
}
