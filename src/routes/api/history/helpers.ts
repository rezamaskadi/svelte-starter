type ApiEnvelope<T = unknown> = { data?: T; error?: boolean; message?: string };

export async function getHistory(keyword: string = ""): Promise<unknown> {
  const res = await fetch(
    `/api/history?keyword=${encodeURIComponent(keyword)}`,
    {
      method: "GET",
    },
  );
  const data = (await res.json().catch(() => ({}))) as ApiEnvelope;
  if (!res.ok || data.error) {
    throw new Error(data.message || "Failed to get activity history");
  }
  return data.data as unknown;
}
