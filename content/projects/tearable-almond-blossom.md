---
type: project
slug: tearable-almond-blossom
category: objects
keywords: [梵高, 布料, 窗帘, 撕开, 手势, 花朵, Van Gogh, cloth, curtain, fabric]
title: Tearable Almond Blossom
title_zh: 杏花布帘
oneLiner: Pull a sheet of backlit linen until it tears, and Van Gogh's almond blossoms open behind it
oneLiner_zh: 把整页逆光的亚麻帘往下拉，拉到撕开，梵高的杏花在后面一朵朵开
featured: false
exhibit: true
coverImage: assets/project-covers/projects/tearable-almond-blossom-cover.webp
coverAlt: Cream linen torn open in a deep V, revealing almond branches with white blossoms against turquoise
coverAlt_zh: 米白色的亚麻被撕成一个深深的 V 口，露出青绿底上开着白花的杏枝
coverWidth: 1160
coverHeight: 725
role: Design & Development
role_zh: 设计与开发
time: "2026.11"
date: 2026-11-05
outcome: A Verlet cloth whose mesh really tears · an almond tree generated in code, with no image assets · each blossom opens as the edge passes it · open source (MIT)
outcome_zh: Verlet 布料，网格真的会撕开 · 杏树全部由代码生成，没有一张图片素材 · 布边经过哪里，哪里的花就开 · MIT 开源
medium: Three.js, a sheet of linen, Almond Blossom (1890)
medium_zh: Three.js、一整页亚麻、《杏花》（1890）
tags: [Creative Coding, Three.js, Interaction Design, WebGL, Physics]
tags_zh: [创意编程, Three.js, 交互设计, WebGL, 物理模拟]
storyPage: true
linkCaseStudy: case-studies/tearable-almond-blossom/index.html
linkDemo: https://tearable-almond-blossom.vercel.app
linkRepo: https://github.com/carpediemzzsssww-cpu/tearable_Almond_Blossom
demoLabel: Pull the linen
demoLabel_zh: 拉开布帘
---
## English

The whole page is a sheet of linen with light behind it, and through the weave you can make out the shadow of an almond tree. Pull it gently and the hem gathers into a V. Turquoise sky shows through, and the shadows turn into blossoms that open as the edge passes them. Keep pulling and the linen tears; tug sideways and the flap comes away. The colours come from Van Gogh's Almond Blossom, painted in 1890.

The first version was a linen pouch pinned to a wall, with flowers spilling out of it. It worked, but I wanted the reveal to take the whole page. So the cloth became the page itself: the further you pull, the more blossom you see.

The curtain is a Verlet cloth hanging from sliding clips. The tearing is real: vertices along the cut split in two, the constraints across it are dropped, and the torn edge grows loose fibres. Every frame the tree is drawn into a small render target that the linen samples, so the branches show through as soft shadows. Limbs, twigs, buds and five-petal blossoms are all generated in code. There is not a single image in it.

## 中文

整页是一块逆光的亚麻布，布纹里透出一棵杏树的影子。轻轻往下拉，布边陷成一个 V 口，露出青绿色的天；布边经过哪里，那里的影子就变成一朵朵旋开的杏花。再用力，亚麻就撕开了，往旁边一扯，整片被扯下来。配色来自梵高 1890 年画的《杏花》。

第一版是钉在墙上的亚麻布袋，花从袋口溢出来。能用，但我想让「揭开」占满整个页面，于是布成了页面本身：拉得越多，花越多。

布帘是挂在滑轨夹子上的 Verlet 布料。撕裂是真的：裂口上的顶点一分为二，跨过裂口的约束断开，撕开的边上会长出松散的纤维。每一帧，杏树先画进一张小渲染贴图，再让亚麻去采样它，枝条就成了透过来的柔和影子。主枝、小枝、花苞和五瓣花全部由代码生成，整个作品里没有一张图片。
