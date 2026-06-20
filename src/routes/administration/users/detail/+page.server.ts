import { COOKIES_SESSION } from "$lib/constants";
import type { User } from "$lib/models/types";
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
    const response = await getUsersById(userId, session);

    return {
      user: response?.data || DEFAULT_USER,
      error: response?.error ?? false,
      message: response?.message ?? null,
    };
  } catch (error) {
    return {
      user: DEFAULT_USER,
      error: true,
      message: `Failed to load user details: ${String(error)}`,
    };
  }
};
