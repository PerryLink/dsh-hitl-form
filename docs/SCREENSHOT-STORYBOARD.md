# `dsh-hitl-form` 截图分镜与本机实拍计划

> **状态**：分镜草案已就绪（待本机实拍）。在真实 `1440×900` PNG 落盘前，11 语 README 严禁嵌入占位 `<img>`。

## 实拍归档路径（`C:\dshcap\`）

- 输出目录：`C:\dshcap\dsh-hitl-form\`
- 分辨率与格式：`1440×900` PNG（使用脱敏示例报销/配置表单，不含真实个人信息或密钥）

## 3 幕核心分镜

| 序号 | 目标文件名 | 场景与镜头焦点 | 脱敏与验收要点 |
| :---: | :--- | :--- | :--- |
| 01 | `01-schema-form-render.png` | 在 DSH 对话中调用 `form_render_schema` 将示例参数 Schema 渲染为结构化确认表单 | 字段、默认值与必填项清晰可读 |
| 02 | `02-prewrite-diff-preview.png` | 调用 `form_preview_diff` 展示写入前后逐字段新增/修改/删除差异 | 差异高亮明显，无真实隐私内容 |
| 03 | `03-sha256-signoff-ledger.png` | 调用 `form_record_signoff` 展示 `signoffId`、审批决定与载荷 `sha256` 摘要 | 明确呈现本地签核台账与载荷防篡改绑定 |
