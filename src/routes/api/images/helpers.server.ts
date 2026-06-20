import { uploadUserImage } from "$lib/server/image/images";
import type { ImageUploadResponse } from "$lib/server/image/images";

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
  session,
}: {
  request: Request;
  session: string;
}): Promise<ImageUploadResponse | undefined> {
  const { image, filename } = await extractImageFromRequest(request);
  return uploadUserImage(image, filename, session);
}
