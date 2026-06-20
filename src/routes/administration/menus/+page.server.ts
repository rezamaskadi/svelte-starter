// Server load for Menus page: fetch menus and return to the client
import { COOKIES_SESSION } from "$lib/constants";
import type { Menus } from "$lib/models/types";
import { getMenus } from "$lib/server/menu/menus";

const DEFAULT_MENUS_DATA: Menus[] = [] as unknown as Menus[];

export const load = async ({ cookies }) => {
  try {
    const session = cookies.get(COOKIES_SESSION) || "";
    const response = await getMenus(session);
    return {
      menus: response?.data ?? DEFAULT_MENUS_DATA,
      error: response?.error ?? false,
      message: response?.message ?? null,
    };
  } catch (error) {
    return {
      menus: DEFAULT_MENUS_DATA,
      error: true,
      message: `Failed to load roles: ${String(error)}`,
    };
  }
};
