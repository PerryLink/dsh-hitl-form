# 声明式表单与写前 Diff 审批底座（`dsh-hitl-form`）

> **JSON Schema 2020-12 表单渲染 · 高危写前 Diff 预览 · SHA-256 可审计人工签核**

`dsh-hitl-form`（Cordis 行 ID `perrylink-hitl-form`，服务名 `perrylinkHitlForm`）为 DeepSeek Harness（DSH）提供统一的人在回路（Human-in-the-Loop）交互底座。高危写入、覆盖或批量修改前，先渲染结构化表单并展示字段/行级 Diff 变更预览，再由用户显式签核并写入带载荷 SHA-256 的本地审计台账，供下游插件校验放行。

## 解决什么问题

- **静默覆盖或误删风险**：任何高危写入前先经 `form_preview_diff` 展示逐项变更摘要，杜绝黑箱改写。
- **非技术用户难读 JSON 参数**：`form_render_schema` 将复杂参数 Schema 渲染为带默认值、必填项与校验提示的结构化表单。
- **审批留痕难防篡改**：`form_record_signoff` 记录审批人、决定、时间戳与载荷 SHA-256 哈希，若执行时载荷变化则下游校验直接拦截。

## 核心能力（3 个工具）

1. `form_render_schema`（R0 只读）：将结构化参数 Schema 渲染为面向非技术用户的可读表单卡片。
2. `form_preview_diff`（R0 只读）：生成写入前后对象或文本的逐项 Diff 变更预览。
3. `form_record_signoff`（R1 本地写入）：记录人工通过/驳回决定与载荷 SHA-256，生成一次性审计签核令牌。

## 双轴隐私与安全边界

- **执行隔离（`Plugin Local-Only`）**：表单渲染、Diff 对比与签核台账均在本机离线完成，零外联、零外部审批 SaaS 依赖。
- **严禁模型自签**：签核动作必须由用户显式确认后触发，不替代企业级 IAM/OA 权限体系。
- **端到端数据边界（`Egress: Unknown (Host-Managed)`）**：表单字段与审批摘要会进入宿主 LLM 上下文，取决于宿主机模型端点。

## 快速安装

```bash
dsh plugin --profile <name> add dsh-hitl-form
```
