import { NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";
import prisma from '@/lib/db';
import fs from 'fs/promises';

const MEDIA_ROOT = path.join(process.cwd(), "MediaLibrary");

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const product_id = searchParams.get("product_id");

  if (!product_id) {
    return NextResponse.json(
      { error: "product_id is required" },
      { status: 400 }
    );
  }

  try {
    const files = await prisma.mediaFile.findMany({
      where: { product_id },
    });
    return NextResponse.json(files);
  } catch (error) {
    console.error("Error fetching media files:", error);
    return NextResponse.json(
      { error: "Failed to fetch media files" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const product_id = formData.get("product_id") as string;

    if (!file || !product_id) {
      return NextResponse.json(
        { error: "File and product_id are required" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileName = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
    const filePath = path.join(MEDIA_ROOT, product_id, fileName);

    // Ensure directory exists
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, buffer);

    const mediaFile = await prisma.mediaFile.create({
      data: {
        id: crypto.randomUUID(),
        name: file.name,
        type: file.type,
        size: file.size,
        url: `/MediaLibrary/${product_id}/${fileName}`,
        product_id,
        created_at: new Date().toISOString(),
      },
    });

    return NextResponse.json(mediaFile);
  } catch (error) {
    console.error("Error uploading file:", error);
    return NextResponse.json(
      { error: "Failed to upload file" },
      { status: 500 }
    );
  }
}
