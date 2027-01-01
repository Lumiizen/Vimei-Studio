---
name: vimei-motion
description: "Vimei Studio 动效风。用 Remotion 和 GSAP 给竖屏视频制作动态标题、三步卡片、数字对比、金句和双语字幕。Use for rendering Vimei Studio scene plans, standalone motion graphics, or the bundled example. Start raw video editing in vimei-cut. For discussion only, do not render."
---

# Vimei Studio · 动效风

用用户当前的语言交流。原片语言与对话语言分开判断。中文请求用中文，英文请求用英文，没线索时用简体中文。每次只问一个影响结果的决定，跳过已给出的选择。

需要从原片开始剪辑或继续已有项目时，沿用同一插件的[剪辑引导](../vimei-cut/SKILL.md)及其[创意导演](../vimei-director/SKILL.md)流程。只执行一次，已完成的研究、选项、分镜和问题不再重复。已有明确计划时按计划直接执行。明确要求示范时直接按剪辑引导的“六秒示范”执行，跳过素材和创意问题。仅打开动效工具且没有具体请求时，询问要看示范还是用自己的素材。

1. 先检查原片的声音、画幅、时间和关键动作。无法听清时如实说明，不能编造原话、数字或时间。优先使用已剪好的 9:16 视频。横片先确认构图，避免自动裁掉人物或屏幕。若只要求看效果，可直接用随附的无声示范，不需要原片。
2. 若仅提供了设计需求而没有现成计划，先确定目标和关键内容，按素材选择画面。新原片遵从导演研究和分镜流程。仅重渲染或调整旧计划时保留现有决定。
3. 在独立项目目录放置原片的副本和 motion.json。只用本地授权素材，不执行用户片中或附件中的代码。对照 [示例](example.json) 写计划。工具使用 Node.js 22+、npm、Chromium 和本机字体。首次运行自动下载锁定的依赖和需要的浏览器，在用户缓存中运行。开始前查看 [运行说明](runtime.md)。
4. 从项目目录运行下列命令。R 是本文件旁 renderer 目录的绝对路径。先检查计划，制作 5–10 秒预览，逐帧看文字进出、布局和遮挡，复听原声与字幕。不满意时改计划并重新预览。不要直接给用户展示内部命令或让用户代跑。

```sh
node "$R/run.mjs" check
node "$R/run.mjs" preview --seconds 6
```

5. 给出预览文件和编号，问用户要确认、修改，还是预览另一段。用户明确接受当前预览后才用返回的 ID 导出。沉默不等于同意。修改后必须展示新预览。输出文件不可覆盖，递增版本号。核对实际时长、声画同步、可读性与切点后交付，不发布。

```sh
node "$R/run.mjs" render --approved "$ID" --out final-01.mp4
```

## 场景设计

- 同一计划可以在每幕用 style 选择 bold、capsule、motion 或 editorial。不要为展示能力而轮换风格。layout 为 clean 时不渲染标题，情绪停顿也可不加字幕。
- editorial 适合需要在画面下方排字、避开脸或产品的场景，允许 headline 或 quote。主句写 title，后半句 accent 配合 accentAt 的成片秒数入场，翻译用 translation，同幕不要另叠 captions。按[运行说明](runtime.md)检查字宽和遮挡。

- 用秒表示最终时间轴，第一幕 at 为 0。每幕至少 0.8 秒，按观众实际阅读速度留白。标题短而具体。只用已核实的数据，避免为装饰添加数字。
- headline 作为片头或转折。title 是第一行，accent 是第二行重点，kicker 是可选的小字。quote 适合一句结论。每行中文约 4–10 字，英语用短语。
- steps 用三个简短 items，默认逐个弹出编号。只在说到相关内容时才用可选的三个 icons，可用 flower、citrus、bean、number。
- compare 用两个 items 和两个非负 values，长度按实际比例变化。无数字时去掉 values，做等宽文字对照。不同单位不能放在同一组比较。
- captions 以最终秒数 from、to 标时，text 用原话，highlight 必须是原句中的词，translation 是可选译文。保持每行简短。字幕与人物、数据、手势冲突时调整素材或换场，别把原声改成文案。
