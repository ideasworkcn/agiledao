import { NextResponse } from "next/server";
import prisma from '@/lib/db';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';


export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const task = await prisma.task.findUnique({
      where: { id: params.id },
      include: {
        user_story: true,
      },
    });

    if (!task) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    return NextResponse.json(task);
  } catch (error) {
    console.error("Error in task API:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const token = cookies().get('token')?.value;
    const session = token ? await verifyToken(token) : null;
    
    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 获取当前任务以检查权限
    const currentTask = await prisma.task.findUnique({
      where: { id: params.id },
      select: {
        member_id: true
      }
    });

    if (!currentTask) {
      return NextResponse.json(
        { message: "Task not found" },
        { status: 404 }
      );
    }

    // 检查是否是任务的执行者或Scrum Master
    if (currentTask.member_id !== session.user_id && session.role !== 'Scrum Master') {
      return NextResponse.json(
        { message: "Only task assignee or Scrum Master can delete tasks" },
        { status: 403 }
      );
    }

    const deletedTask = await prisma.task.delete({
      where: { id: params.id },
    });

    return NextResponse.json(deletedTask);
  } catch (error) {
    console.error("删除任务时出错:", error);
    return NextResponse.json(
      { message: "服务器内部错误" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
