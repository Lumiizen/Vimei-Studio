# 一份创意记录，一条时间轴

在项目的 motion.json 内加入 direction 并给每个 scenes 项目写 intent。先读 [运行说明](../vimei-motion/runtime.md)。用 [虚构教学片示例](example.json) 查看字段，示例数据不代表实际观察。参照格式，不继承其中的题材、颜色或分镜。

| 字段 | 填写方式 |
|---|---|
| direction.mode | creative（缺省）、quick 或 director |
| direction.moments | 原片秒数 at 与实际观察 note。重剪后仍指向原片。|
| direction.concept / reason | 观众收获和选择这个开场的具体理由。|
| direction.look / sound | 字体、配色、构图、节奏及声音选择。记录计划采用的做法，不假定模型能直接执行全部创意。|
| direction.references | 数组，每项 source 为已查阅的完整网页地址或允许使用的本地参考名，lesson 写实际借鉴与取舍。|
| direction.researchNote | creative 与 director 没有有效参考时，写明具体限制与替代依据。quick 可省略。|
| scenes[].at / intent | 成片秒数和这一幕要表达的内容。按嘴形、手势、语气或意义改变决定换幕时机。|

使用命令 `node "$R/run.mjs" storyboard` 查看真实剪辑范围与分镜。输出将每幕映射回原始片段，能显示多段拼接和重排。预览会保留 .vimei-previews/N-storyboard.txt 和对应计划。旧目录命名见运行说明。工具只校验数据，查证来源、看原片和审片由执行技能的 AI 完成。不要为了通过检查伪造来源。

原有无 direction 的手工计划、旧项目和无声演示仍可直接 check / preview。开启新一轮创意剪辑时补齐对应的观察、取舍和分镜。
