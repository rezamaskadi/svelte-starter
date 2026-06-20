export interface UploadResult {
  ok: boolean;
  id?: string;
  url?: string;
  error?: string;
}

// Client-side helper to upload an image to the S3-backed route
export async function uploadImage(file: File): Promise<UploadResult> {
  try {
    const res = await fetch("/api/images-minio", {
      method: "POST",
      headers: { "Content-Type": file.type, "X-Filename": file.name },
      body: file,
    });

    const json = await res.json().catch(() => ({}));

    if (!res.ok || json?.error) {
      return { ok: false, error: json?.message || "Upload failed" };
    }

    const idCandidate = (json?.data?.id ??
      json?.data?.image_id ??
      json?.data?.imageId ??
      json?.data) as string | undefined;
    const id = idCandidate ? String(idCandidate) : undefined;

    // http://165.22.107.11:8087/catalog-img/svelte.config.js

    const urlCandidate = (json?.data?.url ?? json?.url) as string | undefined;
    const url = urlCandidate ? String(urlCandidate) : undefined;

    return { ok: true, id, url };
  } catch (e) {
    return { ok: false, error: `Upload error: ${String(e)}` };
  }
}
