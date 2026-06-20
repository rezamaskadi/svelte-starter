import { COOKIES_SESSION } from "$lib/constants";
import type { Location } from "$lib/models/location/types";
import {
  deleteLocationById,
  getLocationById,
  putLocationById,
} from "$lib/server/location/locations";
import { json } from "@sveltejs/kit";

export const GET = async ({ cookies, params }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const id = params.id || "";
    const response = await getLocationById(token, id);

    if (response?.error) {
      return json(
        { error: true, message: response.message || "Failed to get location." },
        { status: 400 },
      );
    }

    return json({ ...response, error: false });
  } catch (err) {
    return json(
      { error: true, message: `Failed to get location: ${String(err)}` },
      { status: 500 },
    );
  }
};

export const PUT = async ({ request, cookies, params }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const id = params.id || "";
    // TODO: Update location by id
    const body = (await request.json()) as Location;
    const response = await putLocationById(token, id, body);

    if (response?.error) {
      return json(
        {
          error: true,
          message: response.message || "Failed to update location.",
        },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Location updated successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to update location: ${String(err)}` },
      { status: 500 },
    );
  }
};

export const DELETE = async ({ cookies, params }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const id = params.id || "";
    const response = await deleteLocationById(token, id);

    if (response?.error) {
      return json(
        {
          error: true,
          message: response.message || "Failed to delete location.",
        },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Location deleted successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to delete location: ${String(err)}` },
      { status: 500 },
    );
  }
};
