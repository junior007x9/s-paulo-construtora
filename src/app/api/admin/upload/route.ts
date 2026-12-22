import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { saveUploadedMedia } from "@/lib/db";

export const dynamic = "force-dynamic";

const MAX_BYTES = 3_500_000; // 3.5 MB server cap (client pre-compresses to ~220 KB)

function detectMimeFromMagicBytes(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return "image/png";
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Formato multipart/form-data inválido." },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Selecione uma imagem válida (JPG, PNG ou WebP)." },
      { status: 400 },
    );
  }

  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Imagem vazia ou acima do limite de 3,5 MB." },
      { status: 413 },
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detectedMime = detectMimeFromMagicBytes(buffer);
  if (!detectedMime) {
    return NextResponse.json(
      { error: "Formato não suportado. Envie JPG, PNG ou WebP." },
      { status: 415 },
    );
  }

  const id = `med_${crypto.randomBytes(12).toString("hex")}`;
  const cleanName = (file.name || "foto.jpg")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(0, 80);

  await saveUploadedMedia({
    id,
    filename: cleanName,
    mime_type: detectedMime,
    data_base64: buffer.toString("base64"),
    size_bytes: buffer.length,
    uploaded_by: session.email,
    created_at: new Date().toISOString(),
  });

  const url = `/api/media/${id}`;

  await recordAuditLog({
    actor: session,
    action: "media.upload",
    entityType: "media",
    entityId: id,
    entityLabel: cleanName,
    after: {
      url,
      mime_type: detectedMime,
      size_bytes: buffer.length,
    },
    request,
  });

  return NextResponse.json(
    {
      url,
      id,
      mimeType: detectedMime,
      sizeBytes: buffer.length,
    },
    { status: 201 },
  );
}
