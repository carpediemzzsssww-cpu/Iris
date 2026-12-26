---
type: project
slug: fanjian-flashcards
category: tools
keywords: [繁简, 汉字, 记忆, 复习, 闪卡, Chinese, spaced repetition]
title: Traditional → Simplified Flashcards
title_zh: 繁→简字卡
oneLiner: Offline spaced-repetition flashcards for 450 traditional–simplified character pairs
oneLiner_zh: 繁体→简体记忆卡：一个 HTML 文件，离线可用，用间隔重复刷 450 组字
featured: false
coverImage: assets/project-covers/projects/fanjian-flashcards-cover.webp
coverAlt: Two phone screens, the traditional character 礙 on the front of a card and its simplified form 碍 on the back
coverAlt_zh: 两张手机截图：卡片正面的繁体「礙」和翻面后的简体「碍」
coverWidth: 1600
coverHeight: 1000
role: Design & Development
role_zh: 设计与开发
time: "2026.06"
date: 2026-06-14
outcome: 450 traditional–simplified pairs · review gaps of 1, 3, 7, 16 and 35 days · 20 new cards a day · offline, with progress kept on the phone
outcome_zh: 450 组繁简字 · 复习间隔 1、3、7、16、35 天 · 每天 20 个新字 · 离线可用，进度只存本机
tags: [Product Design, Prototyping, Local-first]
tags_zh: [产品设计, 原型设计, 本地优先]
storyPage: true
linkCaseStudy: case-studies/fanjian-flashcards/index.html
linkDemo: https://fanjian-zika.vercel.app
demoLabel: Flip the cards
demoLabel_zh: 开始翻卡
---
## English

I made this deck alongside Shigu: 450 traditional characters to turn back into their simplified forms. Tap a card to flip it, swipe to move on, and mark each one as remembered or not. It also runs the other way, from simplified to traditional.

The schedule stays simple on purpose. A card I forget comes back the same day. A card I remember waits 1, 3, 7, 16 and then 35 days. Each day brings the reviews that are due plus 20 new cards, a number I can change, and a small ring fills up as I go. When one simplified character stands for several traditional ones, the way 發 and 髮 both became 发, the card shows the whole group.

The entire app is a single HTML file. Added to the home screen, it works offline, and progress lives in the phone's local storage. There is an export button for the day I switch phones.

## 中文

和识古同一时期做的小工具：450 张繁体字卡，看繁体，想简体。点一下翻面，左右滑动切换，每张自己判断「记得」还是「不记得」。也能反过来刷，从简体想繁体。

复习规则刻意做得很简单：不记得的，当天再考；记得的，间隔按 1、3、7、16、35 天拉长。每天是到期的复习加 20 个新字（数量可以调），刷的时候，进度环一点点填满。遇到一个简体对应好几个繁体，比如「發」和「髮」都简化成「发」，卡片会把同组的字一起提示出来。

整个 app 就是一个 HTML 文件，加到主屏以后离线也能用，进度存在手机本地，换手机之前可以导出。
