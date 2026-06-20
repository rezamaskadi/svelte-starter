// Server load for Roles page: fetch roles and return to the client
import { COOKIES_SESSION } from "$lib/constants";
import {
  getActivities,
  type UserActivitiesResponse,
} from "$lib/server/user/users";

const DEFAULT_USER_ACTIVITIES: UserActivitiesResponse = {
  data: {
    contents: undefined,
    total_pages: 0,
    total_elements: 0,
    current_page: 1,
  },
  error: false,
  message: "",
};

export const load = async ({ url, cookies }) => {
  const pageParam = Number(url.searchParams.get("page") ?? "1");
  const session = cookies.get(COOKIES_SESSION) || "";

  try {
    const response = await getActivities(pageParam, session);

    return {
      users: response?.data ?? DEFAULT_USER_ACTIVITIES,
      error: response?.error ?? false,
      message: response?.message ?? null,
    };
  } catch (error) {
    return {
      users: {
        contents: [],
        total_pages: 0,
        total_elements: 0,
        current_page: pageParam,
      },
      error: true,
      message: `Failed to load users: ${String(error)}`,
    };
  }
};
