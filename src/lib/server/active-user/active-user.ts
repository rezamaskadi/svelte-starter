import type { ActiveUser } from "$lib/models/active-user/types";
import { serverFetch } from "$lib/server/global/api-fetch";

export interface ApiResponse {
  data?: ActiveUser[];
  error?: boolean;
  message?: string;
}

export const getActiveUsers = async (
  session?: string,
): Promise<ApiResponse | undefined> => {
  try {
    const response = await serverFetch(`/sessions`, {
      method: "GET",
      session,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get active user failed" };
    }

    const data = await response.json();

    return { data, error: false };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get active user: ${String(error)}`,
    };
  }
};

export const deleteActiveUser = async (
  id: string,
  session?: string,
): Promise<ApiResponse | undefined> => {
  try {
    const response = await serverFetch(`/sessions/${id}`, {
      method: "DELETE",
      contentType: "application/json",
      session,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "delete active user failed" };
    }
    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during delete active user: ${String(error)}`,
    };
  }
};
