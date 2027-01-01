# Vimei Studio 0.4.1

Vimei Studio 是一款中英双语的 Codex 口播视频剪辑插件。先看原片、找参考，再定故事、画风、节奏与配色。预览满意后才导出整片。

A bilingual Codex plugin for vertical talking-head videos. Develop an idea from the footage, storyboard the edit, then compare numbered previews and approve the version to export.

## 创意剪辑 · Creative Edit

直接用 **@vimei → Vimei Studio · Vimei Cut**。默认流程先看和听原片，按本片的问题查找参考，给出不同的叙事方向。选择后再排分镜、试剪、复看。无需分别调用三个技能。

| 想要的结果 | 可以这样说 | How it works |
| --- | --- | --- |
| 创意剪辑 · Creative Edit | 先看原片，研究适合的表达方法，再给我选择。 | Default. Research relevant references, propose distinct openings and plan the visual beats. |
| 快剪 · Quick Edit | 沿用上次确认的品牌风格，快速剪辑。 | Reuse an approved look, check this source and skip routine web research. |
| 深度策划 · Director Mode | 找两种不同的叙事路径，给我比较同一段。 | Explore different approaches and compare the same passage on request. |

研究和审片由执行技能的 AI 完成。参考检索只使用概括的主题，不上传原片或个人资料。无法联网时说明限制，依据本地素材规划。原有示范、单次改色或重看预览不要求重新研究。

The host AI inspects footage, finds references and reviews rendered previews. The renderer validates timing and structure. It does not browse or independently score artistic quality. If research is unavailable, record the limitation and use available footage and approved references. For technical details, see the [storyboard format](plugins/vimei-studio/skills/vimei-director/storyboard.md).

A scene can use Bold, Capsule, Motion, Editorial lettering or a clean hold. For example, a portrait can linger on a smile while a tutorial can show timed comparisons. Do not infer that either approach fits every clip.

## 一句话安装 · Install with Codex

复制下面这段话到 Codex。Paste the request below into Codex.

> 请从 https://github.com/Lumiizen/Vimei-Studio 安装 Vimei Studio（vimei-studio@vimei-tools）。先检查是否已安装，避免重复添加。确认已启用后，用中文教我如何用 `@vimei` 开始剪片。

> Install Vimei Studio (vimei-studio@vimei-tools) from https://github.com/Lumiizen/Vimei-Studio if needed. Verify that it is enabled and show me how to start editing with `@vimei`.

### 终端安装 · CLI alternative

使用支持插件的 Codex CLI。渲染需要 Node.js 22+ 与 npm。Use a plugin-capable Codex CLI with Node.js 22+ and npm for rendering.

```sh
codex plugin marketplace add https://github.com/Lumiizen/Vimei-Studio.git
codex plugin add vimei-studio@vimei-tools
codex plugin list --marketplace vimei-tools
```

如果使用本地 ZIP，解压后在含本文件的文件夹中将第一条命令替换为 `codex plugin marketplace add .`。For a local ZIP, extract it to a permanent folder and run the commands there, replacing the first with `codex plugin marketplace add .`.

确认显示 `installed, enabled` 后打开新对话。Open a new Codex session when the plugin shows as installed and enabled.

**输入 `@vimei`，选带有 Skill 标记的「Vimei Studio · Vimei Cut」。** 这是剪片、看示范和继续项目的统一入口。

**Type `@vimei` and choose the skill named Vimei Studio · Vimei Cut.** Start here for a new edit, a demo or an existing project.

## 第一次使用 · First edit

1. 安装后打开新的 Codex 对话，输入 `@vimei`。在结果中选择 **Vimei Studio · Vimei Cut**，不要选同名文件夹。终端里可以按 Tab 插入。选中后显示 `$vimei-studio:vimei-cut` 是正常的。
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

Open a new Codex conversation after installation. Type `@vimei`, select **Vimei Studio · Vimei Cut** under Skills and press Tab in the CLI. Attach a portrait MP4 if supported, or place it in your working folder and give the filename. If audio is unavailable, a timed transcript helps verify speech. Check the crop for landscape footage.

- **Edit** — “Help me edit interview.mp4. Ask one question at a time.”
- **Demo** — “Show me the six-second silent demo.” No footage needed.
- **Resume** — “Continue my last project. Show me version 2.”

With a clip, the editor starts by reviewing the footage. Choose a direction, style, pace and palette, then review a 5–10 second preview. Ask for revisions or another section. Say “Export version 2” when ready.

一个插件含三个技能。**Vimei Cut** 负责剪辑与交付，**Vimei Director** 做资料研究、策划与复看，**Vimei Motion** 负责画面与动画。

