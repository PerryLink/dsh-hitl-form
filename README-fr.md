<div align="center">

# dsh-hitl-form

**Formulaires d'approbation Human-in-the-Loop et validation de diffs avant écriture pour DSH 0.4.x**

DSH 0.4.x · v0.1.2 · Plugin Local-Only · Zéro Configuration

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-hitl-form` (Cordis ID : `perrylink-hitl-form`) fournit un garde-fou local d'approbation Human-in-the-Loop (HITL) pour les actions d'agent à haut risque. Avant toute écriture, il transforme les schémas de paramètres en cartes lisibles, génère des aperçus de diff par champ et par ligne, puis consigne la décision humaine avec le SHA-256 du payload dans un registre JSON local et délivre un jeton auditable à usage unique.

## Fonctionnalités Clés

- **Cartes d'approbation lisibles** : Traduit des schémas de paramètres structurés en formulaires clairs pour des relecteurs non techniques.
- **Aperçu des diffs avant écriture** : Compare les états avant/après au niveau champ et ligne afin d'éviter les écrasements involontaires.
- **Registre local auditable** : Enregistre les décisions d'approbation ou de rejet avec le SHA-256 du payload dans un registre JSON local et renvoie un jeton à usage unique.
- **Exécution purement locale** : Aucune dépendance native, aucun appel réseau ni SaaS externe.

## Outils

| Outil | Niveau de risque | Description |
| --- | --- | --- |
| `form_render_schema` | R0 Lecture locale | Transforme les schémas de paramètres structurés en cartes de formulaire lisibles pour les utilisateurs non techniques |
| `form_preview_diff` | R0 Lecture locale | Génère des aperçus de diff avant/après par champ et par ligne avant toute écriture |
| `form_record_signoff` | R1 Écriture locale | Enregistre les décisions humaines avec le SHA-256 du payload dans un registre JSON local et renvoie un jeton auditable à usage unique |

## Installation Rapide

Prérequis : DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-hitl-form
```

## Configuration

Ce plugin fonctionne sans aucune configuration. Aucune clé de paramètre, aucun jeton API ni point de terminaison distant n'est requis.

## Sécurité et Limites de Données

- **Isolation d'exécution** : `Plugin Local-Only` — le plugin n'effectue aucun appel réseau ou SaaS externe et conserve le registre uniquement sur le système de fichiers local.
- **Limite de données de bout en bout** : `Egress: Unknown (Host-Managed)` — l'inférence du modèle et la sortie du contexte dépendent de l'hôte DSH.
- **Gouvernance** : L'auto-validation par le modèle est strictement interdite ; ce plugin ne remplace pas un système IAM ou OA d'entreprise.

## Documentation et Licence

- Fiche marché (ZH) : [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Fiche marché (EN) : [docs/MARKET-en.md](docs/MARKET-en.md)
- Storyboard des captures : [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licence : [LICENSE](LICENSE)
