import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { lines, productId } = await req.json();
    
    // 将输入文本按行分割
    // const lines = text.split('\n').filter(line => line.trim());
    
    // 临时存储epic和feature的映射
    const epicMap = new Map();
    const epicDataMap = new Map();
    const maxNumber = await prisma.userStory.aggregate({
      where: {
        product_id: productId
      },
      _max: { 
        number: true 
      }
    });

    let nextNumber = (maxNumber._max.number||0) + 1;
    
    // 处理每一行文本
    for (const line of lines) {
      const [epicName, featureName, userStory] = line.split('｜');
      nextNumber++;
      
      // 处理Epic
      let epic;
      if (!epicMap.has(epicName)) {
        // 创建新的Epic数据
        epic = {
          id: crypto.randomUUID(),
          product_id: productId,
          name: epicName,
          px: epicMap.size + 1,
          features: []
        };
        epicMap.set(epicName, epic);
        epicDataMap.set(epic.id, epic);
      } else {
        epic = epicMap.get(epicName);
      }
      
      // 使用Map缓存Feature
      const featureKey = `${epicName}-${featureName}`;
      let feature = epicMap.get(featureKey);
      
      if (!feature) {
        // 创建新的Feature数据
        feature = {
          id: crypto.randomUUID(),
          name: featureName,
          epic_id: epic.id,
          px: epic.features.length + 1,
          userstories: []
        };
        
        // 将feature添加到对应epic中
        epic.features.push(feature);
        
        // 缓存feature
        epicMap.set(featureKey, feature);
      }
      
      // 创建UserStory数据
      const userStoryData = {
        id: crypto.randomUUID(),
        name: userStory,
        number: nextNumber,
        importance: 100 - nextNumber,
        // estimate: 5,
        feature_id: feature.id,
        product_id: productId,
        status: 'TODO',
        px: feature.userstories.length + 1
      };
      
      // 将userStory添加到对应feature中
      feature.userstories.push(userStoryData);
    }
    
    // 将所有数据整理成数组
    // 将Epic、Feature和UserStory批量保存到数据库
    const epicsData = Array.from(epicDataMap.values());
    
    // 创建所有Epic
    await prisma.epic.createMany({
      data: epicsData.map(({ id, product_id, name, px }) => ({
        id,
        product_id,
        name,
        px
      }))
    });

    // 创建所有Feature
    const featuresData = epicsData.flatMap(epic => 
      epic.features.map(feature => ({
        id: feature.id,
        name: feature.name,
        epic_id: feature.epic_id,
        px: feature.px
      }))
    );
    await prisma.feature.createMany({
      data: featuresData
    });

    // 创建所有UserStory
    const userStoriesData = epicsData.flatMap(epic =>
      epic.features.flatMap(feature =>
        feature.userstories.map(story => ({
          id: story.id,
          name: story.name,
          number: story.number,
          importance: story.importance,
          feature_id: story.feature_id,
          product_id: story.product_id,
          status: story.status,
          px: story.px
        }))
      )
    );
    await prisma.userStory.createMany({
      data: userStoriesData
    });

    // 查询并返回完整的数据结构
    // const epics = await prisma.epic.findMany({
    //   where: { product_id: productId },
    //   orderBy: { px: 'asc' },
    //   include: {
    //     features: {
    //       orderBy: { px: 'asc' },
    //       include: {
    //         userstories: {
    //           orderBy: { px: 'asc' },
    //         },
    //       },
    //     },
    //   },
    // });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing user stories:', error);
    return NextResponse.json(
      { error: 'Failed to process user stories' },
      { status: 500 }
    );
  }
}
