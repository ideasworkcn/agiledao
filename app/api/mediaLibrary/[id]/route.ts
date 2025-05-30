import { NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";
import prisma from '@/lib/db';
import fs from 'fs/promises';
const MEDIA_ROOT = path.join(process.cwd(), "MediaLibrary");

export async function DELETE(request: Request,
  { params }: { params: { id: string } }) {
    try {
      const { id } = params;
      if (!id) {
        return NextResponse.json(
          { error: "id is required" },
          { status: 400 }
        );
      }

      const file = await prisma.mediaFile.findUnique({ where: { id } });
      if (!file) {
        return NextResponse.json(
          { error: "File not found" },
          { status: 404 }
        );
      }

      const filePath = path.join(MEDIA_ROOT, file.url.replace("/MediaLibrary/", ""));
      
      // 检查文件是否存在后再删除
      try {
        await fs.access(filePath);
        await fs.unlink(filePath);
      } catch (err) {
        console.warn(`File ${filePath} does not exist or cannot be accessed`);
      }

      await prisma.mediaFile.delete({ where: { id } });

      return NextResponse.json({ success: true });
    } catch (error) {
      console.error("Error deleting file:", error);
      return NextResponse.json(
        { error: "Failed to delete file" },
        { status: 500 }
      );
    }
}


export async function GET(request: Request,
  { params }: { params: { id: string } }) {
    try {
      const { id } = params;
      if (!id) {
        return NextResponse.json(
          { error: "id is required" },
          { status: 400 }
        );
      }

      const file = await prisma.mediaFile.findUnique({ where: { id } });
      if (!file) {
        return NextResponse.json(
          { error: "File not found" },
          { status: 404 }
        );
      }

      const filePath = path.join(MEDIA_ROOT, file.url.replace("/MediaLibrary/", ""));
      
      // 检查文件是否存在
      try {
        await fs.access(filePath);
      } catch (err) {
        return NextResponse.json(
          { error: "File not found on disk" },
          { status: 404 }
        );
      }

      // 读取文件内容
      const fileContent = await fs.readFile(filePath);
      
      // 设置响应头
      const headers = new Headers();
      headers.set('Content-Type', file.type);
      const encodedFilename = encodeURIComponent(file.name);
      headers.set('Content-Disposition', `attachment; filename*=UTF-8''${encodedFilename}`);

      return new NextResponse(fileContent, {
        status: 200,
        headers
      });
    } catch (error) {
      console.error("Error downloading file:", error);
      return NextResponse.json(
        { error: "Failed to download file" },
        { status: 500 }
      );
    }
}
