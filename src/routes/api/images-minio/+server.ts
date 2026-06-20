import { getObject } from "$lib/server/images-minio/images";
import type { RequestHandler } from "@sveltejs/kit";
import { handleUpload } from "./helpers.server";

// GET /api/images-minio?id=...
export const GET: RequestHandler = async ({ url }) => {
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

  const response = await getObject({ key: id });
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
};

// POST /api/images-minio
export const POST: RequestHandler = async ({ request }) => {
  const response = await handleUpload({ request });

  const status = response?.error ? 400 : 200;
  return new Response(JSON.stringify(response), {
    status,
    headers: { "Content-Type": "application/json" },
  });
};
