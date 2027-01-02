<div align="center">

# dsh-hitl-form

**Human-in-the-Loop-Freigabeformulare und Diff-Signoff vor Schreibvorgängen für DSH 0.4.x**

DSH 0.4.x · v0.1.2 · Plugin Local-Only · Zero-Config

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

</div>

`dsh-hitl-form` (Cordis ID: `perrylink-hitl-form`) bietet eine lokale Human-in-the-Loop-Freigabeschranke (HITL) für risikoreiche Agentenaktionen. Vor Schreibvorgängen rendert es strukturierte Parameterschemata in lesbare Formular-Karten, zeigt Feld- und Zeilen-Diffs an und protokolliert menschliche Freigabe- oder Ablehnungsentscheidungen samt Payload-SHA-256 in einem lokalen JSON-Ledger mit einmaligem Audit-Token.

## Kernfunktionen

- **Lesbare Freigabeformulare**: Wandelt strukturierte Parameterschemata in verständliche Formular-Karten für nicht-technische Prüfer um.
- **Diff-Vorschau vor dem Schreiben**: Zeigt Vorher/Nachher-Änderungen auf Feld- und Zeilenebene, um versehentliches Überschreiben zu verhindern.
- **Prüfbares lokales Signoff-Ledger**: Speichert Freigaben/Ablehnungen samt Payload-SHA-256 in einem lokalen JSON-Ledger und gibt ein einmaliges Signoff-Token zurück.
- **Rein lokale Ausführung**: Keine nativen Abhängigkeiten, keine externen SaaS- oder Netzwerkaufrufe.

## Werkzeuge

| Werkzeug | Risikostufe | Beschreibung |
| --- | --- | --- |
| `form_render_schema` | R0 Lokal nur lesen | Rendert strukturierte Parameterschemata in lesbare Freigabekarten für nicht-technische Nutzer |
| `form_preview_diff` | R0 Lokal nur lesen | Erzeugt Vorher/Nachher-Diff-Vorschauen auf Feld- und Zeilenebene vor Schreibvorgängen |
| `form_record_signoff` | R1 Lokal schreiben | Protokolliert menschliche Entscheidungen samt Payload-SHA-256 im lokalen JSON-Ledger und liefert ein einmaliges Signoff-Token |

## Schnellinstallation

Voraussetzungen: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-hitl-form
```

## Konfiguration

Dieses Plugin ist vollständig ohne Konfiguration einsatzbereit. Es werden weder Konfigurationsschlüssel noch API-Token oder externe Endpunkte benötigt.

## Sicherheit & Datengrenzen

- **Ausführungsisolation**: `Plugin Local-Only` — das Plugin führt keinerlei externe Netzwerk- oder SaaS-Aufrufe aus und speichert das Ledger ausschließlich lokal.
- **Ende-zu-Ende-Datengrenze**: `Egress: Unknown (Host-Managed)` — Modellinferenz und Kontext-Egress werden durch die DSH-Host-Laufzeit gesteuert.
- **Governance-Grenzen**: Selbstfreigaben durch das Modell sind strikt untersagt; das Plugin ersetzt keine Enterprise-IAM- oder OA-Systeme.

## Dokumentation & Lizenz

- Marktbeschreibung (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Marktbeschreibung (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Screenshot-Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: [LICENSE](LICENSE)
