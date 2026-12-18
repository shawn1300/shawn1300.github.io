# Shawn 的博客 · 页面与维护地图

更新于 2026-12-18。以此版本地项目为准，包含 **31 个页面模板、27 个 API 路径**，另列兼容跳转、静态工具和系统文件。动态文章、日记和多语言副本不重复计数。正式站点为 [shawn1300.cc.cd](https://shawn1300.cc.cd)。

[常改位置](#常改位置) · [前台内容](#前台内容) · [后台与登录](#后台与登录) · [独立页面](#独立页面) · [其他入口](#其他入口) · [接口索引](#接口索引) · [数据与配置](#数据与配置) · [新增页面](#新增页面) · [发布前核对](#发布前核对)

## 常改位置

先按要修改的功能找文件。下面的路径均相对仓库根目录，后面各表的源码链接可以直接打开对应文件。

| 想改什么 | 先打开 | 还要检查 |
| --- | --- | --- |
| 顶部栏目、顺序、手机导航 | [header.tsx](../components/layout/header.tsx) 的 `navItems` | 桌面和手机共用栏目数据。文案在 `messages/*.json → Navigation`。 |
| 页脚平台、图标、排列 | [footer.tsx](../components/layout/footer.tsx) | 左侧当前年份与 Shawn，中央座右铭，右侧有阅后即焚入口、[Bilibili](https://space.bilibili.com/4790056) 和 [GitHub](https://github.com/shawn1300)。桌面有文字，手机点图标。 |
| 页脚座右铭 | [简中](../messages/zh-CN.json)、[英文](../messages/en.json)、[日文](../messages/ja.json) 的 `Footer.motto` | 中文和日文当前均为「もう、何も怖くない！」。修改一份语言文件只影响该语言。 |
| 哪些页面有页头、页脚 | [博客共享布局](../app/%5Blocale%5D/%28blog%29/layout.tsx) | 前台、登录及普通后台共用页脚。登录与后台显示各自的站点入口。环境、状态、阅后即焚、HTML 分享、实验阅读和纪念卡各自独立。请勿在每个内容页重复挂载。 |
| 头像、标签页图标 | [站主头像](../public/shawn.jpg)、[站点图标](../app/icon.png) | 埃舍尔《瀑布》是页头头像。默认使用 `app/icon.png`。主题提供器按页面切换白天猫咪、夜间月猫和日记风铃。 |
| 夏日插画、版式与移动适配 | [summer.css](../app/summer.css)、[插画和图标](../public/summer/) | 首页用 station 和 twilight，日记用 window，环境和服务器分别用 breeze 和 observatory。首页按 `---` 分出系列名，封面保留在文章详情页。 |
| 排版、亮暗色、字体 | [globals.css](../app/globals.css)、[根布局](../app/%5Blocale%5D/layout.tsx) | 根布局负责字体、语言、元数据、视口。仪表盘与纪念页还各有局部 CSS。 |
| 自动日夜与手动主题 | [主题菜单](../components/theme-toggle.tsx) → [主题提供器](../components/theme-provider.tsx) → [日出日落计算](../lib/solar-theme.ts) | 浏览器时区对应 [代表地点](../lib/zone-points.json)，不请求定位。选择保存在 `shawn.theme.mode`。没有坐标时用当地 06:00–18:00。 |
| 中英日切换、默认语言 | [routing.ts](../i18n/routing.ts)、[proxy.ts](../proxy.ts)、[切换按钮](../components/language-switcher.tsx) | 切换时保留当前路径与查询参数。检查 `BLOG_LOCALE` Cookie、[请求配置](../i18n/request.ts) 和 [导航封装](../i18n/navigation.ts)。 |
| 搜索弹窗和键盘快捷键 | [search-dialog.tsx](../components/search/search-dialog.tsx) | Ctrl / ⌘ + K。搜索范围、数量、译文与摘要在 [搜索接口](../app/api/search/route.ts)。没有独立的 `/search` 页面。 |
| 音乐播放器、曲目和封面 | [音乐组件](../components/music/)、[曲目表](../components/music/tracks.ts) | `music-context.tsx` 管理播放状态，`music-player.tsx` 和 `music-panel.tsx` 管理界面。文件在 `public/music/`。 |
| 正文格式、代码高亮 | [Markdown 渲染器](../components/posts/markdown-renderer.tsx) | 文章和日记共用。连同编辑器预览、全局 CSS 一起检查。参考 [写作指南](markdown-guide.md)。 |
| 评论、访客自行删除 | [评论组件](../components/comments/)、[评论接口](../app/api/comments/route.ts) | `comment-section.tsx` 读取并订阅 Realtime，表单负责提交，单条评论组件处理删除。 |
| 后台导航、返回博客、退出 | [sidebar.tsx](../components/admin/sidebar.tsx) | [后台布局](../app/%5Blocale%5D/%28blog%29/admin/layout.tsx) 控制主体和访问检查。 |
| 返回顶部、消息提示 | [back-to-top.tsx](../components/layout/back-to-top.tsx)、[theme-toaster.tsx](../components/theme-toaster.tsx) | 在博客共享布局中挂载。 |

## 路径约定

- 下面均按中文默认网址书写。例如 `/diaries`、`/en/diaries`、`/ja/diaries` 共用一个页面模板。API 和 `public/` 文件不加语言前缀。
- `app/[locale]/` 下的圆括号目录用于组织页面和布局，不写入网址。例如 `(blog)/(session)/admin/login/page.tsx` 对应 `/admin/login`。
- 方括号是路径参数。访客阅读用 `[slug]`，站主编辑用 `[id]`。改 slug 会影响旧链接。分类筛选使用查询参数，不另建目录。
- 下表中「源码」 指向该路由的入口文件。从入口的 import 追踪复用组件、业务逻辑和样式。页面路由和接口分开维护。

```text
app/
├─ [locale]/layout.tsx       语言、字体、元数据
│  ├─ (blog)/layout.tsx      页头、音乐、主题、正文、页脚
│  │  ├─ (session)/admin/    登录与动态码
│  │  ├─ admin/              受保护的后台
│  │  └─ 其他内容页           首页、文章、日记、相册等
│  ├─ (environment)/         环境与场所
│  ├─ (status)/              服务器监控
│  ├─ (burn)/                公开创建与持链接领取
│  ├─ (labs)/                独立实验阅读
│  └─ (celebration)/         生日贺卡与旧链接
├─ api/                      HTTP 接口
└─ sitemap.ts、robots.ts     搜索引擎入口
```

## 前台内容

七个主导航入口和两个详情模板均可公开阅读。

| 网址 | 页面 | 功能 | 关联文件与注意事项 | 入口 |
| --- | --- | --- | --- | --- |
| `/` | 首页 | 文章倒序列表及分类筛选，最多读取 50 篇已发布文章。卡片点进详情。 | `components/posts/post-list.tsx`、`post-card.tsx`，查询在 `lib/posts.ts`。 | [源码](../app/%5Blocale%5D/%28blog%29/page.tsx) |
| `/categories` | 分类 | 展开分类查看文章，点击分类筛选链接进入 `/?category=分类slug`。 | `getCategoriesWithCount` 决定数量，筛选逻辑在首页。没有单独的标签列表页。 | [源码](../app/%5Blocale%5D/%28blog%29/categories/page.tsx) |
| `/archive` | 归档 | 按年月浏览文章，点击标题打开详情。 | `getAllPublishedPosts` 最多读取 500 篇，分组及日期显示在页面内。 | [源码](../app/%5Blocale%5D/%28blog%29/archive/page.tsx) |
| `/posts/[slug]` | 文章详情 | 按 slug 取已发布文章，显示封面、日期、分类、标签、Markdown、翻译提示和评论。 | `lib/posts.ts`、`components/posts/markdown-renderer.tsx`、`components/comments/`。 | [源码](../app/%5Blocale%5D/%28blog%29/posts/%5Bslug%5D/page.tsx) |
| `/diaries` | 日记列表 | 按年月展示标题和日期，链接到日记详情。 | `lib/diaries.ts` 的 `getAllDiaries` 最多取 1,000 条，月份和分组在页面内。 | [源码](../app/%5Blocale%5D/%28blog%29/diaries/page.tsx) |
| `/diaries/[slug]` | 日记详情 | 公开 Markdown 正文及翻译状态。没有文章评论区。 | `getDiaryBySlug` 与文章共用 Markdown 渲染器。当前日记没有草稿筛选，保存后按公开内容处理。 | [源码](../app/%5Blocale%5D/%28blog%29/diaries/%5Bslug%5D/page.tsx) |
| `/gallery` | 相册 | 单张、图库、预览、上下一张、随机和换一组。 | 页面自身控制交互，图片列表取自 `/api/gallery`，元数据在同目录 `layout.tsx`。 | [源码](../app/%5Blocale%5D/%28blog%29/gallery/page.tsx) |
| `/friends` | 友链 | 展示头像、昵称、简介并跳转到好友站点。 | 页面内 `friends` 数组维护名字、头像路径和网址。简介在各语言 `Friends`，头像在 `public/`。 | [源码](../app/%5Blocale%5D/%28blog%29/friends/page.tsx) |
| `/about` | 关于 | 个人介绍、博客说明、GitHub 和邮件联系入口。 | 正文在 `messages/*.json` 的 `About`，外链在页面内。页脚外链另行维护。 | [源码](../app/%5Blocale%5D/%28blog%29/about/page.tsx) |

## 后台与登录

登录页公开。除登录页外，下列页面均要求站主完成二次验证。实验阅读页使用单独布局，保留相同的访问要求。

| 网址 | 页面 | 功能 | 关联文件与注意事项 | 入口 |
| --- | --- | --- | --- | --- |
| `/admin/login` | 站主登录 | 邮箱密码登录，首次绑定身份验证器，后续验证动态码。已完成验证时进入后台。 | 同目录 `login-form.tsx` 和 `lib/supabase/admin-access.ts`。登录页位于 `(session)`，不经过后台登录守卫。 | [源码](../app/%5Blocale%5D/%28blog%29/%28session%29/admin/login/page.tsx) |
| `/admin` | 概览 | 已发布文章、草稿、评论与分类总数。 | 服务端直接查询 Supabase。后台共用 `admin/layout.tsx` 和 `components/admin/sidebar.tsx`。 | [源码](../app/%5Blocale%5D/%28blog%29/admin/page.tsx) |
| `/admin/posts` | 文章管理 | 查看文章状态、进入编辑、删除或新建。 | 列表直接读库，删除用 `components/admin/delete-post-button.tsx`。 | [源码](../app/%5Blocale%5D/%28blog%29/admin/posts/page.tsx) |
| `/admin/posts/new` | 新建文章 | 设置标题、slug、摘要、封面、分类与标签，编辑 Markdown，存草稿或发布。 | `components/admin/post-editor.tsx`，通过 `/api/admin-meta` 取分类和标签。 | [源码](../app/%5Blocale%5D/%28blog%29/admin/posts/new/page.tsx) |
| `/admin/posts/[id]` | 编辑文章 | 由数据库 ID 载入已有文章和关联标签，保存修改。 | 与新建共用 `post-editor.tsx`，接口为 `/api/posts/[id]`。 | [源码](../app/%5Blocale%5D/%28blog%29/admin/posts/%5Bid%5D/page.tsx) |
| `/admin/diaries` | 日记管理 | 浏览、添加、修改、删除日记。 | 列表直接读库，删除用 `components/admin/delete-diary-button.tsx`。 | [源码](../app/%5Blocale%5D/%28blog%29/admin/diaries/page.tsx) |
| `/admin/diaries/new` | 写日记 | 编辑标题、slug 和 Markdown 正文并保存。 | `components/admin/diary-editor.tsx`、`/api/diaries`。 | [源码](../app/%5Blocale%5D/%28blog%29/admin/diaries/new/page.tsx) |
| `/admin/diaries/[id]` | 编辑日记 | 按 ID 回填内容并更新。 | 与写日记共用编辑器，接口为 `/api/diaries/[id]`。 | [源码](../app/%5Blocale%5D/%28blog%29/admin/diaries/%5Bid%5D/page.tsx) |
| `/admin/categories` | 分类与标签 | 查看、新增或删除分类与标签。 | 页面通过浏览器端 Supabase 客户端操作 `categories`、`tags`，并非通过 `/api/admin-meta` 写入。 | [源码](../app/%5Blocale%5D/%28blog%29/admin/categories/page.tsx) |
| `/admin/gallery` | 相册管理 | 读取、上传、删除图片。 | 调用 `/api/gallery`。修改会写入 GitHub 仓库，详见下文。 | [源码](../app/%5Blocale%5D/%28blog%29/admin/gallery/page.tsx) |
| `/admin/comments` | 评论管理 | 查看评论、打开原文、删除评论。 | `/api/admin-comments` 供管理列表使用，删除走 `/api/comments`。 | [源码](../app/%5Blocale%5D/%28blog%29/admin/comments/page.tsx) |
| `/admin/translations` | 自动翻译 | 查看语言进度、待处理项、失败原因，手动同步和重试。 | `app/api/admin/translations/` 与 `lib/i18n/`。 | [源码](../app/%5Blocale%5D/%28blog%29/admin/translations/page.tsx) |
| `/admin/labs` | Cisco Lab | 展示三份实验资料和题库版本提示，仅供阅读。 | `lib/labs.ts`。 | [源码](../app/%5Blocale%5D/%28blog%29/admin/labs/page.tsx) |
| `/admin/labs/[slug]` | 实验阅读 | `encor` 题目解析、`guide` 通用解法、`enarsi` 题目解析。 | 独立 `(labs)` 布局，单独检查站主身份。同目录 `lab-viewer.tsx` 管理载入和进度。 | [源码](../app/%5Blocale%5D/%28labs%29/admin/labs/%5Bslug%5D/page.tsx) |
| `/admin/html` | HTML 预览 | 上传、预览、分享、撤销分享、手动删除，站主二次验证后可用。 | 同目录 `html-library.tsx`、`lib/html-preview.ts`。 | [源码](../app/%5Blocale%5D/%28blog%29/admin/html/page.tsx) |
| `/admin/burn` | 创建阅后即焚 | 站主创建仅可领取一次的纯文本链接，可选 1 小时、24 小时、7 天。 | `components/burn/burn-form.tsx`、`lib/burn/`。正文上限 16 KiB。 | [源码](../app/%5Blocale%5D/%28blog%29/admin/burn/page.tsx) |

## 独立页面

这些页面不套用博客页脚。环境、服务器和纪念页可直接通过路径打开。领取消息时需完整分享链接。

| 网址 | 页面 | 功能 | 关联文件与注意事项 | 入口 |
| --- | --- | --- | --- | --- |
| `/environment` | 家中环境 | 公开只读，默认场所 `home`。比较室内外温湿度、电量、最新时间和差值。 | 同目录 `environment-page-content.tsx` 负责首屏数据，`environment-dashboard.tsx` 负责交互，样式在 `environment.module.css`。 | [源码](../app/%5Blocale%5D/%28environment%29/environment/page.tsx) |
| `/environment/[location]` | 其他场所 | 公开只读，例如 `/environment/dormitory`。按设备能力显示温湿度、CO₂、PM2.5、空气质量与通风参考。 | 和家中环境共用仪表盘。`config/environment.ts` 维护配置，`lib/environment/v2/metrics.ts` 定义指标和场所标识格式。 | [源码](../app/%5Blocale%5D/%28environment%29/environment/%5Blocation%5D/page.tsx) |
| `/status` | 服务器状态 | 公开只读，汇总在线数、地区、流量、CPU、内存、磁盘与运行时长，可筛选节点。 | 同目录 `status-dashboard.tsx`、`status.module.css` 和 `lib/status/`。 | [源码](../app/%5Blocale%5D/%28status%29/status/page.tsx) |
| `/html` | 共享 HTML 预览 | 持完整链接可免登录反复查看单个文件。 | 同目录 `shared-html.tsx`、`components/html-frame.tsx`。 | [源码](../app/%5Blocale%5D/html/page.tsx) |
| `/burn` | 阅后即焚 | 直接访问可免登录创建，持完整链接者确认后领取。 | 同目录 `burn-reader.tsx`、`lib/burn/protocol.ts`、`crypto.ts`。与站主创建页共用表单。 | [源码](../app/%5Blocale%5D/%28burn%29/burn/page.tsx) |
| `/mom50ome` | 生日纪念页 | 独立贺卡、动画、烟花及分享图，不显示在主导航。 | 同目录 `content.ts`、`birthday-card.tsx`、`fireworks-canvas.tsx`、`page.module.css`、`opengraph-image.tsx`。 | [源码](../app/%5Blocale%5D/%28celebration%29/mom50ome/page.tsx) |

## 其他入口

| 地址或状态 | 作用 | 修改位置 |
| --- | --- | --- |
| `/mon50ome` | 旧拼写，永久跳转至 `/mom50ome` 并保留语言。 | [兼容路由](../app/%5Blocale%5D/%28celebration%29/mon50ome/route.ts) |
| `/tools/sketch-racer.html` | 独立静态页面 Sketch Racer，不依赖博客布局。 | [静态文件](../public/tools/sketch-racer.html) |
| `/sitemap.xml` | 包含七个静态前台入口和文章、日记详情，生成多语言备选网址。 | [sitemap.ts](../app/sitemap.ts) |
| `/robots.txt` | 声明爬虫规则与站点地图。当前列出 `/admin/`。 | [robots.ts](../app/robots.ts) |
| 页面不存在 | 博客路由组的 404 与返回首页。 | [not-found.tsx](../app/%5Blocale%5D/%28blog%29/not-found.tsx) |
| 数据加载中 | 博客、文章、后台、环境、服务器各有加载界面。 | [博客](../app/%5Blocale%5D/%28blog%29/loading.tsx)、[文章](../app/%5Blocale%5D/%28blog%29/posts/loading.tsx)、[后台](../app/%5Blocale%5D/%28blog%29/admin/loading.tsx)、[环境](../app/%5Blocale%5D/%28environment%29/environment/loading.tsx)、[服务器](../app/%5Blocale%5D/%28status%29/status/loading.tsx) |

## 接口索引

每个接口的实现都在对应的 `app/api/…/route.ts`。例如 `/api/posts/[id]` 由 `app/api/posts/[id]/route.ts` 处理。表格列出源码显式提供的方法。公开页面读取文章和日记时，服务端直接调用数据层。后台的同名接口只处理管理请求。

| 路径 | 方法 | 访问条件 | 功能 | 实现 |
| --- | --- | --- | --- | --- |
| `/api/search` | GET | 公开 | `q` 与 `locale`，搜索已发布文章的标题、摘要、正文及日记标题和正文，按语言合并译文。 | [源码](../app/api/search/route.ts) |
| `/api/comments` | GET · POST · DELETE | 公开读写，删除需凭据 | 按 `post_id` 获取评论，允许访客提交。站主或持原评论删除令牌者可删除。 | [源码](../app/api/comments/route.ts) |
| `/api/admin-comments` | GET | 站主 | 后台评论列表及对应文章信息。 | [源码](../app/api/admin-comments/route.ts) |
| `/api/admin-meta` | GET | 站主 | 文章编辑器所需的分类和标签选项。 | [源码](../app/api/admin-meta/route.ts) |
| `/api/posts` | POST | 站主 | 新建文章并写入标签关联。 | [源码](../app/api/posts/route.ts) |
| `/api/posts/[id]` | GET · PUT · DELETE | 站主 | 编辑回填、更新正文与标签或删除文章。 | [源码](../app/api/posts/%5Bid%5D/route.ts) |
| `/api/diaries` | POST | 站主 | 创建日记。 | [源码](../app/api/diaries/route.ts) |
| `/api/diaries/[id]` | GET · PUT · DELETE | 站主 | 载入、更新或删除日记。 | [源码](../app/api/diaries/%5Bid%5D/route.ts) |
| `/api/gallery` | GET · POST · DELETE | 公开读，站主写 | 读取图片目录、上传文件或按 `name` 删除。 | [源码](../app/api/gallery/route.ts) |
| `/api/admin/translations/status` | GET | 站主 | 查看运行记录、译文状态和待处理数量。 | [源码](../app/api/admin/translations/status/route.ts) |
| `/api/admin/translations/sync` | POST | 站主 | 发起手动增量同步。 | [源码](../app/api/admin/translations/sync/route.ts) |
| `/api/admin/translations/retry` | POST | 站主 | 重新处理失败项。 | [源码](../app/api/admin/translations/retry/route.ts) |
| `/api/admin/labs/[slug]` | GET | 站主 | 获取实验文档。 | [源码](../app/api/admin/labs/%5Bslug%5D/route.ts) |
| `/api/html/preview` | POST | 持有效分享凭据者 | 校验分享标记和签名，返回对应文件。 | [源码](../app/api/html/preview/route.ts) |
| `/api/admin/html` | GET · POST · PATCH · DELETE | 站主 | 读取预览文件、申请上传签名、开启或取消分享、删除指定文件。 | [源码](../app/api/admin/html/route.ts) |
| `/api/burn/create` | POST | 公开 | 接收密文和有效期。访客按 IP 每 10 分钟最多 5 条，后台创建仍校验站主与二次验证。 | [源码](../app/api/burn/create/route.ts) |
| `/api/burn/read` | POST | 持有效领取凭据者 | 调用 `claim_burn_message` 一次性领取密文。 | [源码](../app/api/burn/read/route.ts) |
| `/api/status` | GET | 公开 | 返回筛选后的 Komari 节点快照。 | [源码](../app/api/status/route.ts) |
| `/api/environment/v2/locations` | GET | 公开 | 列出可用场所及显示信息。 | [源码](../app/api/environment/v2/locations/route.ts) |
| `/api/environment/v2/locations/[slug]/latest` | GET | 公开 | 指定场所最新读数、比较值和可用参考数据。 | [源码](../app/api/environment/v2/locations/%5Bslug%5D/latest/route.ts) |
| `/api/environment/v2/locations/[slug]/history` | GET | 公开 | `range=24h` 或 `range=7d`，读取指定场所各指标序列。 | [源码](../app/api/environment/v2/locations/%5Bslug%5D/history/route.ts) |
| `/api/environment/v2/ingest` | POST | 采集端凭据 | V2 数据接收、校验、入库。 | [源码](../app/api/environment/v2/ingest/route.ts) |
| `/api/environment/latest` | GET | 公开 | 旧版最新读数接口，查询参数 `location`。 | [源码](../app/api/environment/latest/route.ts) |
| `/api/environment/history` | GET | 公开 | 旧版历史接口，查询参数 `location`、`range`。 | [源码](../app/api/environment/history/route.ts) |
| `/api/environment/ingest` | POST | 采集端凭据 | 旧版采集入口，使用 `ENVIRONMENT_INGEST_TOKEN`。 | [源码](../app/api/environment/ingest/route.ts) |
| `/api/cron/translations` | GET · POST | 定时任务凭据 | 自动运行翻译，同步后按需刷新缓存。 | [源码](../app/api/cron/translations/route.ts) |
| `/api/cron/burn-cleanup` | GET | 定时任务凭据 | 调用 `purge_expired_burn_messages` 清理过期密文。 | [源码](../app/api/cron/burn-cleanup/route.ts) |

## 数据与配置

### 内容与媒体

| 需要排查的变化 | 数据路径与常见检查点 |
| --- | --- |
| 新发文章没有出现 | 在后台确认 `published` 状态和 slug。检查 [文章数据层](../lib/posts.ts)、分类筛选、首页数量上限以及语言回退。 |
| 日记顺序或数量异常 | [日记数据层](../lib/diaries.ts) 按 `created_at` 倒序查询。列表与站点地图共用 `getAllDiaries`。 |
| 刚保存却暂时看到旧内容 | 公开文章、日记和分类查询缓存 60 秒。写入接口使用 `revalidateTag(..., "max")` 请求更新。核对 `posts`、`diaries`、`categories` 标签及当前语言。 |
| 分类或标签不一致 | 文章通过 `category_id` 关联分类，`post_tags` 关联文章和标签。检查 `categories`、`tags`、翻译与 [后台编辑器](../components/admin/post-editor.tsx)。 |
| 编辑器里上传的图片 | [image-upload.tsx](../components/admin/image-upload.tsx) 使用 Supabase Storage 的 `blog-images`。压缩逻辑见 [compress.ts](../lib/compress.ts)。 |
| 相册上传或删除 | [相册 API](../app/api/gallery/route.ts) 用 `GITHUB_TOKEN` 操作 `shawn1300/shawn1300.github.io` 的 `main` 分支 `public/gallery/`。这会改变仓库内容。列表缓存 60 秒，图片网址为 `/gallery/文件名`。 |
| 图片有地址但相册没显示 | 检查 GitHub 分支和目录、允许的扩展名、列表缓存及静态文件是否已部署。文章配图不会自动进入相册。 |

### 站主身份与私有功能

- **后台访问**。登录页根据 [会话检查](../lib/supabase/authenticated-admin.ts) 和 [身份判断](../lib/supabase/admin-access.ts) 决定显示密码、首次绑定或动态码验证。变量 `BURN_OWNER_USER_ID` 也用于整个后台的站主判断。通过条件包含站主账号、已验证 TOTP 因子和 `aal2` 会话。
- **实验资料**。题库在 Supabase 私有桶 `admin-labs`，以 `encor.bin`、`guide.bin`、`enarsi.bin` 存放。进度按实验 slug 和文件摘要保存在当前浏览器，换版本后旧进度不会直接套用。相关逻辑见 [实验配置](../lib/labs.ts) 和 [实验文档处理](../lib/lab-document.ts)。
- **HTML 预览**。单个 UTF-8 HTML 文件上限 32 MiB，单独保存在私有桶的 `html-preview/` 下。同名文件分开保存，手动删除。默认私有。开启分享会在 `html-shares/` 下创建分享标记，完整链接形如 `/html#凭据`。删除文件或取消分享后旧链接失效，重新分享会生成新链接。已经打开的内容或另存的副本无法收回。预览使用沙箱，图片与样式需内嵌。复制链接前可勾选自动启用 JavaScript。普通链接与自动启用脚本的链接使用不同签名，取消分享时一起失效。访客可手动切换脚本。
- **阅后即焚**。创建页在浏览器加密，服务器接收密文。领取链接的片段包含必要凭据，分享时需要完整链接。打开页面和点击领取是两步，领取成功后链接失效。调整有效期或大小时同时检查 [协议](../lib/burn/protocol.ts)、[数据库迁移](../supabase/migrations/20261127155328_burn_messages.sql) 与界面文案。
- **服务端与浏览器**。[client.ts](../lib/supabase/client.ts) 用于浏览器，[server.ts](../lib/supabase/server.ts) 提供服务端请求客户端和管理客户端，[static.ts](../lib/supabase/static.ts) 用于可缓存的公开查询。后台页面检查和写接口检查都要保留。隐藏导航和 `noindex` 不会限制直接访问。

### 三种时间与两个仪表盘

| 时间 | 由什么决定 | 改哪里 |
| --- | --- | --- |
| 自动主题 | 访客浏览器时区、代表地点与当天日出日落 | [solar-theme.ts](../lib/solar-theme.ts)。更新时区数据用 [生成工具](../tools/generate-zone-points.mjs) 和解压后的 IANA tzdb。 |
| 环境趋势 | 所选场所的时区，缺省值为 `Australia/Perth` | [场所配置](../config/environment.ts)、[环境仪表盘](../app/%5Blocale%5D/%28environment%29/environment/environment-dashboard.tsx) |
| 服务器时钟 | 状态页的 `DISPLAY_TIME_ZONE`，目前为 `Australia/Perth` | [服务器仪表盘](../app/%5Blocale%5D/%28status%29/status/status-dashboard.tsx) |

**增加场所或设备**。先看 [环境配置指南](environment-configuration-guide.md)，核对 `config/environment.ts` 与 [校验工具](../tools/environment-config.ts)。运行 `npm run environment:validate` 验证配置，按指南生成、审阅并应用迁移。采集程序在 [collector/environment_collector/](../collector/environment_collector/)，宿舍设备固件在 [firmware/dormitory-air-station/](../firmware/dormitory-air-station/)。V2 读写见 [lib/environment/v2/](../lib/environment/v2/)，参考指标见 [air-quality/](../lib/environment/air-quality/)。首屏读取场所、当前值和 24 小时历史，最新值每 60 秒刷新。24 小时查看十分钟读数，7 天查看小时均值。旧版读取接口只接受 `home`。另见 [现场运维](environment-operations.md)。

**增加服务器**。先看 [服务器状态配置](status-monitoring.md)。核对 `KOMARI_BASE_URL`、`KOMARI_API_KEY` 和 `KOMARI_NODES`，检查 [配置解析](../lib/status/config.ts) 与 [Komari 数据转换](../lib/status/komari.ts)。状态页每 15 秒刷新，旗帜在 [status-flags/](../public/status-flags/)，操作系统图标在 [status-os/](../public/status-os/)。节点识别有误时检查 `OS_ASSET_MATCHERS`。

### 翻译与定时任务

界面文字维护在三份语言文件中。文章、日记、分类和标签由 [翻译模块](../lib/i18n/) 管理。正文按 Markdown 块判定变化，译文缺失或过期时回退到中文。评论正文保留原语言。检查 `translation_runs` 及四张 `*_translations` 表，再从后台翻译页查看待处理项并重试。

| 任务 | UTC 每日 | 珀斯时间 | 涉及文件 |
| --- | --- | --- | --- |
| 增量翻译 | 18:00 | 次日 02:00 | [调度](../vercel.json)、[翻译入口](../app/api/cron/translations/route.ts)、[同步逻辑](../lib/i18n/sync.ts) |
| 清理过期消息 | 19:00 | 次日 03:00 | [调度](../vercel.json)、[清理入口](../app/api/cron/burn-cleanup/route.ts) |

两项任务都依赖 `CRON_SECRET`。环境变量名称以 [配置样例](../.env.example) 为起点，实际值保留在本地和部署平台的环境变量中。数据库变更在 [supabase/migrations/](../supabase/migrations/) 查阅。

## 新增页面

下面是扩展建议。现有公开网址保持不变。

| 需求 | 建议落点 | 理由 |
| --- | --- | --- |
| 新增普通栏目，例如读书 | `app/[locale]/(blog)/books/page.tsx` → `/books` | 复用导航、页脚、主题和音乐。按需在页头加栏目、三语文案和站点地图条目。 |
| 给现有栏目增加详情 | 栏目目录下建 `[slug]/page.tsx` | 与文章和日记地址保持一致，已有详情模板可直接参照。 |
| 新增只给站主使用的工具 | `app/[locale]/(blog)/admin/工具名/page.tsx` | 复用后台布局和侧栏。新增写接口时在服务端检查站主会话。 |
| 新增独立仪表盘 | `app/[locale]/(分组名)/栏目名/` | 将页面、布局、加载状态、组件和 CSS 放在一起，避免仪表盘占用阅读导航。 |
| 新增数据能力 | 路由放 `app/api/业务名/route.ts`，领域逻辑放 `lib/业务名/` | 保持请求解析、数据处理和显示相互独立。通用组件再提到 `components/`。 |

## 发布前核对

1. 确认修改的是 Next.js 项目，还是另存的 `Shawn-sky-v3` 设计包。设计包的 `footer.html`、`source.tpl`、`refine.css` 由 `node build.cjs` 生成离线 `Shawn.html`。正式站使用 React 组件，二者不会自动同步。
2. 修改路由时检查页头、后台侧栏、站内链接、语言切换、404、加载状态、站点地图与本文件。留意旧网址是否需要跳转。
3. 修改页脚时，分别用长列表和短页面检查位置。验证浅色、深色、手机、桌面、三个语言版本，以及两个外链的目标。独立仪表盘不应意外出现第二套导航或页脚。
4. 修改权限或数据时，分别验证未登录、待二次验证和已验证站主的访问结果。写入、删除、上传、领取一次性消息等操作使用专门的测试内容。
5. 运行 `npm test`、`npm run lint` 和 `npm run build`。本地开发使用 `npm run dev`。检查部署环境所需变量，尤其注意 Preview 和 Production 的 Supabase 配置。
