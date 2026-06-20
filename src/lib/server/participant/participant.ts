import { serverFetch } from "$lib/server/global/api-fetch";

export async function getParticipant(
  session?: string,
  keyword?: string,
  offset?: number,
) {
  try {
    const response = await serverFetch(
      `/data/participant${keyword ? `?search=${keyword}` : ""}${
        typeof offset === "number" ? `${keyword ? "&" : "?"}page=${offset}` : ""
      }`,
      {
        method: "GET",
        session,
      },
    );

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get participant failed" };
    }

    const data = await response.json();
    return { data, error: false };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get participant: ${String(error)}`,
    };
  }
}
