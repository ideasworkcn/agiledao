import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET(request: Request, { params }: { params: { product_id?: string } }) {
  try {
    // For static generation, params.product_id will be available
    // For dynamic requests, fall back to searchParams if needed
    let product_id = params?.product_id;
    
    // Only parse URL if we don't have product_id from params
    if (!product_id && process.env.NODE_ENV !== 'production') {
      const url = new URL(request.url);
      product_id = url.searchParams.get('product_id');
    }
    
    if (!product_id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    // 从task表中查询所有相关的团队成员，并统计任务数量和工时
    const teamMembers = await prisma.task.groupBy({
      by: ['member_id'],
      where: {
        product_id: product_id,
      },
      _count: {
        id: true, // 统计任务数量
      },
      _sum: {
        hours: true, // 统计工时总和
      },
    }).catch(() => []);

    // 如果没有任务数据，返回空数组
    if (!teamMembers.length) {
      return NextResponse.json([]);
    }

    // 获取成员详细信息
    const membersWithDetails = await prisma.user.findMany({
      where: {
        id: {
          in: teamMembers.map(t => t.member_id)
        }
      },
      select: {
        id: true,
        name: true,
        role: true,
        email: true,
      }
    }).catch(() => []);

    // 如果没有找到用户数据，返回空数组
    if (!membersWithDetails.length) {
      return NextResponse.json([]);
    }

    // 合并成员信息和统计数据
    const teamMembersWithStats = membersWithDetails.map(member => {
      const stats = teamMembers.find(t => t.member_id === member.id);
      return {
        ...member,
        taskCount: stats?._count?.id || 0,
        totalActualHours: stats?._sum?.hours || 0
      };
    });

    return NextResponse.json(teamMembersWithStats);
    
  } catch (error) {
    console.error('Error fetching team members:', error);
    return NextResponse.json(
      { error: 'Failed to fetch team members' },
      { status: 500 }
    );
  }
}
