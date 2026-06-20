import { COOKIES_SESSION } from "$lib/constants";
import type { MenuRequest } from "$lib/models/types";
import { postMenu } from "$lib/server/menu/menus";
import { json } from "@sveltejs/kit";

export async function POST({ request, cookies }) {
  try {
    const body = (await request.json()) as MenuRequest;
    const session = cookies.get(COOKIES_SESSION) || "";
    const response = await postMenu(body, session);

    if (!response) {
      return json(
        { error: true, message: "No response from menu service" },
        { status: 500 },
      );
    }

    if (response?.error) {
      return json(
        { error: true, message: response.message || "Failed to create menu." },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Menu created successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to create menu: ${String(err)}` },
      { status: 500 },
    );
  }
}
