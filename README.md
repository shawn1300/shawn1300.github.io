# Shawn's Blog

> 海边的夏天 · 海风车站、星落之前、窗边午睡

个人博客 & 生活记录空间，基于 Next.js 16 + Supabase 构建。

**在线访问**：[shawn1300.cc.cd](https://shawn1300.cc.cd)

**维护入口**　[页面与维护地图](docs/site-map.md) · [常改位置](docs/site-map.md#常改位置) · [后台与登录](docs/site-map.md#后台与登录) · [接口索引](docs/site-map.md#接口索引)

---

## 技术栈

| 层面 | 技术 |
|------|------|
| 框架 | [Next.js 16](https://nextjs.org/) (App Router) |
| 语言 | TypeScript 5 |
| 样式 | [Tailwind CSS 4](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) |
| 数据库 | [Supabase](https://supabase.com/) PostgreSQL |
| 认证 | Supabase Auth 站主账号、密码与 TOTP 二次验证 |
| 存储 | Supabase Storage |
| 渲染 | react-markdown + highlight.js |
| 部署 | Vercel |

## 功能

- **博客文章** — Markdown 写作，代码高亮，分类 & 标签，归档时间线
- **日记** — 轻量日常记录，独立展示
- **相册** — 生活瞬间，图片画廊
- **评论** — 无需登录，匿名评论 (Supabase Realtime)
- **友链** — 朋友们的主页链接
- **全局搜索** — `Ctrl+K` 快捷搜索文章 & 日记
- **后台管理** — 分屏 Markdown 编辑器，草稿/发布状态，图片上传
- **多语言** — 简体中文、英文、日文手动切换，语言写入 Cookie，不读取浏览器语言
- **自动翻译** — DeepSeek 每天增量翻译，只翻译有变化的 Markdown 块
- **响应式** — 适配桌面 & 移动端
- **主题** — 按客户端时区估算日出日落，支持手动固定浅色或深色
- **环境监测** — `/environment` 与 `/environment/dormitory` 展示场所读数和趋势
- **站主工具** — Cisco Lab 实验资料与阅后即焚链接创建
- **服务器状态** — 独立的 /status 页面汇总 Komari 节点状态与资源使用率

## 项目结构

```
shawn1300/
├── app/                    # Next.js App Router
│   ├── [locale]/           # 语言路由（中文无前缀，英文 /en，日文 /ja）
│   │   ├── (blog)/         # 共用页头、页脚的前台、登录与后台页面
│   │   ├── (burn)/         # 一次性消息领取
│   │   ├── (environment)/  # 环境监测
│   │   ├── (status)/       # 服务器状态
│   │   ├── (labs)/         # 私有实验阅读页
│   │   └── (celebration)/  # 独立庆祝页面
│   └── api/                # API Routes
├── components/             # React 组件
├── lib/                    # 工具函数 & Supabase 客户端
├── types/                  # TypeScript 类型定义
├── supabase/               # 数据库迁移文件
├── docs/                   # 项目文档
└── public/                 # 静态资源
```

## 本地开发

### 环境要求

- Node.js 20+
- npm / yarn / pnpm

### 快速开始

```bash
# 克隆仓库
git clone https://github.com/shawn1300/shawn1300.github.io.git
cd shawn1300.github.io

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env.local
# 编辑 .env.local，填入 Supabase 与 DeepSeek 配置

# 启动开发服务器
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看。

### 环境变量

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# 站点
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# DeepSeek 自动翻译
DEEPSEEK_API_KEY=your-deepseek-api-key
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_TRANSLATION_MODEL=deepseek-v4-flash
CRON_SECRET=一段随机长字符串

# Home Assistant 环境数据私有写入，仅配置在服务端
ENVIRONMENT_INGEST_TOKEN=另一段独立的随机长字符串

# 可选：手动同步并发数（默认 2，Cron 固定为 1）
TRANSLATION_CONCURRENCY=2
TRANSLATION_BATCH_CHARACTERS=2000
TRANSLATION_BATCH_ITEMS=16
```

`DEEPSEEK_TRANSLATION_MODEL` 不在代码中写死。DeepSeek 发布或调整模型 ID 后，以其控制台/API 文档显示的准确值为准。

### 初始化多语言数据库

部署新版代码前，在 Supabase SQL Editor 中执行：

```text
supabase/migrations/005_i18n_translations.sql
```

迁移会创建文章、日记、分类、标签的译文表，以及翻译运行记录和变更触发器。环境监测还需要按顺序执行 `supabase/migrations/006_environment_monitoring.sql`。Service Role Key 与 `ENVIRONMENT_INGEST_TOKEN` 只能配置在服务端环境变量中，不能使用 `NEXT_PUBLIC_` 前缀。

### 翻译运行方式

- Vercel Cron 使用 `0 18 * * *`（UTC），对应北京时间每天凌晨 2 点。
- 后台 `/admin/translations` 点击一次即可连续执行多轮；保持页面打开，直到全部完成或手动停止。
- 手动同步默认并发 2 个不同译文任务，遇到 429 自动降为单并发；每日 Cron 固定为单并发。
- 单个 DeepSeek 请求默认最多包含 2,000 个源字符和 16 个翻译块；请求超时后自动二分，并将后续任务降为单并发。
- 每个成功批次立即保存断点。长文章、函数超时或页面关闭后，下次只继续缺失的块。
- 后台会显示准确的等待数量、失败内容和错误原因，并支持单项或全部重试。
- 修改中文内容后，旧译文会标记为待处理；同步时按 Markdown 块哈希复用未变化部分。
- 英文或日文译文缺失/过期时，页面暂时显示中文原文和提示，不会出现空白页。
- 评论正文保持访客提交时的原语言，只翻译评论界面。

## 阅后即焚

从博客页脚进入 `/burn`，任何人都能创建一次性纯文本链接，每个 IP 每 10 分钟最多 5 条。站主可通过二次验证后在 `/admin/burn` 创建，不占访客额度。收件人无需登录，点击「查看并销毁」后才能看到正文。正文由浏览器加密和解密，Supabase 保存密文。

1. 在 Supabase 应用 `supabase/migrations/20261127155328_burn_messages.sql`。
2. 在 Supabase 后台的 Authentication → Users 找到站主账号的 User UID，将它设为服务端环境变量 `BURN_OWNER_USER_ID`。本地用 `.env.local`，Vercel 部署用项目环境变量。
3. 使用现有的 `CRON_SECRET` 启用 Vercel 每日清理。消息到期后立即不可领取，清理任务随后删除已过期的密文。

访客额度由服务端使用 Vercel 提供的 IP 和时间窗口计算 HMAC。每次创建同时写入一个短期占位记录和一条密文，复用现有主键约束和过期清理任务。非 Vercel 环境共享额度。

## HTML 预览与分享

站主完成二次验证后，从后台侧栏打开 `/admin/html`。上传独立的 UTF-8 HTML 文件（最大 32 MiB），文件保存在私有桶 `admin-labs` 的 `html-preview/` 目录，保留至手动删除。后台预览默认禁用脚本。外部依赖需要提前内嵌。Cisco Lab 仅保留题库阅读和练习进度。

文件默认私有。点击「分享」，仅在文件可信时按需勾选「打开链接时自动启用 JavaScript」，然后点击「复制链接」，将完整的 `/html#…` 地址发给收件人。该选择仅影响本次复制的链接，访客仍可手动切换脚本。普通链接和自动启用脚本的链接可同时使用，取消分享或删除文件后两者均失效。重新分享会生成新链接。任何拿到链接的人都可查看和保存内容，撤销无法收回已经加载的副本。

分享标记保存在同一私有桶的 `html-shares/` 目录。服务端使用文件标识、分享标记 ID 和 `SUPABASE_SERVICE_ROLE_KEY` 生成 HMAC。轮换此密钥后，已分享文件需要重新复制链接。无需新建数据表或开放存储桶。

## 部署

一键部署到 Vercel：

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

或手动构建：

```bash
npm run build
npm start
```

Vercel 项目还需要配置 `.env.example` 中的 Supabase、DeepSeek 和 `CRON_SECRET`。首次发布后可登录后台进入“自动翻译”，点击一次连续同步以生成已有内容的英文和日文译文。

环境监测的模块化添加教程、恢复入口与运维说明分别见 [环境监测配置](docs/environment-configuration-guide.md)、[后续步骤](docs/environment-next-steps.md) 和 [运维说明](docs/environment-operations.md)。Komari 状态页与新增服务器配置见 [服务器状态页配置](docs/status-monitoring.md)。

## License

MIT © [shawn1300](https://github.com/shawn1300)
