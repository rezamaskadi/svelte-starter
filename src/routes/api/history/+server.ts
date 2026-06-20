import { COOKIES_SESSION } from "$lib/constants";
import { getActivityHistory } from "$lib/server/history/history";
import type { RequestHandler } from "@sveltejs/kit";
import { json } from "@sveltejs/kit";

export const GET: RequestHandler = async ({ url, cookies }) => {
  try {
    const keyword = url.searchParams.get("keyword") ?? "";
    const session = cookies.get(COOKIES_SESSION);
    const response = await getActivityHistory(keyword, session);

    if (!response) {
      return json(
        { error: true, message: "No response from history service" },
        { status: 500 },
      );
    }

    if (response?.error) {
      return json(
        {
          error: true,
          message: response.message || "get activity history failed",
        },
        { status: 500 },
      );
    }
    return json({ data: response?.data, error: false });
  } catch (error) {
    return json(
      {
        error: true,
        message: `Unexpected error during get activity history: ${String(error)}`,
      },
      { status: 500 },
    );
  }
};
