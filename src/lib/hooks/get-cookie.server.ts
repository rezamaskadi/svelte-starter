// Server-side cookie getter: parse cookie header on Request
export function getCookie(request: Request, name: string): string | null {
  const header = request.headers.get("cookie");
  if (!header) return null;
  const cookies = header.split(";");
  for (const pair of cookies) {
    const [key, ...rest] = pair.trim().split("=");
    if (key === name) {
      return rest.join("=");
    }
  }
  return null;
}
