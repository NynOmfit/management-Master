import { put } from "@vercel/blob";
import { NextResponse } from "next/server";

export async function POST(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const filename = searchParams.get("filename");

  if (!filename) {
    return NextResponse.json({ error: "Missing filename" }, { status: 400 });
  }

  if (!request.body) {
    return NextResponse.json({ error: "Missing request body" }, { status: 400 });
  }

  const blob = await put(filename, request.body, {
    access: "private",
  });

  return NextResponse.json(blob);
}
