# Changelog

Todos los cambios notables de **Power Diagram** se documentan en este archivo siguiendo el formato [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Versionado Semántico](https://semver.org/lang/es/).

## [1.0.1] - 2026-12-10

### Corregido
- Actualizada la versión mostrada dentro del acuerdo de licencia del instalador (`INSTALLER_EULA.txt`) para reflejar correctamente la versión en curso en lugar de `0.1.0`.

### Mejorado
- Añadidos gráficos de marca oficiales (`nsis-sidebar.bmp`, `nsis-header.bmp`, `wix-dialog.bmp`, `wix-banner.bmp`) e icono `icon.ico` en los instaladores de Windows (NSIS `.exe` y WiX `.msi`).

## [1.0.0] - 2026-12-07

### Añadido
- **Lienzo ERD interactivo:** tablas con colores personalizables, notas, columnas con `PK`/`FK`/`UQ`/`NN`/`AI`, edición visual de relaciones (`1:1`, `1:N`, `N:1`, `N:M`, `ON DELETE` / `ON UPDATE`), nodos `TableGroup`, `Enum` y `Note`, Snap-to-Grid, auto-ordenamiento ELK configurable, búsqueda rápida (`Ctrl+K`) e historial de deshacer/rehacer (`Ctrl+Z` / `Ctrl+Y`).
- **Editor DBML inteligente (`dbmlv2`):** modo de lenguaje DBML nativo en CodeMirror 6 con resaltado léxico, plegado de bloques, autocompletado contextual (`tabla.columna`, tipos SQL y `Enums`), linter en vivo con `@dbml/core`, salto directo a la línea de error y formateador no destructivo (`Shift+Alt+F`).
- **Atajos de teclado globales:** soporte para `Ctrl+S`, `Ctrl+N`, `Ctrl+B`, `Ctrl+0`, `Ctrl+Shift+L`, `Ctrl+E`, `Ctrl+I`, `Ctrl+D`, `Ctrl+K`, `Ctrl+Z` / `Ctrl+Y` y `Shift+Alt+F`.
- **Intercambio SQL y exportación de imágenes:** importación y exportación DDL para PostgreSQL, MySQL, SQLite y SQL Server con sanitizador automático de dumps; exportación de diagramas en PNG (hasta 4K), SVG y copia al portapapeles.
- **Diccionario de Datos:** generación automática con vista previa en vivo y exportación a Markdown (`.md`), HTML autónomo (`.html`) e impresión/PDF.
- **Dashboard y portabilidad:** vistas Cuadrícula/Lista/Tabla, conteo de tablas, fecha de última edición, duplicación de diagramas, filtro por motor, ordenamiento persistente y respaldos portátiles `.pdiag.json` y `.dbml`.
- **Calidad, seguridad y CI:** suite de pruebas unitarias con Vitest, política CSP estricta offline-first en Tauri v2, soporte bilingüe (`es`/`en`), temas Claro/Oscuro/Sistema con 9 colores de acento y workflow CI en GitHub Actions.

### Cambiado
- Identificador de aplicación actualizado a `app.power-diagram` para que el directorio local de configuración lleve el nombre del proyecto (manteniendo limpieza de instalaciones previas en el instalador NSIS de Windows).
