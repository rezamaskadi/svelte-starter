import { COOKIES_SESSION } from "$lib/constants";
import type { Holiday } from "$lib/models/types";
import {
  deleteHolidayById,
  getHolidayById,
  putHolidayById,
} from "$lib/server/holiday/holidays";
import { json } from "@sveltejs/kit";

export const GET = async ({ cookies, params }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const id = params.id || "";
    const response = await getHolidayById(token, id);

    if (response?.error) {
      return json(
        { error: true, message: response.message || "Failed to get holiday." },
        { status: 400 },
      );
    }

    return json({ ...response, error: false });
  } catch (err) {
    return json(
      { error: true, message: `Failed to get holiday: ${String(err)}` },
      { status: 500 },
    );
  }
};

export const PUT = async ({ request, cookies, params }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const id = params.id || "";
    // TODO: Update holiday by id
    const body = (await request.json()) as Holiday;
    const response = await putHolidayById(token, id, body);

    if (response?.error) {
      return json(
        {
          error: true,
          message: response.message || "Failed to update holiday.",
        },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Holiday updated successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to update holiday: ${String(err)}` },
      { status: 500 },
    );
  }
};

export const DELETE = async ({ cookies, params }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const id = params.id || "";
    const response = await deleteHolidayById(token, id);

    if (response?.error) {
      return json(
        {
          error: true,
          message: response.message || "Failed to delete holiday.",
        },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Holiday deleted successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to delete holiday: ${String(err)}` },
      { status: 500 },
    );
  }
};
