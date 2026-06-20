// Server load for Roles page: fetch roles and return to the client
import { COOKIES_SESSION } from "$lib/constants";
import { getRoleMenus, type Content } from "$lib/server/role/roles";

const DEFAULT_ROLES_MENUS_DATA: Content = {
  id: "",
  is_active: false,
  actions: [],
  available_actions: [],
  code: "",
  name: "",
  description: "",
  menus: [],
  is_authority_by_menu: false,
};

export const load = async ({ cookies, url }) => {
  const roleId = url.searchParams.get("id") || "";
  const session = cookies.get(COOKIES_SESSION) || "";

  try {
    const response = await getRoleMenus(roleId, session);
    return {
      roleMenus: response?.data ?? DEFAULT_ROLES_MENUS_DATA,
      error: response?.error ?? false,
      message: response?.message ?? null,
    };
  } catch (error) {
    return {
      roleMenus: {},
      error: true,
      message: `Failed to load role menus: ${String(error)}`,
    };
  }
};
