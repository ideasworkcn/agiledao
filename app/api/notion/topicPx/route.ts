import { NextResponse } from 'next/server'
import prisma from '@/lib/db'



export async function POST(req: Request): Promise<Response> {
  try {
    const { topics } = await req.json()
    console.log(topics)

    // 批量更新话题的排序值
    const updatePromises = topics.map((topic: any) => {
      const { id, pxh } = topic
      return prisma.productTopic.update({
        where: { id },
        data: { pxh },
      })
    })

    await Promise.all(updatePromises)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('更新话题排序失败:', error)
    return NextResponse.json(
      { error: '更新话题排序失败' },
      { status: 500 }
    )
  }
}
