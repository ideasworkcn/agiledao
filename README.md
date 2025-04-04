# 【敏捷之道】（AgileDao）
以 pingcode 和禅道为案例分析软件功能，复刻开源的一个极简敏捷开发 scrum 管理软件，适合小型开发团队和独立开发者使用。

## 视频演示

[![dashboard](md/img/dashboard.png)](https://www.bilibili.com/video/BV1mUXuY1Esy/?spm_id_from=333.999.0.0&vd_source=66d115bc9caa62097a813d70e9505111)

## 软件含义

"敏捷之道"（AgileDao）是一款基于敏捷开发的产品项目管理软件，名称含义：

1. **敏捷**：采用Scrum框架，快速响应需求变化
2. **道**：实践敏捷开发的路径

## 软件功能：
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


关于 scrum 知识请查看 [scrum 是什么](./scrum.md)

## 软件界面
![软件主页](md/img/home.png)
<!-- ![dashboard](md/img/dashboard.png) -->
![userstory](md/img/userstory.png)
![backlog](md/img/backlog.png)
![sprint](md/img/sprint.png)
![task](md/img/task.png)

## 详细使用教程

http://scrum.ideaswork.cn/documentation

## 开始使用

测试地址：[http://scrum.ideaswork.cn/](http://scrum.ideaswork.cn/)
登录 Scrum Master 账号密码：

- 123@qq.com
- 密码：123456

项目地址：[https://gitee.com/ideaswork/agiledao](https://gitee.com/ideaswork/agiledao)

### 如何本地部署
1. 确保 Node.js 18 或更高版本
2. 克隆项目到本地：`git clone https://gitee.com/ideaswork/agiledao.git`
3. 安装依赖：`pnpm install`
4. 运行项目：`pnpm run dev`
5. 在浏览器中访问：http://localhost:3000

如需指定端口请修改 package.json


### 本项目使用技术：

注意部分依赖需科学上网下载

- Next.js 全栈框架
- React Server Components
- Tailwind CSS 样式
- shadcn UI 组件库
- @hello-pangea/dnd 拖拽库
- novel.sh 富文本编辑器
- Prisma ORM
- Sqlite 本地文件数据库


## 版权声明
本项目旨在为独立开发者和初创团队提供轻量级的产品开发敏捷管理工具。为保证开发者权益，本项目采用双重许可证模式：

- 社区版：开源免费，适用于学校教育机构，学术研究项目，非营利组织，个人学习等非商业用途。
- 商业版：商业用途软件授权 298元/年 。适合独立开发者和小型团队使用。

商业版请联系微信获取培训和技术支持：wqg599252594 备注企业名称
如需直接购买部署版本（微型服务器）可联系微信：wqg599252594



## 社交媒体

欢迎在以下社交媒体平台上关注我们：

- Gitee: [https://gitee.com/ideaswork/agiledao](https://gitee.com/ideaswork/agiledao)
- Bilibili: [https://space.bilibili.com/28249524](https://space.bilibili.com/28249524)
- Twitter: [@wqg599252594](https://twitter.com/wqg599252594)

我们会在这些平台上分享项目更新、Scrum 最佳实践和开发技巧。欢迎与我们互动！

打赏二维码：
<div style="display: flex; gap: 20px;">
  <img src="wechatpay.png" width="200" alt="微信支付">
  <img src="alipay.png" width="200" alt="支付宝">
</div>
