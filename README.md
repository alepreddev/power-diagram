# Power Diagram

**ERD Studio & SQL Architect — Aplicación de escritorio 100 % offline-first para diseñar diagramas entidad-relación (ERD), editar esquemas DBML y generar scripts SQL nativos.**

Construido con **Tauri v2**, **React 19**, **TypeScript**, **React Flow**, **CodeMirror 6**, **ELK.js** y **SQLite local**.

---

## Características principales

### Lienzo visual interactivo (ERD)
- **Edición bidireccional DBML ↔ Lienzo:** cualquier cambio en el código DBML se refleja al instante en el lienzo y viceversa.
- **Tablas ricas y personalizables:** colores de cabecera, notas descriptivas, claves primarias (`PK`), autoincremento (`AI`), `NOT NULL`, `UNIQUE`, índices y edición visual completa.
- **Relaciones visuales configurables:** creación por arrastre de handles y modal de edición de cardinalidad (`1:1`, `1:N`, `N:1`, `N:M`) y reglas referenciales (`ON DELETE` / `ON UPDATE`).
- **Organización avanzada:** soporte nativo para `TableGroup`, `Enum` y `Note` (notas adhesivas), **Snap-to-Grid**, **Auto-Ordenar con ELK** (dirección horizontal/vertical y espaciado configurable), búsqueda rápida (`Ctrl+K`) e historial **Deshacer / Rehacer** (`Ctrl+Z` / `Ctrl+Y`).

### Editor DBML inteligente (`dbmlv2`)
- **Resaltado léxico nativo DBML** y plegado de bloques `{ ... }`.
- **Autocompletado contextual:** snippets de bloques raíz, atributos `[pk, not null, unique, note, ref, delete, update]`, tipos SQL + `Enums` definidos en el diagrama y referencias dinámicas `tabla.columna`.
- **Linter en vivo y salto directo al error:** subrayado de errores sintácticos con `@dbml/core` y banner interactivo que lleva el cursor a la línea exacta.
- **Formateador no destructivo (`Shift+Alt+F`):** normaliza indentación, bloques y relaciones preservando comentarios y cadenas multilínea `'''`.

### Intercambio SQL, Exportación y Documentación
- **Importación y exportación SQL nativa:** soporte para **PostgreSQL**, **MySQL**, **SQLite** y **SQL Server (MSSQL)**, además de **JSON Schema**, con sanitizador automático para dumps reales (`pg_dump`, `mysqldump`, SSMS, `.dump`).
- **Exportación de imágenes de alta calidad:** PNG (hasta 4K con supersampling), SVG vectorial y copia directa al portapapeles.
- **Diccionario de Datos (`Ctrl+D`):** generación automática con vista previa en vivo y exportación a **Markdown (`.md`)**, **HTML autónomo (`.html`)** e **Imprimir / Guardar como PDF**.
- **Respaldos portátiles:** exportación e importación completa en `.pdiag.json` (esquema + posiciones exactas del lienzo) y archivos `.dbml`.

### Dashboard y Experiencia de Usuario
- Vistas de **Cuadrícula**, **Lista** y **Tabla** con conteo de tablas, fecha de última edición, duplicación en un clic, búsqueda, filtro por motor y ordenamiento persistente.
- **Privacidad total:** sin cuentas, sin telemetría y con política **CSP estricta offline-first**; todo se almacena localmente en SQLite (`erd_studio.db`).
- **Personalización:** tema Claro / Oscuro / Sistema, 9 colores de acento dinámicos y soporte bilingüe (**Español / English**).

---

## Atajos de teclado

| Atajo | Acción |
| :--- | :--- |
| `Ctrl + S` | Guardar cambios en SQLite |
| `Ctrl + N` | Crear nueva tabla visualmente |
| `Ctrl + K` | Búsqueda rápida en el lienzo (tablas, columnas, enums, notas) |
| `Ctrl + B` | Mostrar u ocultar el panel del editor DBML |
| `Ctrl + 0` | Centrar vista en todo el diagrama |
| `Ctrl + Shift + L` | Auto-ordenar tablas con ELK |
| `Ctrl + E` / `Ctrl + I` | Abrir Exportar SQL / Importar SQL |
| `Ctrl + D` | Abrir Diccionario de Datos |
| `Shift + Alt + F` | Formatear código DBML |
| `Ctrl + Z` / `Ctrl + Y` | Deshacer / Rehacer cambios |

---

## Desarrollo local

### Requisitos previos
- **Node.js** 22+ y **pnpm** 12+
- **Rust** (toolchain estable) y dependencias de sistema de [Tauri v2](https://v2.tauri.app/start/prerequisites/)

### Comandos

```bash
# Instalar dependencias
pnpm install

# Ejecutar en modo desarrollo (Tauri + Vite)
pnpm tauri dev

# Ejecutar pruebas unitarias (Vitest)
pnpm test

# Compilar frontend (TypeScript + Vite)
pnpm run build

# Compilar instalador nativo de producción
pnpm tauri build
```

---

## Privacidad y Licencia

- **Privacidad:** consulta [PRIVACY.md](./PRIVACY.md) — 100 % local y sin telemetría.
- **Licencia:** distribuido bajo licencia [MIT](./LICENSE). Consulta [THIRD_PARTY_LICENSES.txt](./THIRD_PARTY_LICENSES.txt) para las atribuciones de dependencias de terceros.
