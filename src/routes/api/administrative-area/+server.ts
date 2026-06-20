import { COOKIES_SESSION } from "$lib/constants";
import { getAdministrativeAreas } from "$lib/server/administrative-area/administrative-area";
import { json } from "@sveltejs/kit";

export const GET = async ({ cookies, url }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const id = url.searchParams.get("parent_id") || "";
    const response = await getAdministrativeAreas(token, id);

    if (response?.error) {
      return json(
        {
          error: true,
          message: response.message || "Failed to get administrative area.",
        },
        { status: 400 },
      );
    }

    return json({ ...response, error: false });
  } catch (err) {
    return json(
      {
        error: true,
        message: `Failed to get administrative area: ${String(err)}`,
      },
      { status: 500 },
    );
  }
};
