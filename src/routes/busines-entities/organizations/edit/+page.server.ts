import { COOKIES_SESSION } from "$lib/constants";
import type { Location } from "$lib/models/location/types";
import type { Organization } from "$lib/models/organization/types";
import { getLocations } from "$lib/server/location/locations";
import {
  getOrganizationById,
  getOrganizations,
} from "$lib/server/organization/organizations";

export const load = async ({ cookies, url }) => {
  const token = cookies.get(COOKIES_SESSION) || "";
  const id = url.searchParams.get("id") || "";

  let organization: Organization | null = null;
  let organizations: Organization[] = [];
  let locations: Location[] = [];
  let error = false;
  let message = "";

  try {
    const [orgDetailResponse, orgListResponse, locResponse] = await Promise.all(
      [
        getOrganizationById(token, id),
        getOrganizations(token),
        getLocations(token),
      ],
    );

    if (
      orgDetailResponse &&
      !orgDetailResponse.error &&
      orgDetailResponse.data
    ) {
      organization = orgDetailResponse.data as unknown as Organization;
    } else {
      error = true;
      message +=
        orgDetailResponse?.message || "Failed to load organization details. ";
    }

    if (orgListResponse && !orgListResponse.error) {
      organizations = orgListResponse.data ?? [];
    } else {
      error = true;
      message +=
        orgListResponse?.message || "Failed to load organizations list. ";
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
    organization,
    organizations,
    locations,
    error,
    message,
  };
};
