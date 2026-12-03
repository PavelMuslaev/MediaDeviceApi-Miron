/** Compare the browser Origin with the incoming Host, not Next's normalized internal URL. */
export function isSameOriginRequest(
  headers: Pick<Headers, "get">,
  requestUrl: string,
): boolean {
  const origin = headers.get("origin");
  if (!origin) return false;
  try {
    const target = new URL(requestUrl);
    const source = new URL(origin);
    const host = headers.get("host") || target.host;
    const protocol =
      headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
      target.protocol.slice(0, -1);
    return (
      ["http", "https"].includes(protocol) &&
      source.host === host &&
      source.protocol === `${protocol}:`
    );
  } catch {
    return false;
  }
}
