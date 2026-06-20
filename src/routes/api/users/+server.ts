import { COOKIES_SESSION } from "$lib/constants";
import type { UserRequest } from "$lib/models/types";
import { postUser } from "$lib/server/user/users";
import { json } from "@sveltejs/kit";

export const POST = async ({ request, cookies }) => {
  try {
    const body = (await request.json()) as UserRequest;
    const session = cookies.get(COOKIES_SESSION) || "";

    const response = await postUser(body, session);

    if (!response) {
      return json(
        { error: true, message: "No response from user service" },
        { status: 500 },
      );
    }

    if (response?.error) {
      return json(
        { error: true, message: response.message || "Failed to create user." },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "User created successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to create user: ${String(err)}` },
      { status: 500 },
    );
  }
};
