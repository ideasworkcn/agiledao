import { OpenAI } from "openai";
import fs from 'fs';
import path from 'path';

const configPath = path.join(process.cwd(), 'config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

const openai = new OpenAI({
  baseURL: config.openai.baseURL || 'https://api.deepseek.com',
  apiKey: config.openai.apiKey,
});

export async function POST(req: Request) {
  const { prompt } = await req.json();

  const completion = await openai.chat.completions.create({
    messages: [
      { role: "system", content: "你是顶级项目管理大师，根据已有的内容完成项目文档" },
      { role: "user", content: prompt }
    ],
    model: config.openai.model ,
    stream: true,  // 启用流式响应
  });

  // 创建可读流
  const stream = new ReadableStream({
    async start(controller) {
      for await (const chunk of completion) {
        const content = chunk.choices[0]?.delta?.content || '';
        controller.enqueue(new TextEncoder().encode(content));
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain',
    },
  });
}