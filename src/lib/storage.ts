import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export {
  ALLOWED_IMAGE_MIME_TYPES as ALLOWED_IMAGE_TYPES,
  RELEASE_UPLOAD_RULES,
  validateImageUpload,
  validateReleaseUpload,
} from "@/lib/upload-rules";

export const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
  },
});

const BUCKET = process.env.R2_BUCKET_NAME || "sourabh-labs-releases";

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY
  );
}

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
