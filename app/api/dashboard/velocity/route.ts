import {NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { VelocityItem } from '@/types/Model';
export const dynamic = 'force-dynamic'; // 强制动态渲染

export async function GET(request: NextRequest) {
  try {
    // 从请求URL中获取查询参数
    const searchParams = request.nextUrl.searchParams;
    // 获取产品ID
    const product_id = searchParams.get('product_id')?.trim();

    if (!product_id) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    // Get all sprints and tasks for the product
    const sprints = await prisma.sprint.findMany({
      where: { product_id }
    });

    const tasks = await prisma.task.findMany({
      where: { 
        product_id,
      }
    });
    // console.log(tasks)

    // Calculate completed story points for each sprint
    const velocityData: VelocityItem[] = sprints.map(sprint => {
        const sprintTasks = tasks.filter(task => task.sprint_id === sprint.id);
        const completedStoryPoints = sprintTasks.reduce((sum, task) => {
          const hours = task.hours ?? 0;
          return sum + hours;
        }, 0);
  
        return {
          completed_story_points: completedStoryPoints,
          sprint_name: sprint.name || 'Unnamed Sprint'  // Provide fallback for null
        };
      });

    // Return results
    return NextResponse.json({
      success: true,
      data: velocityData
    });
  } catch (error) {
    console.error('Error fetching velocity data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch velocity data' },
      { status: 500 }
    );
  }
}
