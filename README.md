# Pattern Matching 06 · 芯片缺陷侦探

[中文课堂](https://gateultra.github.io/pattern-matching-lesson6/?lang=zh) · [English lesson](https://gateultra.github.io/pattern-matching-lesson6/?lang=en) · [动手练习](https://gateultra.github.io/pattern-matching-lesson6/?lang=zh&view=practice) · [三关挑战](https://gateultra.github.io/pattern-matching-lesson6/?lang=zh&view=challenge) · [专家关](https://gateultra.github.io/pattern-matching-lesson6/?lang=zh&view=challenge&case=3)

用放大镜检测线宽与间距，再把测量结果变成违规标记。第三关需要核验两层金属和通孔，即使报告的总数正确，也要找出错误读数、漏报和重复项。

## 本地播放

解压后双击 `START_PREVIEW.cmd`，或在课程目录运行 `python serve_site.py --port 8879`。也可直接打开 `site/index.html`。音频、插画和字体都已随课打包。启动器优先使用 8879 端口，若被占用则另选临时地址。笔记、语种和历史通关记录保存在同一浏览器的同一地址下，更换端口会有独立的记录。

- 操作题可用 `?try=width`、`?try=gap`、`?try=dedup` 进入。`?t=136` 跳至当前音轨第 136 秒。

默认由弗劳尔斯用英式男声、康威用美式女声接力讲解。中文界面配普通话。字幕可独立选中文、英语、德语、西班牙语、法语、日语、韩语或关闭。切换配音后按同一句的相对位置对齐。课程 1× 相当于初版 1.25×。下表按播放器显示取整，停留、点评和挑战不占正片时间。

| 音轨 | 弗劳尔斯 / 康威 | 正片 | 三个停点 |
|---|---|---|---|
| cast | en-GB-Ryan / en-US-Aria | 4:03 | 1:07、1:52、3:08 |
| zh | zh-CN-Yunxi / zh-CN-Xiaoxiao | 4:33 | 1:16、2:07、3:33 |
| us | en-US-Andrew / en-US-Aria | 4:04 | 1:04、1:48、3:07 |
| gb | en-GB-Ryan / en-GB-Sonia | 4:08 | 1:07、1:52、3:12 |
| ind | en-IN-Prabhat / en-IN-Neerja | 4:04 | 1:10、1:58、3:11 |

## 操作与反馈

开启“遇到操作题时暂停”，依次把准星拖到短边不足 3 格的金属、水平间距不足 2 格的空隙，再从清单删除一条重复标记。也可用“下一处”和“测量”。答对后导师点评并自动续播，可以随时跳过或关闭暂停。关闭字幕仍保留操作目标和检测结果。如果浏览器拦截自动配音，点击“播放讲解”或“重听导师”。

片尾、工坊和最终关的入场镜头自动播放。可暂停、跳过或重播。系统偏好减少动态时，入场结束会定格。每次从课堂进入工坊都从第一关开始，历史徽章与本轮进度分开。切换关卡保留本轮的清单和选中图形。提前跳关后会回到本轮尚未通过的关卡。三关都通过才能查看通关报告。

在图上点金属或虚线间隔，查看量尺，选择“记录”写入报告。点击清单行删除，可撤销。专家关需手动填写实测和下限。“导师提示”给检查方向，“详细指引”自动切换图层，指出下一处应核对的记录或坐标。命令台按 Tab 补全，回车执行。示例包括 `layer M1`、`drop 2`、`mark AB`、`undo`、`verify`。第三关需要两个数值，例如 `mark D 2 3`。这些教学命令只在页面内执行。

## 教师复核

以矩形短边检查线宽。两层金属的最小宽度都是 3，同层两条竖边在纵向有正长度的公共区间才检查水平间距，最小值为 2。VIA 仅检查宽度，下限为 2。等于下限合格。原始图形始终不变，通关代表报告准确。独立检查按网格逐行扫描，核对规则、层、图形编号、实测和下限。错误读数会产生一项错报，同时正确的记录仍然缺失。

| 任务 | 正确报告 |
|---|---|
| 正片 | M1 的 D 宽 1，A–B 间距 1 |
| 01 短边初检 | K 的短边为 2，L 的短边为 3，只有 K 应记录 |
| 02 双层复核 | D、F 两个线宽标记，A–B、C–E 两个间距标记 |
| 03 伪造的清单 | M1 的 D 为 2/3，A–B 为 1/2。M2 的 E 为 1/3，C–E 与 F–G 均为 1/2。VIA 的 U 为 1/2。V 合格，D 和 H 的纵向投影只在端点接触 |

## 文件与来源

`site/studio.js` 管理播放和同步，`site/lab.js` 实现正片实验、几何规则和独立复查，`site/district.js` 与 `site/plate.js` 管理挑战和检测台。`site/scope.js` 与 `site/impact.js` 负责镜头及入场节奏。`production` 内有讲稿、时间戳、混音脚本与验证脚本。可运行 `node production/checks.cjs` 检查判定与通关流程。字体授权见 `site/fonts`。

配音是教学用合成音色。新版从原始本地录音重新混音，通用提示复用课程中相应的句子，按学生当前操作计算的具体指引以文字和图形呈现。播放无需合成服务。重新混音需要原始分句缓存、NumPy 和 FFmpeg，发布包内含混音成品，不附源缓存。

[教师课程实验](https://yongfu-li.github.io/eda-learning/courses/learn_pattern_matching/labs/marker-emit/) · [课程示例及规则来源](https://github.com/yongfu-li/eda-learning/tree/main/courses/learn_pattern_matching/module02-03-marker-emit) by Yongfu Li / eda-learning · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本地版改编了示例几何数据，另行实现视图、配音、练习和挑战判定。挑战使用简化模型，命令面板仅解读列出的教学命令。正式检查请使用课程工具。
