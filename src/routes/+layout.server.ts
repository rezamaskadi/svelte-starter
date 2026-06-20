// Server load for Roles page: fetch roles and return to the client
import { COOKIES_SESSION } from "$lib/constants";
import type { User, UserMenu } from "$lib/models/types";
import { getMenus } from "$lib/server/user/menus";
import { getProfile } from "$lib/server/user/profile";
import type { LayoutServerLoad } from "./$types";

const DEFAULT_PROFILE_DATA: User = {
  id: "",
  is_active: false,
  actions: [],
  name: "",
  username: "",
  email: "",
  image_id: "",
  enabled: false,
  account_non_locked: false,
  account_non_expired: false,
};

export const load: LayoutServerLoad = async ({ cookies }) => {
  const session = cookies.get(COOKIES_SESSION) || "";

  if (!session) {
    return {
      profile: DEFAULT_PROFILE_DATA,
      userMenus: [],
      error: true,
      message: "No session token found",
    };
  }

  try {
    const responseProfile = await getProfile(session);
    const responseUserMenus = await getMenus(session);

    return {
      profile: responseProfile?.data ?? DEFAULT_PROFILE_DATA,
      userMenus: (responseUserMenus?.data ?? []) as UserMenu[],
      error: (responseProfile?.error || responseUserMenus?.error) ?? false,
      message: (responseProfile?.message || responseUserMenus?.message) ?? null,
    };
  } catch (error) {
    return {
      profile: DEFAULT_PROFILE_DATA,
      userMenus: [],
      error: true,
      message: `Failed to load profile and menus: ${String(error)}`,
    };
  }
};
