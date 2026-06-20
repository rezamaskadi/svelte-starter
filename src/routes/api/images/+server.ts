import { COOKIES_SESSION } from "$lib/constants";
import { getImage } from "$lib/server/image/images";
import { handleUpload } from "./helpers.server";

export async function GET({ url, cookies }) {
  const session = cookies.get(COOKIES_SESSION) || "";
  if (!session) {
    return new Response(
      JSON.stringify({ error: true, message: "No session token found" }),
      {
        status: 401,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  const id = url.searchParams.get("id") || "";
  if (!id) {
    return new Response(
      JSON.stringify({ error: true, message: "Image id is required" }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  const response = await getImage(id, session);
  if (!response || response.error || !response.data) {
    return new Response(
      JSON.stringify({
        error: true,
        message: response?.message || "Failed to fetch image",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  return new Response(response.data, {
    headers: {
      "Content-Type": response.contentType || "application/octet-stream",
    },
  });
}

export async function POST({ request, cookies }) {
  const session = cookies.get(COOKIES_SESSION) || "";
  if (!session) {
    return new Response(
      JSON.stringify({ error: true, message: "No session found" }),
      {
        status: 401,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  const response = await handleUpload({ request, session });
  const status = response?.error ? 400 : 200;
  return new Response(JSON.stringify(response), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
