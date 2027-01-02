# CoBun Oven

[官网](https://cobun.tech/) · [部署记录](https://github.com/CoBun-Oven/cobun-oven.github.io/actions/workflows/pages.yml)

推送到 main 后，GitHub Actions 自动构建、检查并发布 dist 目录。也可以在 Actions 手动运行 Publish CoBun Oven。

## 本地开发

在项目根目录执行 `node build.mjs`，再执行 `python3 -m http.server 8000 --directory dist --bind 127.0.0.1`，访问 http://127.0.0.1:8000/ 。

用 Node.js 执行 `node build.mjs` 生成静态页面。执行 `node build.mjs --check` 校验本地链接、资源和生成结果。执行 `node check-growth.mjs` 在临时目录检查分页和下架行为。

## 内容维护

中英文文案统一使用 `[英文, 中文]`。条目需要唯一短路径 slug、标题 title 和简介 description。通用详情支持段落数组 body、发布日期 date、外部网址 link 和链接文字 linkLabel。

- 在 `content/products.mjs` 管理产品、介绍和下载地址。菜单按目录顺序列出有 featured 标记的产品，首页展示 featured 数字最小的前三项。页脚按目录顺序选前三个带标记的产品，目录里还有其他产品时，栏目标题自动改为「全部产品」。页脚分组与链接在 `build.mjs` 的 `footerGroups` 中统一维护。产品目录按录入顺序每页六项。普通产品自动生成详情页。专属演示放在 views 下，通过 view 指定，模板中的 `{{news}}` 会关联本产品的更新。
- 在 `catalog.mjs` 管理研究方向 topics、论文 publications 和模型 models。论文的 topic 指向研究方向的 slug。研究室木构模型通往空间智能文章，首页展示研究方向三联展厅（`views/research-hall.html`）。若没有已发布的模型，/models/ 保留互动几何展示，导航显示为三维探索。
- 在 `content/updates.mjs` 的 posts 数组添加研究动态、实验室消息或产品更新。category 可选 research、lab、product。产品更新必须填写 product，研究文章可填 topic。关联值均为对应条目的 slug。可选 art 填写 dist/media 中的小写图片文件名，建议使用 720 × 440 的比例。draft 为 true 的条目不生成页面。请勿把未公开资料写入公开仓库。

```js
// 本地草稿示例
{
  slug:'example', date:'2026-12-01', category:'research', topic:'spatial-intelligence',
  title:['Draft title','草稿标题'], description:['Summary','摘要'],
  body:[['First paragraph','首段']], draft:true
}
```

动态按发布时间倒序排列，同一天发布的正式版按 UTC 时间排序。首页「最近出炉」优先展示带正整数 spotlight 的条目，按数字从小到大取前两条，同序时以时间倒序排列。没有精选时才展示最近两条。CoBun 的消息改写演示使用 demo 字段，取值为 revision，在详情内替代静态插图，动态目录每页十二条。有多个类别时自动显示分类入口。发布后保留原 slug，方便外部引用。页面生成逻辑在 components 下，生成结果与 generated-pages.json 由构建脚本维护。

## 正式版同步和订阅

本地常规构建直接读取 `content/releases.json`。更新快照时在已登录 GitHub CLI 的环境执行 `node scripts/sync-releases.mjs`，然后执行 `node build.mjs`。脚本只读取公开 CoBun 仓库中匹配 cobun-v主版本.次版本.修订号 的正式版。产品页跟随 GitHub 标记的最新正式版，历史详情链接固定到各自版本。写入前会检查仓库可见性、分页数据和最新版本，拉取失败保留旧快照。

给 `content/updates.mjs` 的 notes 增加与 GitHub 标签同名的条目即可补充双语标题、摘要、正文和插画。未添加文案时页面提供版本信息和官方说明链接。撤下的版本在下一次成功同步后移除。发布流程在 main 推送、手动运行以及每小时第 17 分钟尝试同步。定时任务对比已发布的 JSON，无变化时跳过部署。构建只更新运行环境中的快照，不向仓库写入提交。同步失败时终止部署，保留现网内容。

- `/updates/rss.xml` 和 `/updates/rss.zh.xml` 分别为英文、中文 RSS。
- `/updates/feed.json` 提供 schema 1 双语内容。客户端按 id 去重，按 published 排序，读取 title、summary 和 body 的 en 或 zh-CN。url 指向官网永久链接，source 指向外部来源。此接口仅供展示，不驱动安装或更新验证。
- `node --test scripts/journal.test.mjs` 覆盖同步异常、草稿过滤、订阅输出和内容校验。浏览器检查也覆盖首页、动态、版本说明与产品之间的往返。

## 产品页交互

三个详情页单独加载 `dist/product-motion.js`，滚动只改变绘制进度，不接管页面滚轮，也不会自动切换用户正在编辑的项目。CoBun 的草稿由 `dist/lab.js` 在当前文档内管理，支持横向滑动、点选与键盘切换。Elma 的标志保存在 `dist/media/elma.svg`，构建无需读取其他项目

### 滑动手感

- `dist/vendor/sprung-0.1.2.js` 来自 [Sprung](https://github.com/heyadam/sprung) 的 npm 发布包 `sprungdesign@0.1.2`，只取 `dist/controller--RafRuKR.js` 内的 `src/solver.ts` 部分，保留原 MIT 许可并导出 `createSpring`。构建时无需联网
- `dist/product-motion.js` 中的 `spring(frequency)` 使用临界阻尼，参数越大越快收住。拖拽直接跟手，松开后才交给弹簧。切换系统的减少动态效果选项时立即停在所选状态
- `swipe` 只把确认的横滑交给现有按钮。页面保持原生纵向滚动，表单、代码和常规按钮照常使用。核对手机竖滑、一次拖动中反向、快速切换及键盘方向键，确保草稿和模拟请求状态不被预览改写

## 交互示例

- 产品目录与 Elma 详情共用 `views/conversation.html`。Elma 和 Hearth 的演示只通过 `?verse=12` 这样的两位编号传递选项，第一位是模拟模型（0 或 1），第二位是主题（0 到 2），无效值回到 00。明信片在浏览器内生成，不上传内容
- Hearth 费用明细和回复旁的用量共用 `dist/lab.js` 里的示例费率与计数，不接入真实账单。更换主题或模型会重新显示预估

- 首页研究展厅位于 `/#waves`，三个方向与 `/research/`、各研究文章共用三幅主视觉作品（`research-spatial.jpg`、`research-architecture.jpg`、`research-agents.jpg`）。
- `/products/cobun/?demo=drafts#try` 直接展示两个项目的草稿。普通入口仍展示五步任务。演示文本只保存在当前文档内存中
- `views/revision.html` 和 `dist/journal.js` 提供可改写按钮文字的本地模拟，只更新文字预览，不执行输入的代码

## 研究页绘景

研究方向按 `catalog.mjs` 的 `topics` 顺序阅读，`homeQuestion` 和 `menuOrder` 单独保留首页提问和菜单顺序。每个方向可附一则双语 `note`，目录由 `components/research.mjs` 生成，链接到对应文章的 `#note`，论文仍单独收录在 `publications`

湖景使用 `lakeside.jpg`，动画与手势逻辑在 `dist/study/lanterns.js`，目录定位在 `dist/study/reader.js`。湖畔研究室书页左页的手绘留念层为 `dist/media/study-memory.png`（源图保留于 `dist/media/afternoon-row.jpg`）。目录与文章之间优先沿原浏览记录返回，直接打开文章时返回链接指向对应的研究方向，系统开启减少动态效果时跳过镜头动画。

## 湖畔研究室

首页的画框、物件入口及木构模型见 `views/atelier.html`，交互与样式见 `dist/atelier.js`、`dist/atelier.css` 和 `dist/star.js`。滚动至 `#atelier` 查看房间，`#lab` 直接进入产品。物件可直接点击或轻触，桌面悬停时，电脑、钢笔与木构模型会出现一次短暂的反光，不显示文字标签。暂停动画或开启减少动态效果后，反光也会停用。键盘导航保留焦点框，读屏名称随语言切换。

首页用 `?sky=0#atelier` 至 `?sky=3#atelier` 依次预览余晖、极光、流星雨、蓝眼泪。每个主题有横版、方版和竖版，浏览器只加载当前匹配的一幅。画中海面由 `dist/sea.js` 渲染。更换底图时保持炉内木柴上方留空，核对 `dist/atelier.js` 中的画框、窗洞、炉膛和物件位置。各矩形使用原画坐标，火焰区域的后四个值是木柴左端、最高点、右端相对高度与交点横坐标。`dist/fire.js` 根据这条线逐帧绘制火焰。系统减少动态效果时默认静止，用户可以手动恢复播放。

海面、书房和产品区共用原生滚动位置。点击「浏览产品」约用 680 毫秒抵达产品区，滚轮、触摸或键盘操作可随时打断。手机上的桌面截图优先展示对话栏，展开后可滑动查看全部内容。Hearth 演示的用量与费用均由本地样例计算，不调用模型服务。

从动态列表进入详情时，当前历史记录保存阅读位置。详情页的「返回列表」回到该记录。直接访问的文章保留「全部动态」入口。导航逻辑在 dist/journal.js 中。

本地启动预览服务后，在安装了 Playwright 和 WebKit 的环境执行 `node --test --test-concurrency=1 check-atelier.mjs check-reading.mjs check-portal.mjs`。默认预览地址为 http://127.0.0.1:8000/ ，可通过 PREVIEW_URL 指定地址，PLAYWRIGHT_MODULE 可指定本机模块入口。这些测试覆盖房间、语言切换、木构模型、书页转场、手动中断、返回位置、产品演示、模型旋转和中英文页面布局。发布前，GitHub Actions 在远程 Mac 上用原生 Safari 打开即将部署的 Pages 产物，检查首页、关于页和动态页的标题布局及语言切换。
