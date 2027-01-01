# VimeCard 0.3.1

VimeCard 是一款中英双语的 Codex 口播视频剪辑插件。先看原片，再选方向、画风、节奏与配色。预览满意后才导出整片。

A bilingual Codex plugin for vertical talking-head videos. Choose Bold, Capsule or Motion, compare numbered previews and approve the version to export.

## 一句话安装 · Install with Codex

复制下面这段话到 Codex。Paste this request into Codex to install from GitHub.

> 请从 https://github.com/Lumiizen/VimeCard 安装 VimeCard 插件。先检查是否已安装，避免重复添加。安装后确认插件已启用，告诉我如何用 @vimecard 开始剪片。

> Install VimeCard from https://github.com/Lumiizen/VimeCard if it isn't already installed. Verify that the plugin is enabled and show me how to start with @vimecard.

### 终端安装 · CLI alternative

使用支持插件的 Codex CLI。渲染需要 Node.js 22+ 与 npm。Use a plugin-capable Codex CLI with Node.js 22+ and npm for rendering.

```sh
codex plugin marketplace add https://github.com/Lumiizen/VimeCard.git
codex plugin add vimecard@vimecard-tools
codex plugin list --marketplace vimecard-tools
```

确认显示 `installed, enabled` 后打开新对话。Open a new Codex session when the plugin shows as installed and enabled.

**输入 `@vimecard`，选带有 Skill 标记的「VimeCard · Vimei Cut」。** 这是剪片、看示范和继续项目的统一入口。

**Type `@vimecard` and choose the skill named VimeCard · Vimei Cut.** Start here for a new edit, a demo or an existing project.

## 第一次使用 · First edit

1. 安装后打开新的 Codex 对话，输入 `@vimecard`。在结果中选择 **VimeCard · Vimei Cut**，不要选同名文件夹。终端里可以按 Tab 插入。选中后显示 `$vimecard:vimei-cut` 是正常的。
2. 附上原片，或把原片放进当前工作目录并告诉它文件名。推荐 9:16 竖屏 H.264 MP4。如果听不到原声，可补充带时间码的字幕。横片请先核对裁切范围。
3. 直接说 **「帮我剪辑这个视频」**。有原片就先看片，逐步讨论方向、风格、节奏和配色。没有素材时，单独发送技能提及即可看到选项。

| 想做什么 | 选好入口后这样说 |
| --- | --- |
| 剪自己的视频 | 帮我剪采访.mp4，每次只问一个问题。 |
| 不用素材，先试试看 | 看六秒无声示范。 |
| 继续修改 | 继续上次的项目，给我看看第 2 版。 |
| 比较颜色 | 只换配色，其他都不变。 |
| 预览另一段 | 从第 12 秒开始给我看五秒。 |
| 确认出片 | 用第 2 版出片。 |

每次预览通常为 5–10 秒。只有你确认具体版本后才出整片。需要改动可以再看一版。

### In English

Open a new Codex conversation after installation. Type `@vimecard`, select **VimeCard · Vimei Cut** under Skills and press Tab in the CLI. Attach a portrait MP4 if supported, or place it in your working folder and give the filename. If audio is unavailable, a timed transcript helps verify speech. Check the crop for landscape footage.

- **Edit** — “Help me edit interview.mp4. Ask one question at a time.”
- **Demo** — “Show me the six-second silent demo.” No footage needed.
- **Resume** — “Continue my last project. Show me version 2.”

With a clip, the editor starts by reviewing the footage. Choose a direction, style, pace and palette, then review a 5–10 second preview. Ask for revisions or another section. Say “Export version 2” when ready.

一个插件包含两个技能。日常使用 **VimeCard · Vimei Cut**。**Vimei Motion · 动效工具** 是进阶动画工具，无须单独安装。

One install includes both skills. The editor handles the creative conversation. Vimei Motion is the advanced animation tool. Both share the same renderer and pinned dependencies.

<details>
<summary>从本地文件安装 · Install an extracted ZIP</summary>

使用支持插件的 Codex CLI，准备好 Node.js 22+ 和 npm。解压 ZIP 到长期保留的位置，进入含本文件的 VimeCard 文件夹。Mac 可在 Finder 中右键点该文件夹，选择“服务”中的“新建位于文件夹位置的终端”。

Use a plugin-capable Codex CLI, Node.js 22+ and npm. Unzip into a permanent location. Open a terminal in the folder containing this README. The first command registers that folder and the second installs the complete plugin.

```sh
codex plugin marketplace add .
codex plugin add vimecard@vimecard-tools
```

</details>

## 找不到入口？ · Troubleshooting

- 新开对话后，试试 `@vimei-cut`，或在 Codex CLI 输入 `/skills`，选 List skills，再选 VimeCard · Vimei Cut。也可用 `$vimei-cut` 搜索。没有 `/vimecard` 这个斜杠指令。
- In Codex CLI, try `@vimei-cut`, `$vimei-cut` or `/skills` → List skills. If two copies appear, disable the old private plugin. To verify installation, run the command below and look for `installed, enabled`.

```sh
codex plugin list --marketplace vimecard-tools
```

首次渲染需联网下载依赖和浏览器。演示无需 FFmpeg。自动检测停顿需系统能找到 ffmpeg 与 ffprobe。若暂时没有，可按已确认的时间码剪辑。中文需要系统中文字体。

The first preview downloads npm dependencies and a browser. Set VIMEI_CHROME to reuse a local Chrome executable. The demo needs no FFmpeg. Automatic pause detection requires ffmpeg and ffprobe. No separate transcription model is installed. For optional subject cutouts, see the [renderer setup](plugins/vimecard/skills/vimei-motion/runtime.md).

## 维护 · Maintenance

The [editor](plugins/vimecard/skills/vimei-cut/SKILL.md) handles choices. The [motion skill](plugins/vimecard/skills/vimei-motion/SKILL.md) owns the renderer. Keep Remotion package versions aligned. Update the package and lockfile together and run `node --test tests/plan.test.mjs` plus preview checks before releasing a new version.

## 许可证 · License

Copyright © 2027 Lumiizen

VimeCard 的原创代码和文档采用 [GNU 通用公共许可证第 3 版](LICENSE)（GPL-3.0-only）。仓库不包含第三方运行库、浏览器、字体或模型权重。使用、修改或分发前，请分别核对相关依赖的许可。

VimeCard's own code and documentation are licensed under the [GNU General Public License, version 3 only](LICENSE) (SPDX identifier `GPL-3.0-only`). VimeCard is provided without warranty as described in the license.

This source repository does not bundle third-party libraries, browsers, fonts or model weights. The renderer downloads dependencies separately. Their licenses are independent of this project's license. See the terms for [Remotion](https://www.remotion.dev/pricing), [GSAP](https://gsap.com/community/standard-license/) and [optional RVM](https://github.com/PeterL1n/RobustVideoMatting). Check license compatibility before distributing a combined build.
