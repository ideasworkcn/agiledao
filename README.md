# 【敏捷之道】（AgileDao）
以 pingcode 和禅道为案例分析软件功能，复刻开源的一个极简敏捷开发 scrum 管理软件，适合小型开发团队和独立开发者使用。

## 视频演示

[![dashboard](md/img/dashboard.png)](https://www.bilibili.com/video/BV1mUXuY1Esy/?spm_id_from=333.999.0.0&vd_source=66d115bc9caa62097a813d70e9505111)

## 软件含义

"敏捷之道"（AgileDao）是一款基于敏捷开发的项目管理软件，名称含义：

1. **敏捷**：采用Scrum框架，快速响应需求变化
2. **道**：实践敏捷开发的路径

软件功能：
- 产品管理：创建和管理项目
- 文档管理：创建和管理项目文档
- 用户故事地图：可视化用户旅程和产品功能
- 产品待办事项：管理和优先排序产品需求
- Sprint管理：规划和管理迭代周期
- 任务管理：跟踪和分配Sprint任务
- 工时管理：记录和分析工作时间
- 仪表盘：实时查看燃尽图、任务分布和工作量

帮助团队：
- 提高需求可视化
- 优化任务优先级
- 增强迭代规划
- 提升工作效率
- 实现数据驱动决策


## 软件界面
![软件主页](md/img/home.png)
![dashboard](md/img/dashboard.png)
![userstory](md/img/userstory.png)
![backlog](md/img/backlog.png)
![sprint](md/img/sprint.png)
![task](md/img/task.png)

## 详细使用教程

http://scrum.ideaswork.cn/documentation

## 开始使用

测试地址：[http://scrum.ideaswork.cn/](http://scrum.ideaswork.cn/)
登录 Scrum Master 账号密码：

- 599252594@qq.com
- 密码：123456


项目地址：[https://gitee.com/ideaswork/agiledao](https://gitee.com/ideaswork/agiledao)


### 如何本地部署
1. 确保 Node.js 18 或更高版本
2. 克隆项目到本地：`git clone https://gitee.com/ideaswork/agiledao.git`
3. 安装依赖：`pnpm install`
4. 运行项目：`pnpm run dev`
5. 在浏览器中访问：http://localhost:3000

如需指定端口请修改 package.json

#### 部署

1. 克隆项目到本地：`git clone https://gitee.com/ideaswork/agiledao.git`
2. 安装依赖：`pnpm install`
3. 构建项目：`pnpm run build`
4. 启动项目：`pnpm run start`
5. 在浏览器中访问：http://服务器公网ip（确保端口已经放开）



### 本项目使用技术：

- Next.js 全栈框架
- React Server Components
- Tailwind CSS 样式
- shadcn UI 组件库
- @hello-pangea/dnd 拖拽库
- novel.sh 富文本编辑器
- Prisma ORM
- Sqlite 本地文件数据库


## 版权声明

本项目采用双重许可证模式：

- 社区版：开源免费，适用于个人学习和非商业用途
- 商业版：需获取商业授权，包含完整源码、技术支持和定制开发服务

商业授权详情请联系：
- 邮箱：599252594@qq.com
- 微信：wqg599252594

未经授权，禁止将本项目用于商业目的。违者将承担相应法律责任。

打赏二维码：
<div style="display: flex; gap: 20px;">
  <img src="wechatpay.png" width="200" alt="微信支付">
  <img src="alipay.png" width="200" alt="支付宝">
</div>


关于 scrum 知识请查看 [scrum 是什么](./scrum.md)


## 社交媒体

欢迎在以下社交媒体平台上关注我们：

- GitHub: [https://github.com/ideasworkcn/agiledao](https://github.com/ideasworkcn/agiledao)
- Gitee: [https://gitee.com/ideaswork/agiledao](https://gitee.com/ideaswork/agiledao)
- Bilibili: [https://space.bilibili.com/28249524](https://space.bilibili.com/28249524)
- Zhihu: [https://www.zhihu.com/people/wang-qing-gang-41](https://www.zhihu.com/people/wang-qing-gang-41)
- Twitter: [@wqg599252594](https://twitter.com/wqg599252594)
- YouTube: [https://www.youtube.com/channel/UChxgfdsYVrQw-jy1IxWbSNA](https://www.youtube.com/channel/UChxgfdsYVrQw-jy1IxWbSNA)

我们会在这些平台上分享项目更新、Scrum 最佳实践和开发技巧。欢迎与我们互动！

