<div align="center">

# dsh-hitl-form

**面向 DSH 0.4.x 的人机协同审批表单与变更差异签核插件**

DSH 0.4.x · v0.1.3 · Plugin Local-Only · 零配置

**简体中文** · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-hitl-form`（Cordis ID：`perrylink-hitl-form`）为高风险 Agent 操作提供本地化的人机协同（Human-in-the-Loop）确认防线：在写入或外发动作执行前，将结构化参数渲染为非技术用户可读的审批表单与字段级 Diff 预览，并在人工批准或驳回后记录带载荷 SHA-256 摘要的本地签核台账与一次性签核令牌。

## 核心能力

- **结构化参数转可读表单**：将复杂 JSON/Schema 参数转换为直观的审批表单卡片，清晰呈现字段含义、当前值与约束提示。
- **执行前字段/行级 Diff 预览**：对比变更前后的具体字段与行级差异，避免静默覆写或误操作。
- **可审计的本地签核台账**：人工确认批准或驳回后，将操作载荷的 SHA-256 哈希与审批决策写入本地 JSON 台账，并签发一次性可审计令牌。
- **零外部依赖、纯本地运行**：无原生模块、无外部 SaaS 调用，适合对内网合规与变更留痕有要求的团队。

## 工具一览

| 工具名 | 风险等级 | 说明 |
| --- | --- | --- |
| `form_render_schema` | R0 本地只读 | 将结构化参数 Schema 渲染为面向非技术用户的可读审批表单卡片 |
| `form_preview_diff` | R0 本地只读 | 在实际写入前生成字段级与行级的变更前后 Diff 预览 |
| `form_record_signoff` | R1 本地写入 | 将人工批准/驳回决策与载荷 SHA-256 写入本地 JSON 台账并返回一次性签核令牌 |

## 快速安装

环境要求：DSH `>=0.4.0-rc.1 <0.5.0-0`，Node.js `^24.22.3 || >=26.13.1`。

```bash
dsh plugin --profile <name> add dsh-hitl-form
```

## 配置说明

本插件采用零配置设计，开箱即用，无需在 DSH 插件配置中填写任何必填或可选配置项，也不需要外部 API 密钥或远程服务端点。

## 安全与数据边界

- **执行隔离级别**：`Plugin Local-Only` —— 插件自身零外网请求、零外部 SaaS 依赖，签核台账仅保存在本地文件系统。
- **端到端数据边界**：`Egress: Unknown (Host-Managed)` —— 模型推理与宿主上下文传输边界由 DSH 宿主环境统一管理。
- **防自签与合规边界**：严禁模型自行调用签核工具替代人工决策；本插件用于本地人机审批留痕，不替代企业级 IAM 或 OA 审批系统。

## 更多文档与许可

- 中文市场说明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英文市场说明：[docs/MARKET-en.md](docs/MARKET-en.md)
- 截图分镜与采集计划：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 开源许可：[LICENSE](LICENSE)
