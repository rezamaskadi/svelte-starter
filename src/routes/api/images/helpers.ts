export interface UploadResult {
  ok: boolean;
  id?: string;
  error?: string;
}

export async function uploadImage(file: File): Promise<UploadResult> {
  try {
    const res = await fetch("/api/images", {
      method: "POST",
      headers: { "Content-Type": file.type, "X-Filename": file.name },
      body: file,
    });
    const json = await res.json();

    if (!res.ok || json?.error) {
      return { ok: false, error: json?.message || "Upload failed" };
    }

    const idCandidate = (json?.data?.id ??
      json?.data?.image_id ??
      json?.data?.imageId ??
      json?.data) as string;
    const id = String(idCandidate || "");

    return { ok: true, id };
  } catch (e) {
    return { ok: false, error: `Upload error: ${String(e)}` };
  }
}
