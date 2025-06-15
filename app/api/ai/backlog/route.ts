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
      { role: "system", content: "你是一位经验丰富的敏捷开发技术专家。请基于提供的user story进行简要分析：\n1. 评估开发复杂度，考虑技术实现难度、依赖关系、测试需求等因素\n2. 给出准确的开发工时估算（人天）\n3. 提供简洁的验收演示步骤，要求语言简练不包含无关回复\n\n请严格按照以下格式返回：工时估算｜验收步骤（每步都要具体且可验证）\n\n示例：2｜1. 登录系统验证权限 2. 输入会议信息并保存 3. 选择并发送邀请给指定成员 4. 成员收到邀请并确认参加 5. 检查会议室日程表更新" },
      { role: "user", content: 'userstory:' + prompt }
    ],
    model: config.openai.model,
  });
  // 返回完整的响应文本
  const content = completion.choices[0].message.content;
  console.log(content);
  // 根据｜分隔符拆分估时和演示步骤
  const [estimate, howtodemo] = content.split('｜');
  return new Response(JSON.stringify({ 
    estimate: estimate.trim(),
    howtodemo: howtodemo.trim() 
  }), {
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return new Response(JSON.stringify({ content }), {
    headers: {
      'Content-Type': 'application/json',
    },
  });
}