import type { UserMenu } from "$lib/models/types";
import { serverFetch } from "$lib/server/global/api-fetch";

export interface UserMenusResponse {
  data?: UserMenu[];
  error: boolean;
  message?: string;
}

// after login proses get profile and info and get access menu
export const getMenus = async (
  session?: string,
): Promise<UserMenusResponse | undefined> => {
  try {
    const response = await serverFetch(`/users/menus`, {
      method: "GET",
      session,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get user menus failed" };
    }

    const data = await response.json();
    return { data, error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get user menus: ${String(error)}`,
    };
  }
};
