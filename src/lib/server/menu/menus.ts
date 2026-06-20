import type { MenuRequest, Menus } from "$lib/models/types";
import { serverFetch } from "$lib/server/global/api-fetch";

export interface MenusResponse {
  data?: Menus[];
  error: boolean;
  message?: string;
}

export const getMenus = async (
  session?: string,
): Promise<MenusResponse | undefined> => {
  try {
    const response = await serverFetch(`/menus`, {
      method: "GET",
      session,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get menus failed" };
    }

    const data = await response.json();
    return { data, error: false };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get menus: ${String(error)}`,
    };
  }
};

export const postMenu = async (
  menu: MenuRequest,
  session?: string,
): Promise<MenusResponse | undefined> => {
  try {
    const response = await serverFetch(`/menus`, {
      method: "POST",
      body: menu,
      session,
    });

    if (!response.ok) {
      return { error: true, message: "create menu failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during create menu: ${String(error)}`,
    };
  }
};
