// Behind a proxy, request.url may use the container address while the browser
// sends the public Origin. Host and forwarded headers identify that public URL.
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  const url = new URL(request.url);
  if (origin === url.origin) return true;

  const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? url.protocol.slice(0, -1);
  if (!["http", "https"].includes(protocol)) return false;
  return [request.headers.get("host"), request.headers.get("x-forwarded-host")]
    .some((host) => host && /^[a-z\d.-]+(?::\d+)?$/i.test(host) && origin === `${protocol}://${host}`);
}
