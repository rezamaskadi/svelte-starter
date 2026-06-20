import { COOKIES_SESSION } from "$lib/constants";
import type { AdministrativeArea } from "$lib/models/administrative-area/types.js";
import type { Location } from "$lib/models/location/types";
import { getAdministrativeAreaParents } from "$lib/server/administrative-area/administrative-area";
import { getLocationById } from "$lib/server/location/locations";

export const load = async ({ cookies, url }) => {
  const token = cookies.get(COOKIES_SESSION) || "";
  const id = url.searchParams.get("id") || "";
  const locationId = url.searchParams.get("locationId") || "";

  let location: Location | null = null;
  let administrativeAreaParents: AdministrativeArea[] = [];
  let error = false;
  let message = "";

  try {
    const [locationResp, parentsResp] = await Promise.all([
      getLocationById(token, id),
      getAdministrativeAreaParents(token, locationId),
    ]);

    if (locationResp && !locationResp.error && locationResp.data) {
      location = locationResp.data as unknown as Location;
    } else {
      error = true;
      message += locationResp?.message || "Failed to load location. ";
    }

    if (parentsResp && !parentsResp.error) {
      administrativeAreaParents = parentsResp.data ?? [];
    } else {
      error = true;
      message +=
        parentsResp?.message || "Failed to load administrative area parents. ";
    }
  } catch (e) {
    error = true;
    message = `Failed to load data: ${String(e)}`;
  }

  return {
    location,
    administrativeAreaParents,
    error,
    message,
  };
};
