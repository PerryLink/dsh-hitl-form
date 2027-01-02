<div align="center">

# dsh-hitl-form

**DSH 0.4.x 向けの Human-in-the-Loop 承認フォームおよび変更差分サインオフプラグイン**

DSH 0.4.x · v0.1.3 · Plugin Local-Only · ゼロ設定

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-hitl-form`（Cordis ID: `perrylink-hitl-form`）は、高リスクなエージェント操作に対してローカル完結型の Human-in-the-Loop（HITL）承認ガードレールを提供します。書き込み実行前に構造化パラメータを分かりやすい承認フォームとフィールド/行単位の差分プレビューへ変換し、人間の承認・却下結果をペイロードの SHA-256 ハッシュと共にローカル JSON 台帳へ記録してワンタイムの監査可能トークンを発行します。

## 主な機能

- **読みやすい承認フォーム生成**：構造化パラメータスキーマを非技術者でも確認しやすい承認フォームカードにレンダリングします。
- **実行前の差分プレビュー**：変更前後のフィールド・行レベルの差分を可視化し、意図しない上書きを防ぎます。
- **監査可能なローカルサインオフ台帳**：承認・却下の判断とペイロードの SHA-256 をローカル JSON 台帳に保存し、ワンタイムサインオフトークンを返却します。
- **完全ローカル・依存関係ゼロ**：ネイティブ依存なし、外部 SaaS やネットワーク通信なしで動作します。

## ツール一覧

| ツール名 | リスクレベル | 説明 |
| --- | --- | --- |
| `form_render_schema` | R0 ローカル読取専用 | 構造化パラメータスキーマを非技術者向けの読みやすいフォームカードに変換します |
| `form_preview_diff` | R0 ローカル読取専用 | 書き込み前にフィールド・行レベルの前後差分プレビューを生成します |
| `form_record_signoff` | R1 ローカル書込 | 人間の承認/却下判断とペイロード SHA-256 をローカル JSON 台帳に記録し、ワンタイムトークンを返却します |

## クイックインストール

動作要件：DSH `>=0.4.0-rc.1 <0.5.0-0`、Node.js `^24.22.3 || >=26.13.1`。

```bash
dsh plugin --profile <name> add dsh-hitl-form
```

## 設定

本プラグインはゼロ設定でそのまま利用できます。追加の設定項目、API キー、外部エンドポイントは不要です。

## セキュリティとデータ境界

- **実行分離**：`Plugin Local-Only` —— プラグイン自体は外部通信や外部 SaaS 呼び出しを一切行わず、台帳はローカルのみに保存されます。
- **エンドツーエンド境界**：`Egress: Unknown (Host-Managed)` —— モデル推論やホストコンテキストの外部送信は DSH ホスト環境が管理します。
- **ガバナンス境界**：モデルによる自己承認（セルフサインオフ）は厳禁です。本プラグインは企業向け IAM や OA ワークフローシステムを置き換えるものではありません。

## ドキュメントとライセンス

- マーケット説明（中国語）：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- マーケット説明（英語）：[docs/MARKET-en.md](docs/MARKET-en.md)
- スクリーンショット計画：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス：[LICENSE](LICENSE)
