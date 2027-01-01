# VimeCard 渲染与复看

R 是本文件旁 renderer 目录的绝对路径。用 Node.js 22+ 和 npm。各项目用独立工作目录，在里面放 motion.json 和经用户允许使用的原片副本。首次渲染按锁文件安装依赖，运行时自动取得浏览器。可设 VIMEI_CHROME 指向已有 Chrome，或用 VIMECARD_CACHE 指定缓存目录。中文字体优先使用本机 PingFang SC、Noto Sans CJK SC 或微软雅黑。本地文件不随插件分发。

## 写计划

[咖啡动画示例](example.json) 可直接复制为 motion.json，在无原片时测试。做真实视频时去掉 art，换成相对路径 source，例如 source.mp4。推荐已构图的竖屏 H.264 MP4。画面按 9:16 居中裁切，先确认人物、字幕和手势没有被裁掉。原片音轨随保留区间一起剪。单设 audio（wav、mp3 或 m4a）会以最终时间轴的完整混音替换原声。

- 自动切点用 [Vimei Cut](../vimei-cut/SKILL.md)。不剪时可省略 keep，duration 为该片从开头起的实际使用秒数。剪辑时 sourceDuration 为原片长度，keep 为按播放顺序写的原片区间，单位秒，结束点不包含。duration 为各段保留帧数之和除以 30。列入的每一段都要检查声音衔接。建议用真实波形核实词头、尾音、口头停顿和重复表达。语义判断交给理解原片的 AI。
- style 为 bold、capsule、motion 之一。前两者用 headline 或 quote，每幕可设置 title、accent。动效另支持 steps 与 compare。每幕 at 是剪后开始秒数，首个为 0。按 [动效说明](SKILL.md) 填充。每个标题用一句短语。pace 为 natural、balanced 或 fast。
- color 为主色，使用六位十六进制色值。给用户建议时同时展示实际高亮色，可通过以下公式计算。将每个 RGB 通道加上到 255 差距的 60%（大字）或 62%（动效与字幕），再四舍五入。胶囊上层使用从主色向白色过渡 8% 的色值，下层为暖白。检查与背景的对比，浅色方案尤其要检查小字。
- captions 用最终时间轴。每条有 from、to、text，按需写 translation 与 highlight。先核对人名、数字与否定词。不要使用示例中的台词替代真实原声。

## 复看与导出

```sh
node "$R/run.mjs" check
node "$R/run.mjs" preview --seconds 6
node "$R/run.mjs" preview --start 12 --seconds 5
node "$R/run.mjs" render --approved "$ID" --out final-01.mp4
```

按需执行，**不能连续自动执行到导出**。示意的 12 秒仅在用户需要且影片足够长时使用。可从指定秒数预览 5–10 秒；不足时只渲染余下内容。默认输出 preview-N.mp4，每次递增。保留隐藏目录 .vimecard-previews，里面每一版均存有 ID、时间范围和计划快照。比较多种配色时保持原片、起点、时长与排版一致。

用户决定回到早期版本时，先将现有方案另存，读取相应 N.json 的 plan 字段还原到 motion.json，再用该用户已确认版本的完整 ID。更新过素材或引擎、文件丢失、用户想合并多个版本、选定后还有改动时都需新预览。拒绝过期 ID。只有用户看过预览并明确批准才可执行 render。不要把 ID 当成人的确认。

## 可选人物层

画面有头顶留白时可直接排版。需要文字在头后穿插时，可用独立虚拟环境安装 numpy、opencv-python-headless、onnxruntime，使用有权使用的 [RVM MobileNetV3 FP32 ONNX](https://github.com/PeterL1n/RobustVideoMatting) 模型和 FFmpeg。先保存计划，运行下方命令。该步骤只生成完整原片对应的透明前景序列，长片会占较多空间。真实素材要核查头发和手部遮挡。

```sh
python "$R/foreground.py" "$VIMECARD_RVM" --out subject
```

在计划中加 "foreground": "subject"。大字和动效的 headline 才使用人物层。不提供模型时用普通标题，说明不具备穿插效果。更换素材、改变构图或需要补全帧时换目录重建。模型及依赖不在安装包内。

输出为 1080 × 1920、30 fps，单次最多十分钟。第三方软件按各自条款使用，参阅 [Remotion](https://www.remotion.dev/pricing) 和 [GSAP](https://gsap.com/community/standard-license/)。需要许可密钥时只从环境变量 REMOTION_LICENSE_KEY 提供。
