import { COOKIES_REFRESH_TOKEN } from "$lib/constants";
import { refreshTokenAuthenticate } from "$lib/server/security/authentication";
import { json } from "@sveltejs/kit";

export async function POST({ cookies }) {
  try {
    const refreshToken = cookies.get(COOKIES_REFRESH_TOKEN) || "";

    const response = await refreshTokenAuthenticate({ refreshToken });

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
