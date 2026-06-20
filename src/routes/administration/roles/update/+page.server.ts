// Server load for Role Edit page: fetch role details (including menus) by id
import { COOKIES_SESSION } from "$lib/constants";
import { getRoleMenus, type Content } from "$lib/server/role/roles";

const DEFAULT_ROLES_MENUS_DATA: Content = {
  id: "",
  is_active: false,
  available_actions: [],
  actions: [],
  code: "",
  name: "",
  description: "",
  menus: [],
  is_authority_by_menu: false,
};

export const load = async ({ url, cookies }) => {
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
      roleMenus: DEFAULT_ROLES_MENUS_DATA,
      error: true,
      message: `Failed to load role menus for edit: ${String(error)}`,
    };
  }
};
