import { NextResponse } from "next/server";
import { getUploadedMedia } from "@/lib/db";

const SAFE_ID_RE = /^med_[a-f0-9]{16,32}$/;

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!SAFE_ID_RE.test(id)) {
    return NextResponse.json({ error: "Mídia inválida." }, { status: 400 });
  }

  const media = await getUploadedMedia(id);
  if (!media) {
    return NextResponse.json({ error: "Mídia não encontrada." }, { status: 404 });
  }

  const bytes = Buffer.from(media.data_base64, "base64");
  return new NextResponse(bytes, {
    status: 200,
    headers: {
      "Content-Type": media.mime_type,
      "Content-Length": String(bytes.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
