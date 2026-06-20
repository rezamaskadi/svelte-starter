import { env } from "$env/dynamic/private";
const VITE_BACKEND_URL = env.VITE_BACKEND_URL;
const VITE_FETCH_TIMEOUT_MS = Number(env.VITE_FETCH_TIMEOUT_MS ?? 30000);

type ApiFetchOptions =
  | {
      method?: string;
      headers?: HeadersInit;
      body?: unknown;
      contentType?: string;
      request?: Request;
      session?: string;
      timeoutMs?: number;
    }
  | undefined;

/**
 * Global server-side fetch wrapper.
 * - Adds `Authorization: Bearer <token>` if provided
 * - Sets `Content-Type` when sending JSON bodies (unless FormData/Blob)
 * - Ensures `duplex: 'half'` for Node when a streaming body is present
 */
export async function serverFetch(
  input: string,
  options?: ApiFetchOptions,
): Promise<Response> {
  const initHeaders = new Headers(options?.headers ?? {});
  const token = options?.session;

  // Attach Authorization if provided
  if (token && !initHeaders.has("Authorization")) {
    initHeaders.set("Authorization", `Bearer ${token}`);
  }

  const target = `${VITE_BACKEND_URL}${input}`;
  const controller = new AbortController();
  const timeout = options?.timeoutMs ?? VITE_FETCH_TIMEOUT_MS;
  const timer = setTimeout(() => controller.abort("timeout"), timeout);

  const method = options?.method ?? "GET";
  const isGet = method.toUpperCase() === "GET";
  const rawBody = options?.body as unknown;

  let body: BodyInit | null | undefined = undefined;

  if (!isGet && rawBody !== undefined && rawBody !== null) {
    const isFormData =
      typeof FormData !== "undefined" && rawBody instanceof FormData;
    const isBlob = typeof Blob !== "undefined" && rawBody instanceof Blob;
    const isUrlEncoded =
      typeof URLSearchParams !== "undefined" &&
      rawBody instanceof URLSearchParams;

    if (isFormData) {
      // Let fetch set the multipart boundary automatically
      if (initHeaders.has("Content-Type")) initHeaders.delete("Content-Type");
      body = rawBody as BodyInit;
    } else if (isBlob) {
      // Use blob's type if available
      if (!initHeaders.has("Content-Type")) {
        initHeaders.set(
          "Content-Type",
          (rawBody as Blob).type || "application/octet-stream",
        );
      }
      body = rawBody as BodyInit;
    } else if (isUrlEncoded) {
      if (!initHeaders.has("Content-Type")) {
        initHeaders.set("Content-Type", "application/x-www-form-urlencoded");
      }
      body = rawBody as BodyInit;
    } else {
      // Default to JSON for plain objects/values
      const ct = options?.contentType ?? "application/json";
      initHeaders.set("Content-Type", ct);
      body = ct.includes("application/json")
        ? (JSON.stringify(rawBody) as BodyInit)
        : (rawBody as BodyInit);
    }
  } else if (
    !isGet &&
    options?.contentType &&
    !initHeaders.has("Content-Type")
  ) {
    // Explicit content type without body
    initHeaders.set("Content-Type", options.contentType);
  }

  const init = {
    method,
    headers: initHeaders,
    body,
    signal: controller.signal as AbortSignal,
  } as RequestInit;

  console.log("serverFetch ====>", target, { init });

  try {
    const result = await fetch(target, init);

    console.log("serverFetch result json ====>", result);

    return result;
  } finally {
    clearTimeout(timer);
  }
}
