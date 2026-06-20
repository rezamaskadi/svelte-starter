import { COOKIES_SESSION, LIMIT_DATA_TABLE } from "$lib/constants";
import { getActiveUsers } from "$lib/server/active-user/active-user";

export const load = async ({ cookies }) => {
  const session = cookies.get(COOKIES_SESSION) || "";

  try {
    const response = await getActiveUsers(session);

    return {
      activeUsers: response?.data || [],
      limit: LIMIT_DATA_TABLE,
      error: !!response?.error,
      message: response?.message ?? null,
    };
  } catch (error) {
    return {
      activeUsers: [],
      limit: LIMIT_DATA_TABLE,
      error: true,
      message: `Failed to load active users: ${String(error)}`,
    };
  }
};
