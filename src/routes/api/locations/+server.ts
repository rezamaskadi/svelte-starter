import { COOKIES_SESSION } from "$lib/constants";
import type { Location } from "$lib/models/location/types";
import { postLocation } from "$lib/server/location/locations";
import { json } from "@sveltejs/kit";

export const POST = async ({ request, cookies }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const body = (await request.json()) as Location;

    const response = await postLocation(token, body);

    if (response?.error) {
      return json(
        {
          error: true,
          message: response.message || "Failed to create location.",
        },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Location created successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to create location: ${String(err)}` },
      { status: 500 },
    );
  }
};
