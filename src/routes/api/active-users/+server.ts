import { COOKIES_SESSION } from "$lib/constants";
import { deleteActiveUser } from "$lib/server/active-user/active-user";
import { json } from "@sveltejs/kit";

export async function POST({ cookies, request }) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    const session = cookies.get(COOKIES_SESSION);

    if (!id) {
      return json(
        { error: true, message: "No active user ID provided." },
        { status: 400 },
      );
    }

    const response = await deleteActiveUser(id, session);

    if (!response) {
      return json(
        { error: true, message: "No response from delete active user service" },
        { status: 500 },
      );
    }

    if (response?.error) {
      return json(
        {
          error: true,
          message: response.message || "Failed to delete active user.",
        },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Active user deleted successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to delete active user: ${String(err)}` },
      { status: 500 },
    );
  }
}
