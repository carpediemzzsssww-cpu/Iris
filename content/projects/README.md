# Projects 作品目录

每件作品对应一个 Markdown 文件。网站从文件头读取卡片信息，用正文生成中英文介绍页。文件名、`slug` 和介绍页目录名要一致。文件名以下划线开头的模板会跳过。

## 新增作品

1. 复制 [_template-project.md](_template-project.md)，把文件名改为作品的英文短名。可参考 [一点雨](a-little-rain.md)。
2. 填写标题、短句、时间、角色、材料、体验要点和两段语言版本的正文。封面优先选作品本身的画面，放在 `assets/project-covers/projects/`，建议 1160 × 725 的 WebP，控制在 500 KB 内。
3. 选一个主分类，再填标签和补充检索词。同一作品有网页版、移动版或归档副本时，尽量合并在同一条里。
4. 在仓库根目录构建并预览。中文标题增加新字时，用装有原字体、fonttools 和 brotli 的环境更新字体子集。

```sh
node scripts/build-showcase.js
python3 scripts/subset-fonts.py
python3 -m http.server --bind localhost
```

在本地服务器打开 `/projects.html`，检查封面、两种语言、筛选和体验入口。构建会更新卡片 JSON 与介绍页，直接改生成文件会在下次构建时丢失。

## 分类和检索

| category | 主分类 | 按访客在作品中做的事选择 |
| --- | --- | --- |
| worlds | 小世界 | 进入一个地方，漫游或搭建场景 |
| games | 游戏与故事 | 跑完一局、调查线索、跟随故事 |
| objects | 互动器物 | 拿起一件物品，试它的动作和声音 |
| studio | 创作工具 | 做一件自己的作品，保存或带走 |
| tools | AI 与效率 | 用工具和自动化完成任务 |
| research | 设计与研究 | 查看研究、设计探索或演示方法 |

- `category` 决定主分类，每件作品只计一次。分类顺序和双语名称来自 [projects-ui.json](../projects-ui.json) 中的 `category.*`。
- `tags` 用已有英文标签，如 `[3D Interaction, Three.js, Sound Design]`。目录和详情页共用翻译表中的 `tag.*`，新增标签时在表里补上中英文即可。旧稿里的 `tags_zh` 可以省略。
- `keywords` 存中英文别名、地点、物件和主题，如 `[雪夜, 旋转木马, 发条, carousel, winter]`。这些词只参与搜索，也会随站点内容公开。
- 搜索覆盖两种语言的标题、简介、材料、体验要点、角色、日期、分类、标签和补充词。空格分隔的词和多个标签会取交集。分类旁的数字表示满足当前搜索和标签的作品数。
- 筛选网址可以收藏或分享，如 [小世界里的巴黎](../../projects.html?category=worlds&q=Paris)。清空筛选会保留排序。

## 卡片和介绍页

| 字段 | 说明 |
| --- | --- |
| type、slug | 必填。类型固定为 `project`，短名唯一 |
| title、oneLiner | 必填。项目名和卡片短句。英文短句尽量在 90 个字符内 |
| category、tags、keywords | 必填。主分类、筛选标签和补充检索词 |
| time、date | `time` 必填，年月加引号，如 `"2026.10"`。可选的 `date` 使用 YYYY-MM-DD，供同月排序 |
| role、outcome | 必填。自己的工作和可核实的成果或体验细节 |
| medium | 标题下的材料说明。留空时取前三个标签 |
| coverImage、coverAlt、coverWidth、coverHeight | 图片路径、替代文字和实际宽高。无图时用文字卡 |
| exhibit | 有封面且为 `true` 的作品进入首页展线，其他作品仍在 Projects 中 |
| featured | 影响力和技术排序优先显示的项目。最新排序仍按时间排列 |
| storyPage、linkCaseStudy | 启用双语故事页时设为 `true` 和 `case-studies/<slug>/index.html`，并保留正文的 `## English` 与 `## 中文` |
| linkDemo、demoLabel | 体验地址和按钮文案。未上线、需要权限或限私下分享时省略 |
| linkRepo、linkFigma | 可公开查看的源码或设计稿。故事页提供体验与源码按钮 |

标题、短句、角色、体验要点、材料、图片说明和按钮文案用 `_zh` 后缀填写中文版。正文支持分段和 `**加粗**`。

## 批量整理

构建之后运行 `node scripts/copy-deck.js projects`，在根目录生成按分类排列的本地项目清单。点项目名可编辑源文件。只改清单里的中英文短句时，用 `node scripts/copy-deck.js apply 项目清单.md` 写回，再重新构建。再次导出会替换上次的清单，先保存尚未回写的改动。全站的文案清单仍用原来的 `export` 命令单独管理。

发布前一并检查源文件、生成页、图片、字体和筛选脚本的变更。`publish-content.sh` 会直接推送，且暂存范围只覆盖部分内容文件。
