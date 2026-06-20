import { COOKIES_SESSION } from "$lib/constants";
import type { Organization } from "$lib/models/organization/types";
import {
  deleteOrganizationById,
  getOrganizationById,
  putOrganizationById,
} from "$lib/server/organization/organizations";
import { json } from "@sveltejs/kit";

export const GET = async ({ cookies, params }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const id = params.id || "";
    const response = await getOrganizationById(token, id);

    if (response?.error) {
      return json(
        {
          error: true,
          message: response.message || "Failed to get organization.",
        },
        { status: 400 },
      );
    }

    return json({ ...response, error: false });
  } catch (err) {
    return json(
      { error: true, message: `Failed to get organization: ${String(err)}` },
      { status: 500 },
    );
  }
};

export const PUT = async ({ request, cookies, params }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const id = params.id || "";
    // TODO: Update organization by id
    const body = (await request.json()) as Organization;
    const response = await putOrganizationById(token, id, body);

    if (response?.error) {
      return json(
        {
          error: true,
          message: response.message || "Failed to update organization.",
        },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Organization updated successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to update organization: ${String(err)}` },
      { status: 500 },
    );
  }
};

export const DELETE = async ({ cookies, params }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const id = params.id || "";
    const response = await deleteOrganizationById(token, id);

    if (response?.error) {
      return json(
        {
          error: true,
          message: response.message || "Failed to delete organization.",
        },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Organization deleted successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to delete organization: ${String(err)}` },
      { status: 500 },
    );
  }
};
