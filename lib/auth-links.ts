/** Pages where returning to them after signing in makes no sense. */
const PATHS_NOT_WORTH_RETURNING_TO = ["/", "/sign-in", "/create-account", "/forgot-password", "/reset-password"];

/**
 * A link to an auth page that brings the person back to `returnPath`
 * afterwards. The path is checked again on the server before anyone is sent there.
 */
export function getAuthPageHref(authPagePath: string, returnPath: string | undefined): string {
  if (!returnPath || PATHS_NOT_WORTH_RETURNING_TO.includes(returnPath)) return authPagePath;
  return `${authPagePath}?callbackUrl=${encodeURIComponent(returnPath)}`;
}
