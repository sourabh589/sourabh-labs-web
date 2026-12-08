import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
  },
});

const BUCKET = process.env.R2_BUCKET_NAME || "sourabh-labs-releases";

export const ALLOWED_BINARY_TYPES: Record<string, { ext: string; maxBytes: number }> = {
  "application/vnd.android.package-archive": { ext: "APK", maxBytes: 250 * 1024 * 1024 },
  "application/x-msdownload": { ext: "EXE", maxBytes: 500 * 1024 * 1024 },
  "application/x-msi": { ext: "MSI", maxBytes: 500 * 1024 * 1024 },
  "application/zip": { ext: "ZIP", maxBytes: 500 * 1024 * 1024 },
  "application/octet-stream": { ext: "EXE", maxBytes: 500 * 1024 * 1024 },
};

export const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

export async function createSignedUploadUrl(params: {
  key: string;
  contentType: string;
  contentLength: number;
}) {
  const cmd = new PutObjectCommand({
    Bucket: BUCKET,
    Key: params.key,
    ContentType: params.contentType,
    ContentLength: params.contentLength,
  });
  return getSignedUrl(r2, cmd, { expiresIn: 600 });
}

export async function createSignedDownloadUrl(key: string, downloadFileName: string) {
  const cmd = new GetObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ResponseContentDisposition: `attachment; filename="${downloadFileName.replace(/"/g, "")}"`,
  });
  return getSignedUrl(r2, cmd, { expiresIn: 180 });
}

export async function getObjectBuffer(key: string): Promise<Buffer> {
  const res = await r2.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
  const bytes = await res.Body?.transformToByteArray();
  if (!bytes) throw new Error("Stored file body is empty.");
  return Buffer.from(bytes);
}

export async function deleteStoredObject(key: string) {
  await r2.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
}
