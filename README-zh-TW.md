<div align="center">

# dsh-hitl-form

**面向 DSH 0.4.x 的人機協同審批表單與變更差異簽核外掛**

DSH 0.4.x · v0.1.2 · Plugin Local-Only · 零配置

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-hitl-form`（Cordis ID：`perrylink-hitl-form`）為高風險 Agent 操作提供本地化的人機協同（Human-in-the-Loop）審批防線：在寫入或外部動作執行前，將結構化參數渲染為非技術使用者可讀的審批表單與欄位級 Diff 預覽，並在人工核准或駁回後記錄附帶載荷 SHA-256 摘要的本地簽核台帳與一次性簽核權杖。

## 核心能力

- **結構化參數轉可讀表單**：將複雜參數 Schema 轉化為直觀的審批表單卡片，清楚呈現欄位意義與當前值。
- **執行前欄位/行級 Diff 預覽**：比對變更前後的具體欄位與行級差異，避免靜默覆寫或誤操作。
- **可稽核的本地簽核台帳**：人工核准或駁回後，將載荷 SHA-256 雜湊與決策寫入本地 JSON 台帳，並簽發一次性簽核權杖。
- **零外部相依、純本地執行**：無原生模組、無外部 SaaS 呼叫，滿足內網合規與留痕需求。

## 工具一覽

| 工具名 | 風險等級 | 說明 |
| --- | --- | --- |
| `form_render_schema` | R0 本地唯讀 | 將結構化參數 Schema 渲染為面向非技術使用者的可讀審批表單卡片 |
| `form_preview_diff` | R0 本地唯讀 | 在實際寫入前產生欄位級與行級的變更前後 Diff 預覽 |
| `form_record_signoff` | R1 本地寫入 | 將人工核准/駁回決策與載荷 SHA-256 寫入本地 JSON 台帳並回傳一次性簽核權杖 |

## 快速安裝

環境需求：DSH `>=0.4.0-rc.1 <0.5.0-0`，Node.js `^24.22.3 || >=26.13.1`。

```bash
dsh plugin --profile <name> add dsh-hitl-form
```

## 配置說明

本外掛採用零配置設計，開箱即用，無須填寫任何設定項、API 金鑰或遠端服務端點。

## 安全與資料邊界

- **執行隔離等級**：`Plugin Local-Only` —— 外掛本身零外網請求、零外部 SaaS 相依，簽核台帳僅存放於本地檔案系統。
- **端到端資料邊界**：`Egress: Unknown (Host-Managed)` —— 模型推論與宿主上下文傳輸由 DSH 宿主環境統一控管。
- **防自簽與合規邊界**：嚴禁模型自行呼叫簽核工具替代人工決策；本外掛不取代企業級 IAM 或 OA 審批系統。

## 更多文件與授權

- 中文市場說明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英文市場說明：[docs/MARKET-en.md](docs/MARKET-en.md)
- 截圖分鏡計畫：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 開源授權：[LICENSE](LICENSE)
