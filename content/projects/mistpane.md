---
type: project
slug: mistpane
category: objects
keywords: [雾气, 玻璃, 窗户, 雨滴, 水汽, 物理, window, condensation, glass, water]
title: Mistpane
title_zh: 哈气｜Mistpane
oneLiner: A winter window to breathe on and write through, where the fog gathers into drops that slide down
oneLiner_zh: 一扇可以哈气、擦雾、写字的窗。雾厚的地方会聚成水珠，一顿一顿地滑下来
featured: false
exhibit: true
coverImage: assets/project-covers/projects/mistpane-cover.webp
coverAlt: A heart wiped into a fogged window, with a golden sunset sky showing through the stroke and tiny droplets on the glass
coverAlt_zh: 起雾的玻璃上擦出一颗心，笔画里透出金色的晚霞，玻璃上挂着细小的水珠
coverWidth: 1160
coverHeight: 725
role: Design & Development
role_zh: 设计与开发
time: "2026.11"
date: 2026-11-06
outcome: Fog simulated cell by cell, shaded in WebGL · drops that form on their own and slide in stick-slip steps · 8 travel photos or your own · aircraft, train or frameless window · open source (MIT)
outcome_zh: 水汽逐格模拟，WebGL 着色 · 水珠自己成核，一顿一顿地滑下 · 8 张旅行照片，也能换成自己的 · 飞机舷窗、火车窗、无框玻璃 · MIT 开源
medium: WebGL, a breath, eight travel photos
medium_zh: WebGL、一口哈气、八张旅行照片
tags: [Creative Coding, WebGL, Interaction Design, Emotional Design, Physics]
tags_zh: [创意编程, WebGL, 交互设计, 情感化设计, 物理模拟]
storyPage: true
linkCaseStudy: case-studies/mistpane/index.html
linkDemo: https://mistpane.vercel.app
linkRepo: https://github.com/carpediemzzsssww-cpu/mistpane
demoLabel: Breathe on the glass
demoLabel_zh: 对着窗哈气
---
## English

Everyone has written on a fogged-up window. Here the glass starts clear too, and the condensation creeps over it patch by patch. Hold the glass and fog gathers under your finger; let go, start a new stroke, and you wipe a line through it.

What I cared about most was the water. Where the fog lies thick, it gathers into drops after a while. Once a drop is heavy enough it slides down in small stops and starts, leaving a clear trail behind. Writing pushes water to the lower edge of each stroke, so horizontal lines are the ones that grow beads. When the fog fades, the drops that never slid away hang on the glass a little longer. The fog is simulated on the CPU, a few pixels per cell, and handed to a WebGL shader every frame, with a Canvas 2D fallback.

Outside are eight travel photos, from a sea of clouds in sunlight to warm lamps on snow, or your own photo, which stays in your browser. The default is a white aircraft window with a blind you can drag; there is also a train window and a frameless pane. Switch between clear, rain and snow, choose how fast the fog fades, and save the window, the writing and the drops as a PNG. My first prototype listened for your breath through the microphone. The final version doesn't ask for it.

## 中文

谁都在起雾的窗上写过字。这里的玻璃一开始也是干净的，水汽一片片凝上来。长按玻璃，手指下面开始起雾；松开，再划一笔，就擦出一道。

我最在意的是水。雾厚的地方过一会儿聚成水珠，长到够重，就一顿一顿地滑下来，留下一道清亮的水痕。写字时水会被推到笔画的下沿，所以横着写更容易挂珠。雾散了，没滑走的小水珠还会挂一阵。水汽在 CPU 上逐格模拟，每帧交给 WebGL 着色，不支持时退回 Canvas 2D。

窗外是 8 张旅行照片，从阳光云海到雪地暖灯，也可以换成你自己的，照片只留在你的浏览器里。默认是白色飞机舷窗，遮光板可以拖；还有火车窗和无框玻璃。天气能换晴、雨、雪，雾散的快慢也能调，最后把窗景、字和水珠存成一张 PNG。第一版原型用麦克风听你哈气，最后这版不要麦克风权限。
