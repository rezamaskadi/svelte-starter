import type { Organization } from "$lib/models/organization/types";
import { COOKIES_SESSION } from "$lib/constants";
import { getOrganizationById } from "$lib/server/organization/organizations";

export const load = async ({ cookies, url }) => {
  const token = cookies.get(COOKIES_SESSION) || "";
  const id = url.searchParams.get("id") || "";

  let organization: Organization | null = null;
  let error = false;
  let message = "";

  try {
    const response = await getOrganizationById(token, id);

    if (response && !response.error && response.data) {
      organization = response.data as unknown as Organization;
    } else {
      error = true;
      message = response?.message || "Failed to load organization";
    }
  } catch (e) {
    error = true;
    message = `Failed to load data: ${String(e)}`;
  }

  return {
    organization,
    error,
    message,
  };
};
