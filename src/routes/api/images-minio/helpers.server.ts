import { putObject, makeObjectKey } from "$lib/server/images-minio/images";
import type { ImageUploadResponse } from "$lib/server/images-minio/images";

export async function extractImageFromRequest(request: Request): Promise<{
  image: Blob;
  type: string;
  filename?: string;
}> {
  const type = request.headers.get("content-type") || "";
  const filename = request.headers.get("x-filename") || undefined;
  const buffer = await request.arrayBuffer();
  const image = new Blob([buffer], { type });
  return { image, type, filename };
}

export async function handleUpload({
  request,
}: {
  request: Request;
}): Promise<ImageUploadResponse | undefined> {
  const { image, filename } = await extractImageFromRequest(request);
  const key = makeObjectKey(filename);
  const ab = await image.arrayBuffer();
  const bytes = new Uint8Array(ab);
  return putObject({
    key,
    contentType: image.type || "application/octet-stream",
    body: bytes,
  });
}
