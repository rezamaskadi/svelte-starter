import { COOKIES_SESSION } from "$lib/constants";
import type { Holiday } from "$lib/models/types";
import { postHoliday } from "$lib/server/holiday/holidays";
import { json } from "@sveltejs/kit";

export const POST = async ({ request, cookies }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const body = (await request.json()) as Holiday;
    const response = await postHoliday(token, body);

    if (response?.error) {
      return json(
        {
          error: true,
          message: response.message || "Failed to create holiday.",
        },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Holiday created successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to create holiday: ${String(err)}` },
      { status: 500 },
    );
  }
};
