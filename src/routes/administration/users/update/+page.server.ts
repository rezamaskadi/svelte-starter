import { COOKIES_SESSION } from "$lib/constants";
import type { User } from "$lib/models/types";
import { getRolesLookup } from "$lib/server/role/roles";
import { getUsersById } from "$lib/server/user/users";

const DEFAULT_USER: User = {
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

export const load = async ({ url, cookies }) => {
  const userId = url.searchParams.get("id") || "";
  const session = cookies.get(COOKIES_SESSION) || "";

  try {
    const [userResp, rolesResp] = await Promise.all([
      getUsersById(userId, session),
      getRolesLookup(session),
    ]);

    const raw = userResp?.data as unknown;
    const maybeObj =
      raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
    const user =
      (maybeObj && "contents" in maybeObj
        ? (maybeObj.contents as User)
        : (raw as User)) || DEFAULT_USER;

    return {
      user,
      rolesLookup: rolesResp?.data ?? [],
      error: (userResp?.error || rolesResp?.error) ?? false,
      message: userResp?.message ?? rolesResp?.message ?? null,
    };
  } catch (error) {
    return {
      user: DEFAULT_USER,
      rolesLookup: [],
      error: true,
      message: `Failed to load user for edit: ${String(error)}`,
    };
  }
};
