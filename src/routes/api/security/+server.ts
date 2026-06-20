import { getAuthenticate } from "$lib/server/security/authentication";
import { json } from "@sveltejs/kit";

export async function POST({ request }) {
  try {
    const modifiedData = await request.json();
    const response = await getAuthenticate({ ...modifiedData });

    if (response?.error) {
      return json(
        { error: true, message: response.message || "Failed to authenticate." },
        { status: 400 },
      );
    }

    return json({
      error: false,
      data: response?.data,
      message: response?.message || "Successfully authenticated.",
    });
  } catch (err) {
    return json({ error: true, message: String(err) }, { status: 500 });
  }
}
