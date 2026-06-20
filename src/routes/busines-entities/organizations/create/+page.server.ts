import { COOKIES_SESSION } from "$lib/constants";
import type { Location } from "$lib/models/location/types";
import type { Organization } from "$lib/models/organization/types";
import { getLocations } from "$lib/server/location/locations";
import { getOrganizations } from "$lib/server/organization/organizations";

export const load = async ({ cookies }) => {
  const token = cookies.get(COOKIES_SESSION) || "";

  let organizations: Organization[] = [];
  let locations: Location[] = [];
  let error = false;
  let message = "";

  try {
    const [orgResponse, locResponse] = await Promise.all([
      getOrganizations(token),
      getLocations(token),
    ]);

    if (orgResponse && !orgResponse.error) {
      organizations = orgResponse.data ?? [];
    } else {
      error = true;
      message += orgResponse?.message || "Failed to load organizations. ";
    }

    if (locResponse && !locResponse.error) {
      locations = locResponse.data ?? [];
    } else {
      error = true;
      message += locResponse?.message || "Failed to load locations. ";
    }
  } catch (e) {
    error = true;
    message = `Failed to load data: ${String(e)}`;
  }

  return {
    organizations,
    locations,
    error,
    message,
  };
};
