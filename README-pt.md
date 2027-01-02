<div align="center">

# dsh-hitl-form

**Formulários de aprovação Human-in-the-Loop e assinatura de diffs pré-gravação para DSH 0.4.x**

DSH 0.4.x · v0.1.3 · Plugin Local-Only · Zero Configuração

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-hitl-form` (Cordis ID: `perrylink-hitl-form`) oferece uma camada local de aprovação Human-in-the-Loop (HITL) para ações de agentes de alto risco. Antes de qualquer gravação, transforma esquemas de parâmetros em cartões legíveis, gera prévias de diff por campo e linha, e registra aprovações ou rejeições humanas com o hash SHA-256 do payload em um livro-razão JSON local, emitindo um token auditável de uso único.

## Principais Recursos

- **Formulários de aprovação legíveis**: Converte esquemas estruturados em cartões claros para revisores não técnicos.
- **Prévia de diff antes da gravação**: Exibe alterações antes/depois por campo e linha para evitar sobrescritas acidentais.
- **Registro local auditável**: Grava decisões humanas e o SHA-256 do payload em um registro JSON local e retorna um token de uso único.
- **Execução estritamente local**: Sem dependências nativas e sem chamadas de rede ou SaaS externos.

## Ferramentas

| Ferramenta | Nível de risco | Descrição |
| --- | --- | --- |
| `form_render_schema` | R0 Somente leitura local | Renderiza esquemas de parâmetros estruturados em cartões de formulário legíveis para usuários não técnicos |
| `form_preview_diff` | R0 Somente leitura local | Gera prévias de diff antes/depois por campo e linha antes de gravar |
| `form_record_signoff` | R1 Gravação local | Registra decisões humanas com o SHA-256 do payload em um registro JSON local e retorna um token auditável de uso único |

## Instalação Rápida

Requisitos: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-hitl-form
```

## Configuração

Este plugin é de configuração zero e funciona imediatamente após a instalação, sem exigir chaves de configuração, tokens de API ou endpoints remotos.

## Segurança e Limites de Dados

- **Isolamento de execução**: `Plugin Local-Only` — o plugin não realiza chamadas externas de rede ou SaaS e mantém o registro exclusivamente no sistema de arquivos local.
- **Limite de dados ponta a ponta**: `Egress: Unknown (Host-Managed)` — a inferência do modelo e o tráfego de contexto são gerenciados pelo host DSH.
- **Governança**: A autoassinatura pelo modelo é estritamente proibida; este plugin não substitui sistemas corporativos de IAM ou OA.

## Documentação e Licença

- Ficha de mercado (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Ficha de mercado (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Roteiro de capturas: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licença: [LICENSE](LICENSE)
