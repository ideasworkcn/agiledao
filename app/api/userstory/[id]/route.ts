import { NextResponse } from 'next/server';
import prisma from '@/lib/db';


export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const userStory = await prisma.userStory.findUnique({
      where: { id: params.id },
    });
    if (!userStory) {
      return NextResponse.json({ error: 'User story not found' }, { status: 404 });
    }
    return NextResponse.json(userStory);
  } catch (error) {
    console.error('Failed to fetch user story:', error);
    return NextResponse.json({ error: 'Failed to fetch user story' }, { status: 500 });
  }
}
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    // 检查是否存在关联的任务
    const tasksCount = await prisma.task.count({
      where: { user_story_id: params.id }
    });

    if (tasksCount > 0) {
      return NextResponse.json({ 
        error: '无法删除该用户故事，存在关联的任务' 
      }, { status: 400 });
    }

    // 检查是否存在关联的冲刺
    const sprintUserStoriesCount = await prisma.sprintUserStory.count({
      where: { user_story_id: params.id }
    });

    if (sprintUserStoriesCount > 0) {
      return NextResponse.json({ 
        error: '无法删除该用户故事，存在关联的冲刺' 
      }, { status: 400 });
    }

    // 执行删除
    await prisma.userStory.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: '用户故事删除成功' });
  } catch (error) {
    console.error('删除用户故事失败:', error);
    return NextResponse.json({ error: '删除用户故事失败' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const updatedUserStory = await prisma.userStory.update({
      where: { id: params.id },
      data: body,
    });
    return NextResponse.json(updatedUserStory);
  } catch (error) {
    console.error('Failed to update user story:', error);
    return NextResponse.json({ error: 'Failed to update user story' }, { status: 500 });
  }
}