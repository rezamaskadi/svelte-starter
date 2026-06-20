import { COOKIES_SESSION } from "$lib/constants";
import type { Organization } from "$lib/models/organization/types";
import { getOrganizations } from "$lib/server/organization/organizations";
import { getRolesLookup } from "$lib/server/role/roles";

export const load = async ({ cookies }) => {
  const token = cookies.get(COOKIES_SESSION) || "";
  let organizations: Organization[] = [];
  let roles: { id: string; name: string }[] = [];
  let error = false;
  let message = "";

  try {
    const [orgResponse, roleResponse] = await Promise.all([
      getOrganizations(token),
      getRolesLookup(token),
    ]);

    if (orgResponse && !orgResponse.error) {
      organizations = orgResponse.data || [];
    } else {
      error = true;
      message = orgResponse?.message || "Failed to load organizations";
    }

    if (roleResponse && !roleResponse.error) {
      roles = roleResponse.data || [];
    } else {
      error = true;
      message = roleResponse?.message || "Failed to load roles";
    }
  } catch (e) {
    error = true;
    message = `Failed to load organizations: ${String(e)}`;
  }

  return {
    organizations,
    roles,
    error,
    message,
  };
};
