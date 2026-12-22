import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";

import { ADMIN_COOKIE, isValidSession } from "@/lib/admin-session";
import { s3 } from "@/lib/storage";

export async function POST(request) {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!isValidSession(token)) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const { filename, contentType } = await request.json();
  if (typeof filename !== "string" || !/^(image|video)\//.test(contentType ?? "")) {
    return Response.json({ error: "Archivo no válido" }, { status: 400 });
  }

  const ext = filename.split(".").pop();
  const key = `uploads/${randomUUID()}.${ext}`;

  const command = new PutObjectCommand({
    Bucket: process.env.B2_BUCKET_NAME,
    Key: key,
    ContentType: contentType,
  });

  const signedUrl = await getSignedUrl(s3, command, {
    expiresIn: 900,
    unhoistableHeaders: new Set(["x-amz-checksum-crc32"]),
    unsignableHeaders: new Set(["content-length", "content-type"]),
  });

  const publicUrl = `${process.env.NEXT_PUBLIC_CDN_URL}/${key}`;
  return Response.json({ signedUrl, publicUrl });
}
