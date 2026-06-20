import { COOKIES_SESSION } from "$lib/constants";
import type { Location } from "$lib/models/location/types.js";
import { getLocations } from "$lib/server/location/locations";

const DEFAULT_LOCATION_DATA: Location[] = [];

export const load = async ({ cookies, url }) => {
  const token = cookies.get(COOKIES_SESSION) || "";
  const keyword = url.searchParams.get("keyword") || "";

  try {
    const response = await getLocations(token, keyword);
    return {
      locations: response?.data ?? DEFAULT_LOCATION_DATA,
      error: response?.error ?? false,
      message: response?.message ?? null,
    };
  } catch (error) {
    return {
      locations: [],
      error: true,
      message: `Failed to load locations: ${String(error)}`,
    };
  }
};
