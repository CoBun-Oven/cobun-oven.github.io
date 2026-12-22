# CoBun Oven

[官网](https://cobun-oven.github.io/) · [部署记录](https://github.com/CoBun-Oven/cobun-oven.github.io/actions/workflows/pages.yml)

推送到 main 后，GitHub Actions 自动构建、检查并发布 dist 目录。也可以在 Actions 手动运行 Publish CoBun Oven。

## 本地开发

在项目根目录执行 `node build.mjs`，再执行 `python3 -m http.server 8000 --directory dist --bind 127.0.0.1`，访问 http://127.0.0.1:8000/ 。

用 Node.js 执行 `node build.mjs` 生成静态页面。执行 `node build.mjs --check` 校验本地链接、资源和生成结果。执行 `node check-growth.mjs` 在临时目录检查分页和下架行为。

## 内容维护

在 `catalog.mjs` 修改内容。中英文文本使用 `[英文, 中文]`。新条目使用唯一的英文短路径 slug、标题 title 和简介 description。可选字段包括段落列表 body、发布日期 date（YYYY-MM-DD）、外部网址 link、链接文字 linkLabel。没有专属演示的产品会使用通用详情页。定制演示放在 views 下并设置 view。产品按清单顺序每六项一页。

研究方向使用 topics。论文与报告放入 publications，用 topic 指向所属研究方向的 slug。模型发布写入 models。动态写入 updates，第一条内容发布后主导航自动出现动态入口。三类记录按日期倒序排列，每页十二条。

首页展示一个精选研究问题和产品清单的前两项。产品菜单与页脚也只列出这两项，完整清单在产品目录中。将 featured 标记移到需要展示的方向即可更换。生成的 HTML 与 generated-pages.json 由构建脚本管理，编辑模板与内容后重新构建。构建不会自动将页面对外公开。

## 研究页绘景

湖景使用 lakeside.jpg。窗景使用 window-rest.webp，研究目录和文章首帧共用同一张底图。书、钢笔和书签保持静止。书页小画使用 afternoon-row.jpg。动画与手势逻辑在 dist/study/lanterns.js，目录定位在 dist/study/reader.js。
