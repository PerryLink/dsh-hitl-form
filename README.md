# dsh-hitl-form

[![npm version](https://img.shields.io/npm/v/dsh-hitl-form?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-hitl-form)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-hitl-form?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-hitl-form?ref=badge)

简体中文 | [English](README-en.md)

**面向 DeepSeek Harness 的声明式表单与高危写前 Diff 审批底座：让非技术办公用户通过结构化表单与可视化变更摘要完成人工签核（HITL），杜绝静默覆盖或误删。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps
<!-- /automd:compat -->

> **双轴隐私边界**：轴1 执行隔离：`Plugin Local-Only`（表单渲染、Diff 对比与签核台账均在本地完成，零外联）；轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（表单字段定义与审批摘要会进入宿主 LLM 上下文，取决于宿主机模型端点）。

## 简介

`dsh-hitl-form`（Cordis 行 ID `perrylink-hitl-form`，服务名 `perrylinkHitlForm`）为普通职场用户与高风险写操作提供统一的人在回路（Human-in-the-Loop）交互层。它可将复杂参数 Schema 渲染为结构化表单定义、在写回前生成清晰的字段级/行级变更 Diff 预览，并以不可抵赖的 SHA-256 哈希记录人工签核结果，供下游插件校验放行。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-hitl-form
```

2. 确认 profile 中已挂载 `perrylink-hitl-form`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-hitl-form'
```

### 装完后第一句试试

> 帮我把这份报销审批参数渲染成结构化确认表单，并对比修改前后的金额与抬头差异，等我签核通过再放行。

卸载请执行 `dsh plugin --profile <name> remove dsh-hitl-form`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **声明式表单 Schema 渲染**：将多字段业务参数转换为带默认值、必填项与校验提示的易读表单结构。
- **高危写前 Diff 预览**：逐字段/逐行标注新增、修改与删除项，一眼识别风险变更。
- **可审计签核台账**：`form_record_signoff` 记录审批人、决策（通过/驳回）、时间戳与载荷 SHA-256 摘要，生成一次性放行令牌。
- **跨插件服务提供**：通过 `ctx.provide('perrylinkHitlForm', service)` 与 `./contract` 为 `dsh-pan-bridge`、`dsh-yuque-sync`、`dsh-desk-migrate` 等插件提供统一审批前置闸。

## 工作原理

当下游工具准备执行外部写入、覆盖或批量修改时，先调用 `form_render_schema` 收集/展示参数，再调用 `form_preview_diff` 生成前后快照差异；用户确认后经 `form_record_signoff` 原子写入本地审批台账并返回 `signoffId` 与哈希校验值，下游凭有效签核放行执行。

## 命令、工具与界面

插件注册 3 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `form_render_schema` | R0（只读） | 将结构化参数 Schema 渲染为面向非技术用户的可读表单卡片 |
| `form_preview_diff` | R0（只读） | 生成写入前/后对象或文本的逐项 Diff 变更预览 |
| `form_record_signoff` | R1（本地写入） | 记录人工通过/驳回决定与载荷 SHA-256，生成审计签核令牌 |

## 配置

```yaml
- insert:
    - id: perrylink-hitl-form
      name: 'dsh-hitl-form'
```

## 安全边界、权限与已知限制

- **纯本地审计留痕**：所有签核记录原子写入本地 JSON 台账，不依赖外部审批 SaaS。
- **严禁模型自签**：签核动作必须由用户显式确认后触发，不得在未展示 Diff 时静默放行高危写入。
- **不替代企业 IAM**：适用于本地桌面端 Agent 人机协同确认，不替代企业级 OA 权限体系。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer Dependencies**：`@deepseek-ai/dsh-tools >=0.4.0-rc.1 <0.5.0-0`、`@deepseek-ai/cordis >=4.0.5 <5.0.0`

## FAQ

- **为什么需要单独的 `dsh-hitl-form`？**
  把“表单收集 + 变更预览 + 签核留痕”沉淀为公共底座后，所有涉及写回、覆盖、上传的插件都能复用同一套防误操作体验，无需重复造轮子。
- **签核记录能否防篡改？**
  每条签核绑定目标载荷的 SHA-256 摘要，若执行时载荷发生变化，下游校验会直接拦截。
- **是否依赖浏览器或前端框架？**
  不需要。纯 TypeScript 离线运行，零原生依赖。

## 生态与互操作

作为人机协同审批底座，可与 `dsh-pan-bridge`、`dsh-yuque-sync`、`dsh-desk-migrate`、`dsh-docx-redline`、`dsh-officegen` 等写回类插件协同使用。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 Apache-2.0 许可证发布。

<!-- automd:footer -->
© PerryLink · Apache-2.0 · `dsh-hitl-form`
<!-- /automd:footer -->
