import { COOKIES_SESSION } from "$lib/constants";
import type { AdministrativeArea } from "$lib/models/administrative-area/types.js";
import type { Location } from "$lib/models/location/types.js";
import { getAdministrativeAreas } from "$lib/server/administrative-area/administrative-area";
import { getLocations } from "$lib/server/location/locations";

export const load = async ({ cookies }) => {
  const token = cookies.get(COOKIES_SESSION) || "";

  let locations: Location[] = [];
  let administrativeAreas: AdministrativeArea[] = [];
  let error = false;
  let message = "";

  try {
    const [locationResp, parentsResp] = await Promise.all([
      getLocations(token),
      getAdministrativeAreas(token),
    ]);

    if (locationResp && !locationResp.error && locationResp.data) {
      locations = locationResp.data as Location[];
    } else {
      error = true;
      message += locationResp?.message || "Failed to load location. ";
    }

    if (parentsResp && !parentsResp.error) {
      administrativeAreas = parentsResp.data ?? [];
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
    locations,
    administrativeAreas,
    error,
    message,
  };
};
