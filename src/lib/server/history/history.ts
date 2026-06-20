import type { TransferHistory } from "$lib/models/history/types";
import { serverFetch } from "$lib/server/global/api-fetch";

export interface ApiResponse {
  data?: TransferHistory[];
  error: boolean;
  message?: string;
}

export const getActivityHistory = async (
  keyword?: string,
  session?: string,
  offset?: number,
  transferId?: string,
): Promise<ApiResponse | undefined> => {
  if (!transferId) {
    return { error: true, message: "transferId is required" };
  }

  try {
    const response = await serverFetch(
      `/data/transfer/history/${transferId}?search=${keyword || ""}${
        typeof offset === "number" ? `&offset=${offset}` : ""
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
      return { error: true, message: msg || "get activity history failed" };
    }

    const data = await response.json();
    return { data, error: false };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get activity history: ${String(error)}`,
    };
  }
};
