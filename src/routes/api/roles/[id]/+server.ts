import { COOKIES_SESSION, ENUM_ACTIONS } from "$lib/constants";
import type { RoleRequest } from "$lib/models/types";
import { deleteRole, putRole } from "$lib/server/role/roles";
import { json } from "@sveltejs/kit";

export async function PUT({ request, params, cookies }) {
  try {
    const id = params.id || "";
    const url = new URL(request.url);
    const actionParam = url.searchParams.get("action") ?? "";
    const allowedActions = new Set(Object.values(ENUM_ACTIONS));
    const action = allowedActions.has(actionParam)
      ? actionParam
      : ENUM_ACTIONS.EDIT;

    let body: RoleRequest | undefined = undefined; // set undefined when payload is unavailable/invalid
    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      try {
        const parsed = await request.json();
        if (
          parsed &&
          typeof parsed.code === "string" &&
          typeof parsed.name === "string" &&
          typeof parsed.description === "string" &&
          typeof parsed.is_authority_by_menu === "boolean" &&
          Array.isArray(parsed.menus)
        ) {
          body = parsed as RoleRequest;
        }
      } catch {
        body = undefined;
      }
    }

    const session = cookies.get(COOKIES_SESSION) || "";
    const response = await putRole(action, id, body, session);

    if (!response) {
      return json(
        { error: true, message: "No response from role service" },
        { status: 500 },
      );
    }

    if (response?.error) {
      return json(
        { error: true, message: response.message || "Failed to update role." },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Role updated successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to update role: ${String(err)}` },
      { status: 500 },
    );
  }
}

export async function DELETE({ params, cookies }) {
  try {
    const id = params.id || "";
    const session = cookies.get(COOKIES_SESSION) || "";
    const response = await deleteRole(id, session);

    if (!response) {
      return json(
        { error: true, message: "No response from role service" },
        { status: 500 },
      );
    }

    if (response?.error) {
      return json(
        { error: true, message: response.message || "Failed to delete role." },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Role deleted successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to delete role: ${String(err)}` },
      { status: 500 },
    );
  }
}
