import { COOKIES_SESSION, ENUM_ACTIONS } from "$lib/constants";
import type { UserRequest } from "$lib/models/types";
import { deleteUserById, putUserById } from "$lib/server/user/users";
import { json } from "@sveltejs/kit";

export const PUT = async ({ request, params, cookies }) => {
  try {
    const id = params.id || "";
    const url = new URL(request.url);
    const actionParam = url.searchParams.get("action") ?? "";
    const allowedActions = new Set(Object.values(ENUM_ACTIONS));
    const action = allowedActions.has(actionParam)
      ? actionParam
      : ENUM_ACTIONS.EDIT;

    let body: UserRequest | undefined = undefined; // set undefined when payload is unavailable/invalid
    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      try {
        const parsed = await request.json();
        if (parsed) {
          body = parsed as UserRequest;
        }
      } catch {
        body = undefined;
      }
    }

    const session = cookies.get(COOKIES_SESSION) || "";
    const response = await putUserById(action, id, body, session);

    if (!response) {
      return json(
        { error: true, message: "No response from user service" },
        { status: 500 },
      );
    }

    if (response?.error) {
      return json(
        { error: true, message: response.message || "Failed to update user." },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "User updated successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to update user: ${String(err)}` },
      { status: 500 },
    );
  }
};

export const DELETE = async ({ params, cookies }) => {
  try {
    const id = params.id || "";
    const session = cookies.get(COOKIES_SESSION) || "";
    const response = await deleteUserById(id, session);

    if (!response) {
      return json(
        { error: true, message: "No response from user service" },
        { status: 500 },
      );
    }

    if (response?.error) {
      return json(
        { error: true, message: response.message || "Failed to delete user." },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "User deleted successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to delete user: ${String(err)}` },
      { status: 500 },
    );
  }
};
