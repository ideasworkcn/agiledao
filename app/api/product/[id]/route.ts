import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
    });
    
    if (product) {
      return NextResponse.json(product);
    } else {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
  } catch (error) {
    console.error('Failed to fetch product:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch product',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.$transaction(async (prisma) => {
      // 先删除所有关联的MediaFile
      await prisma.mediaFile.deleteMany({
        where: { product_id: params.id }
      });

      // 查找当前产品下的所有sprint
      const sprints = await prisma.sprint.findMany({
        where: { product_id: params.id }
      });

      // 删除所有sprint关联的SprintUserStory
      for (const sprint of sprints) {
        await prisma.sprintUserStory.deleteMany({
          where: { sprint_id: sprint.id }
        });
      }
      
      // 再删除所有关联的Sprint
      await prisma.sprint.deleteMany({
        where: { product_id: params.id }
      });

      // 查询所有Epic feature story
      const epics = await prisma.epic.findMany({
        where: { product_id: params.id },
        include: {
          features: {
            include: {
              userstories: true
            }
          },
        }
      });



    // 先删除与UserStory关联的记录
    // 删除SprintUserStory关联
    await prisma.sprintUserStory.deleteMany({
      where: {
        user_story: {
          product_id: params.id
        }
      }
    });
    
    // 删除任务
    await prisma.task.deleteMany({
      where: { product_id: params.id }
    });
    
    // 再删除UserStory
    await prisma.userStory.deleteMany({
      where: { product_id: params.id }
    });

      // 遍历删除所有关联的 UserStory、Feature 和 Epic
      for (const epic of epics) {
        await prisma.feature.deleteMany({
          where: { epic_id: epic.id }
        });
      }
      // 删除 Epic
      await prisma.epic.deleteMany({
        where: { product_id: params.id }
      });

      // 删除所有的copy
      await prisma.productCopy.deleteMany({
        where: { product_id: params.id }
      });
      // 删除所有的copytopic
      await prisma.productTopic.deleteMany({
        where: { product_id: params.id }
      });


      
      // 最后删除Product
      await prisma.product.delete({
        where: { id: params.id },
      });
    });
    
    return NextResponse.json({ message: 'Product and all related records deleted successfully' });
  } catch (error) {
    console.error('Failed to delete product:', error);
    return NextResponse.json(
      { error: 'Failed to delete product and related records' }, 
      { status: 500 }
    );
  }
}