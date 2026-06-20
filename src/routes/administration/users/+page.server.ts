// Server load for Roles page: fetch roles and return to the client
import { COOKIES_SESSION } from "$lib/constants";
import { getUsers, type UserData } from "$lib/server/user/users";

const DEFAULT_USER_DATA: UserData = {
  contents: [],
  total_pages: 0,
  total_elements: 0,
  current_page: 1,
};

export const load = async ({ url, cookies }) => {
  const pageParam = Number(url.searchParams.get("page") ?? "1");
  const keywordParam = url.searchParams.get("keyword") || "";
  const session = cookies.get(COOKIES_SESSION) || "";

  try {
    const response = await getUsers(pageParam, keywordParam, session);
    return {
      users: response?.data ?? DEFAULT_USER_DATA,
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
