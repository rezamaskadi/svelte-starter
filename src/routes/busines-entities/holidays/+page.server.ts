import { COOKIES_SESSION } from "$lib/constants";
import type { Holiday } from "$lib/models/holiday/types";
import { getHolidays } from "$lib/server/holiday/holidays";

const DEFAULT_HOLIDAY_DATA: Holiday[] = [];

export const load = async ({ cookies }) => {
  const token = cookies.get(COOKIES_SESSION) || "";

  try {
    const response = await getHolidays(token);
    return {
      holidays: response?.data ?? DEFAULT_HOLIDAY_DATA,
      error: response?.error ?? false,
      message: response?.message ?? null,
    };
  } catch (error) {
    return {
      holidays: [],
      error: true,
      message: `Failed to load holidays: ${String(error)}`,
    };
  }
};
