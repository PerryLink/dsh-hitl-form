<div align="center">

# dsh-hitl-form

**Formularios de aprobación Human-in-the-Loop y firma de diffs previos a escritura para DSH 0.4.x**

DSH 0.4.x · v0.1.3 · Plugin Local-Only · Cero Configuración

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-hitl-form` (Cordis ID: `perrylink-hitl-form`) añade una barrera local de aprobación Human-in-the-Loop (HITL) para acciones de agentes de alto riesgo. Antes de ejecutar escrituras, convierte esquemas de parámetros en tarjetas legibles, muestra diffs por campo y línea, y registra decisiones humanas de aprobación o rechazo junto con el SHA-256 del payload en un libro JSON local emitiendo un token auditable de un solo uso.

## Capacidades Principales

- **Tarjetas de aprobación legibles**: Renderiza esquemas de parámetros estructurados en formularios claros para revisores no técnicos.
- **Vista previa de diffs antes de escribir**: Genera comparativas antes/después a nivel de campo y línea para evitar sobrescrituras accidentales.
- **Registro local auditable**: Guarda la decisión humana y el hash SHA-256 del payload en un archivo JSON local y devuelve un token de firma de un solo uso.
- **Ejecución 100 % local**: Sin dependencias nativas ni llamadas a SaaS o redes externas.

## Herramientas

| Herramienta | Nivel de riesgo | Descripción |
| --- | --- | --- |
| `form_render_schema` | R0 Solo lectura local | Renderiza esquemas de parámetros estructurados en tarjetas legibles para usuarios no técnicos |
| `form_preview_diff` | R0 Solo lectura local | Genera vistas previas de diffs antes/después por campo y línea antes de escribir |
| `form_record_signoff` | R1 Escritura local | Registra decisiones humanas con el SHA-256 del payload en un registro JSON local y emite un token auditable de un solo uso |

## Instalación Rápida

Requisitos: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-hitl-form
```

## Configuración

Este plugin funciona sin configuración adicional. No requiere claves de configuración, tokens de API ni endpoints remotos.

## Seguridad y Límites de Datos

- **Aislamiento de ejecución**: `Plugin Local-Only` — el plugin no realiza llamadas de red ni a SaaS externos y guarda el registro únicamente en el sistema de archivos local.
- **Límite de datos de extremo a extremo**: `Egress: Unknown (Host-Managed)` — la inferencia del modelo y la salida de contexto dependen del host DSH.
- **Gobernanza**: Se prohíbe estrictamente la autofirma del modelo; este plugin no sustituye sistemas empresariales IAM ni OA.

## Documentación y Licencia

- Ficha de mercado (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Ficha de mercado (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Guion de capturas: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: [LICENSE](LICENSE)
