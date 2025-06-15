import { OpenAI } from "openai";
import fs from 'fs';
import path from 'path';
import moment from "moment";


const configPath = path.join(process.cwd(), 'config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

const openai = new OpenAI({
  baseURL: config.openai.baseURL || 'https://api.deepseek.com',
  apiKey: config.openai.apiKey,
});

export async function POST(req: Request) {
  const { productId } = await req.json();
// 从数据库获取产品的所有用户故事
const userstoryList = await prisma.userStory.findMany({
  where: {
    product_id: productId
  },
  select: {
    id: true,
    number: true,
    name: true,
    importance: true,
  }
});

// 将用户故事数据转换为紧凑的JSON字符串，只包含number
const storiesJson = JSON.stringify(userstoryList.map(story => ({
  number: story.number,
  name: story.name,
  importance: story.importance,
})), null, 0);


// 构建提示词，将用户故事ID和内容组合


  const completion = await openai.chat.completions.create({
    messages: [
      {
        role: "system",
        content: `你是一位专业的Scrum大师，请根据提供的用户故事规划sprint，每个sprint包含5-10个用户故事，最多5个sprint，所有sprint包含全部用户故事，不能重复包含。
返回格式：sprint名称｜目标｜userstory1｜userstory2｜userstory3
返回示例如下：
sprint 1 ｜用户登陆搜索 ｜12 ｜11｜13｜14
sprint 2 ｜用户信息管理商品 ｜5 ｜6 ｜7
sprint 3 ｜用户购物车结算 ｜1 ｜4 ｜8
sprint 4 ｜用户订单管理 ｜3 ｜2｜9｜10
`
      },
      { role: "user", content: storiesJson }
    ],
    model: config.openai.model,
  });
  
  // 直接返回完成的内容
  const content = completion.choices[0].message.content;
  console.log(content);
// 解析返回的sprint文本内容
const sprintLines = content.split('\n');
let storyIdsAll: string[] = [];

// 创建sprint和关联的user stories
let lastEndDate = new Date();
let index = 0;
for (const line of sprintLines) {
  if (!line.trim()) continue;
  index++;
  
  // 解析每行sprint数据
  const parts = line.split('｜').map(p => p.trim());
const sprintName = parts[0];
const sprintGoal = parts[1];
  
  // 计算日期
  const currentDate = new Date();
  const startDate = index === 0 ? currentDate : new Date(lastEndDate.getTime() + 8 * 24 * 60 * 60 * 1000);
  const endDate = new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000);
  const demoDate = endDate;
  lastEndDate = endDate;

  // 创建sprint记录
  const sprint = await prisma.sprint.create({
    data: {
      name: sprintName.trim(),
      goal: sprintGoal.trim(),
      product_id: productId,
      start_date: moment(startDate).format('YYYY-MM-DD'),
      end_date: moment(endDate).format('YYYY-MM-DD'), 
      demo_date: moment(demoDate).format('YYYY-MM-DD'),
      status: '规划中',
      estimate_velocity: 0,
      actual_velocity: 0,
      daily_standup: '',
      sprint_review: '',
      review_summary: ''
    }
  });

  // 获取该sprint包含的所有user story ID
  const storyNumbers = line.split('｜')
    .slice(2)
    .map(id => parseInt(id.trim()))
    .filter(id => !isNaN(id));

// 根据story number获取对应的story id
const storyIds = storyNumbers.map(number => {
  const story = userstoryList.find(s => s.number === number);
  return story ? story.id : null;
}).filter(id => id !== null);

storyIdsAll = [...storyIdsAll, ...storyIds];


  // 创建sprint和user story的关联关系
  await prisma.sprintUserStory.createMany({
    data: storyIds.map(storyId => ({
      sprint_id: sprint.id,
      user_story_id: storyId
    }))
  });
}

// 更新所有关联的user story状态为进行中
await prisma.userStory.updateMany({
  where: {
    id: {
      in: storyIdsAll
    }
  },
  data: {
    status: 'In Progress'
  }
});






return new Response(JSON.stringify({ code: 200, message: "Sprint计划已创建" }), {
  headers: {
    'Content-Type': 'application/json',
  },
  status: 200
});
}