import { env } from "$env/dynamic/private";
import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import type { Readable } from "node:stream";

export interface ImageFetchResponse {
  data?: Blob;
  contentType?: string;
  error: boolean;
  message?: string;
}

export interface ImageUploadResponse {
  data?: { id?: string; url?: string } | unknown;
  error: boolean;
  message?: string;
}

type PutParams = {
  key: string;
  contentType: string;
  body: Uint8Array;
};

type GetParams = { key: string };

function normalizeEndpoint(endpoint: string): string {
  try {
    return new URL(endpoint).toString();
  } catch {
    return new URL(`http://${endpoint}`).toString();
  }
}

function makeS3(): S3Client {
  const endpoint = normalizeEndpoint(
    env.MINIO_ENDPOINT || "http://localhost:9000",
  );
  const region = env.MINIO_REGION || "us-east-1";
  const accessKeyId = env.MINIO_ACCESS_KEY || "";
  const secretAccessKey = env.MINIO_SECRET_KEY || "";

  return new S3Client({
    region,
    endpoint,
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
  });
}

function concatUint8Arrays(chunks: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const c of chunks) total += c.byteLength;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

async function streamToUint8(
  body: Readable | ReadableStream | Blob | null | undefined,
): Promise<Uint8Array> {
  if (!body) return new Uint8Array();
  // Blob in browser-like environments
  if (typeof (body as Blob).arrayBuffer === "function") {
    const ab = await (body as Blob).arrayBuffer();
    return new Uint8Array(ab);
  }
  // Web ReadableStream
  if (typeof (body as ReadableStream).getReader === "function") {
    const reader = (body as ReadableStream<Uint8Array>).getReader();
    const chunks: Uint8Array[] = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) chunks.push(value);
    }
    return concatUint8Arrays(chunks);
  }
  // Node.js Readable
  const readable = body as Readable;
  const nodeChunks: Buffer[] = [];
  for await (const chunk of readable as AsyncIterable<
    Buffer | Uint8Array | string
  >) {
    if (typeof chunk === "string") nodeChunks.push(Buffer.from(chunk));
    else nodeChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const buf = Buffer.concat(nodeChunks);
  return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
}

export async function putObject({
  key,
  contentType,
  body,
}: PutParams): Promise<ImageUploadResponse> {
  try {
    const s3 = makeS3();
    const bucket = env.MINIO_BUCKET || "";
    const sub = (env.MINIO_SUB_BUCKET || "").trim();
    const keyWithSub = sub ? `${sub}/${key}` : key;

    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: keyWithSub,
        Body: body,
        ContentType: contentType,
      }),
    );

    return {
      error: false,
      data: { id: key, url: `/${bucket}${sub ? `/${sub}` : ""}/${key}` },
      message: "Success",
    };
  } catch (error) {
    return { error: true, message: `MinIO putObject error: ${String(error)}` };
  }
}

export async function getObject({
  key,
}: GetParams): Promise<ImageFetchResponse> {
  try {
    const s3 = makeS3();
    const bucket = env.MINIO_BUCKET || "";
    const sub = (env.MINIO_SUB_BUCKET || "").trim();
    const keyWithSub = sub ? `${sub}/${key}` : key;

    const out = await s3.send(
      new GetObjectCommand({ Bucket: bucket, Key: keyWithSub }),
    );
    const u8 = await streamToUint8(
      out.Body as Readable | ReadableStream | Blob | undefined,
    );
    const ct = out.ContentType || undefined;
    return {
      error: false,
      // @ts-expect-error Blob constructor expects an array of BufferSource, not Uint8Array
      data: new Blob([u8], {
        type: ct || "application/octet-stream",
      }),
      contentType: ct,
    };
  } catch (error) {
    return { error: true, message: `MinIO getObject error: ${String(error)}` };
  }
}

export function makeObjectKey(filename?: string): string {
  const safeName = (filename || "upload").replace(/[^a-zA-Z0-9_.-]/g, "_");
  const ts = Date.now();
  return `${ts}-${safeName}`;
}