One installation includes all three skills. Start with Vimei Cut for guided editing. Vimei Director plans the story and Vimei Motion renders the visuals.

## 版本提醒 · Updates

选择 Vimei Cut 开始新任务时，Codex 会按技能指引查询 GitHub 的最新正式发布版。每个 Codex 配置每 24 小时最多自动查询一次。继续项目、预览与导出时跳过。选「稍后提醒」可推迟 24 小时，「跳过此版本」只忽略该版本。输入 `@vimei` 选 Vimei Cut，再说「检查更新」可随时手动查询。安装前需确认。

When starting a new session with Vimei Cut, the skill asks Codex to check GitHub Releases at most once per 24 hours per profile. Choose **Update now**, **Remind me later** (24 hours) or **Skip this version**. Ask Vimei Cut to “check for updates” to override the reminder settings. No background service runs. The check sends no footage or project details. Preferences live in `$CODEX_HOME/vimei-studio/updates.json` (default `~/.codex/vimei-studio/updates.json`).

Maintainers should publish a stable GitHub Release tagged `vX.Y.Z` with concise notes once the matching plugin is on the default branch. Commits alone do not trigger prompts. See the [update guide](plugins/vimei-studio/skills/vimei-cut/references/updates.md) for Git and local installations.

## 从旧版升级 · Upgrading from VimeCard

如果之前安装过 VimeCard，请先保留自己项目中的 motion.json、视频和预览目录。新插件使用独立标识 `vimei-studio@vimei-tools`。确认新插件可以使用后，可在插件管理中停用旧版，避免两个同名技能同时出现。旧项目仍可读取 .vimecard-previews。请用新引擎重新预览，并确认新版本后再出片。

Keep your project folders and previous previews. Once Vimei Studio works, disable the former VimeCard plugin if both appear. Projects with only the old preview folder continue to use it. Generate and approve a new preview before exporting with the new renderer. The old VIMECARD_CACHE environment variable remains a fallback for VIMEI_CACHE.

## 找不到入口？ · Troubleshooting

- 新开对话后，试试 `@vimei-cut`，或在 Codex CLI 输入 `/skills`，选 List skills，再选 Vimei Studio · Vimei Cut。也可用 `$vimei-cut` 搜索。没有 `/vimei` 这个斜杠指令。
- In Codex CLI, try `@vimei-cut`, `$vimei-cut` or `/skills` → List skills. If two copies appear, disable the older VimeCard plugin. To verify installation, run the command below and look for `installed, enabled`.

```sh
codex plugin list --marketplace vimei-tools
```

首次渲染需联网下载依赖和浏览器。演示无需 FFmpeg。自动检测停顿需系统能找到 ffmpeg 与 ffprobe。若暂时没有，可按已确认的时间码剪辑。中文需要系统中文字体。

The first preview downloads npm dependencies and a browser. Set VIMEI_CHROME to reuse a local Chrome executable. The demo needs no FFmpeg. Automatic pause detection requires ffmpeg and ffprobe. No separate transcription model is installed. For optional subject cutouts, see the [renderer setup](plugins/vimei-studio/skills/vimei-motion/runtime.md).

## 维护 · Maintenance

The [editor](plugins/vimei-studio/skills/vimei-cut/SKILL.md) handles cuts and approvals. The [director](plugins/vimei-studio/skills/vimei-director/SKILL.md) guides research and shot planning. The [motion skill](plugins/vimei-studio/skills/vimei-motion/SKILL.md) owns the renderer. Keep Remotion package versions aligned. Update the package and lockfile together and run `node --test tests/*.test.mjs` plus preview checks before releasing a new version.

## 许可证 · License

Copyright © 2027 Lumiizen

Vimei Studio 的原创代码和文档采用 [GNU 通用公共许可证第 3 版](LICENSE)（GPL-3.0-only）。仓库不包含第三方运行库、浏览器、字体或模型权重。使用、修改或分发前，请分别核对相关依赖的许可。

Vimei Studio's own code and documentation are licensed under the [GNU General Public License, version 3 only](LICENSE) (SPDX identifier `GPL-3.0-only`). Vimei Studio is provided without warranty as described in the license.

This source repository does not bundle third-party libraries, browsers, fonts or model weights. The renderer downloads dependencies separately. Their licenses are independent of this project's license. See the terms for [Remotion](https://www.remotion.dev/pricing), [GSAP](https://gsap.com/community/standard-license/) and [optional RVM](https://github.com/PeterL1n/RobustVideoMatting). Check license compatibility before distributing a combined build.
