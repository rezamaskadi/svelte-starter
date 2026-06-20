import { COOKIES_SESSION } from "$lib/constants";
import type { RoleRequest } from "$lib/models/types";
import { postRole } from "$lib/server/role/roles";
import { json } from "@sveltejs/kit";

export async function POST({ request, cookies }) {
  try {
    const body = (await request.json()) as RoleRequest;
    const session = cookies.get(COOKIES_SESSION) || "";
    const response = await postRole(body, session);

    if (!response) {
      return json(
        { error: true, message: "No response from role service" },
        { status: 500 },
      );
    }

    if (response?.error) {
      return json(
        { error: true, message: response.message || "Failed to create role." },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Role created successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to create role: ${String(err)}` },
      { status: 500 },
    );
  }
}
