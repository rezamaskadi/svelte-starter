import type { Holiday } from "$lib/models/types";
import { COOKIES_SESSION } from "$lib/constants";
import { getHolidayById } from "$lib/server/holiday/holidays";

export const load = async ({ cookies, url }) => {
  const token = cookies.get(COOKIES_SESSION) || "";
  const id = url.searchParams.get("id") || "";

  let holiday: Holiday | null = null;
  let error = false;
  let message = "";

  try {
    const response = await getHolidayById(token, id);

    if (response && !response.error && response.data) {
      holiday = response.data as unknown as Holiday;
    } else {
      error = true;
      message = response?.message || "Failed to load holiday";
    }
  } catch (e) {
    error = true;
    message = `Failed to load data: ${String(e)}`;
  }

  return {
    holiday,
    error,
    message,
  };
};
