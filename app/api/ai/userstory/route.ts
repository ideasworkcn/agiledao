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
      {
        role: "system",
        content: `你是一位专业的Scrum大师，请根据提供的需求文档拆分成用户故事，返回格式：Epic｜Feature｜User Story。

返回示例如下，禁止返回废话，只需返回如下文本：
电商平台开发｜用户管理｜作为系统管理员，我希望能够管理用户账户，以便维护系统安全。
电商平台开发｜用户管理｜作为用户，我希望能够注册账户，以便使用平台功能。
电商平台开发｜用户管理｜作为用户，我希望能够登录账户，以便访问个人资料。
电商平台开发｜商品管理｜作为商家，我希望能够上传商品信息，以便展示商品。
电商平台开发｜商品管理｜作为商家，我希望能够编辑商品详情，以便更新信息。
电商平台开发｜商品管理｜作为用户，我希望能够搜索商品，以便快速找到所需。
电商平台开发｜订单处理｜作为用户，我希望能够创建订单，以便购买商品。
电商平台开发｜订单处理｜作为商家，我希望能够查看订单，以便处理发货。
电商平台开发｜订单处理｜作为客服，我希望能够处理退换货，以便解决用户问题。
支付系统集成｜支付处理｜作为用户，我希望能够选择支付方式，以便完成交易。
支付系统集成｜支付处理｜作为财务，我希望能够对账，以便管理资金流。
支付系统集成｜支付处理｜作为系统，我希望能够生成支付凭证，以便记录交易。

`
      },
      { role: "user", content: prompt }
    ],
    // model: "deepseek-chat",
    model: config.openai.model,
    stream: true,  // 关闭流式响应以确保返回完整JSON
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