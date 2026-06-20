import { COOKIES_SESSION } from "$lib/constants";
import type { Organization } from "$lib/models/organization/types";
import { postOrganization } from "$lib/server/organization/organizations";
import { json } from "@sveltejs/kit";

export const POST = async ({ request, cookies }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const body = (await request.json()) as Organization;
    const response = await postOrganization(token, body);

    if (response?.error) {
      return json(
        {
          error: true,
          message: response.message || "Failed to create organization.",
        },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Organization created successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to create organization: ${String(err)}` },
      { status: 500 },
    );
  }
};
