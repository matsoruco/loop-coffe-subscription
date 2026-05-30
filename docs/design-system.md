# Design System — loop landing

> Documento de referencia extraído del look & feel real de la landing principal
> (`app/(landing)/landing.css` + `app/(landing)/layout.tsx`).
> **Fuente de verdad: la landing tal como está hoy.** Este doc solo describe; no cambia código.

La landing vive scopeada bajo `.landing-root` para no contaminar el backoffice. Es un
**tema oscuro/invertido**: fondo azul, texto blanco, acentos en blanco y amarillo manteca.

---

## 1. Color

### Azules (superficies)
| Token | Valor | Uso |
|-------|-------|-----|
| `--bg` | `#2E3DAE` | Fondo base de toda la landing |
| `--bg-2` | `#2530A0` | Navbar (sólido), cards de precio/pasos, chrome del mockup |
| `--surface` | `#3649C0` | Frame del producto, card featured, hover de step-card |
| nav translúcido | `rgba(46, 61, 174, 0.92)` | Navbar sticky con `backdrop-filter: blur(8px)` |

### Texto (blancos sobre azul)
| Token | Valor | Uso |
|-------|-------|-----|
| `--text` | `#FFFFFF` | Texto principal, headings |
| `--text-2` | `rgba(255,255,255,0.75)` | Párrafos, descripciones |
| `--text-3` | `rgba(255,255,255,0.50)` | Texto atenuado, eyebrows, metadatos |
| `--text-4` | `rgba(255,255,255,0.28)` | Captions, detalles muy sutiles |

### Bordes
| Token | Valor | Uso |
|-------|-------|-----|
| `--border` | `rgba(255,255,255,0.15)` | Divisores, bordes de cards/secciones |
| `--border-strong` | `rgba(255,255,255,0.28)` | Bordes de botones, cards de precio |

### Acentos
| Token | Valor | Uso |
|-------|-------|-----|
| `--accent` | `#FFFFFF` | Acento principal (dots, flechas `→`, selección, botón primario) |
| `--accent-butter` | `#FFD166` | Amarillo manteca: badges promo, pills de descuento |
| `--accent-sky` | `rgba(255,255,255,0.10)` | Tinte sutil |
| periwinkle | `#B8C4FF` | Usado en `.steps-sec h2 .amber` (ver inconsistencias) |

### Botón primario (inversión)
- Fondo `#FFFFFF`, texto `#2E3DAE`, hover de fondo `#F0EDE5`.

---

## 2. Tipografía

### Fuentes cargadas (`layout.tsx`)
- **Geist** → `--font-geist`
- **Geist Mono** → `--font-geist-mono`
- **Dancing Script** (700) → `--font-script`

### Familias en uso real (CSS)
- **Headings / cuerpo**: `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`, weight **500**.
- **Mono / labels / eyebrows**: `"Roboto Mono", monospace`, uppercase, letter-spacing amplio.
- **Pricing cards**: usan `var(--font-geist)` / `var(--font-geist-mono)` (excepción al patrón anterior).

> Ver §7 — hay drift entre las fuentes cargadas y las efectivamente aplicadas.

### Escala de tamaños
| Elemento | Tamaño |
|----------|--------|
| Hero h1 | `clamp(40px, 6.5vw, 76px)` · line-height 1.0 · letter-spacing -0.035em |
| Section h2 | `clamp(32px, 4vw, 48px)` · line-height 1.05 · letter-spacing -0.028em |
| Lede (hero) | 17px · line-height 1.6 |
| Body / párrafos | 14–15px · line-height 1.55–1.7 |
| Bullet/step h3 | 19px · weight 500 · letter-spacing -0.015em |
| Precio (amount) | 56px · weight 500 · letter-spacing -0.03em |
| Eyebrow / labels | 11px · uppercase · letter-spacing 0.16–0.18em |
| Mono chico (caps, foot) | 10–11px · uppercase · letter-spacing 0.10–0.14em |

- Base: `font-size: 15px`, `line-height: 1.55`, `letter-spacing: -0.005em`.
- Headings con `text-wrap: balance`; ledes con `text-wrap: pretty`.

---

## 3. Espaciado

### Layout
- `--max: 1200px` (ancho de contenido)
- `--gutter: 48px` (padding lateral) → **22px** en `≤880px`

### Ritmo vertical de secciones
| Sección | Desktop | Mobile (≤880px) |
|---------|---------|-----------------|
| Hero | `100px 0 60px` | `72px 0 40px` |
| Product shot | `56px 0 80px` | `40px 0 64px` |
| Bullets / Pricing / Steps | `80px 0` | `64px 0` |
| Footer | `28px 0` | — |
| Legal page | `80px 0 120px` | — |

### Grids
| Grid | Columnas | Gap |
|------|----------|-----|
| Bullets | `repeat(4, 1fr)` → 1 col | 48px → 36px |
| Pricing | `repeat(3, 1fr)` → 1 col | 20px |
| Steps | `repeat(3, 1fr)` → 1 col | 24px → 20px |

### Padding de componentes
- Card de precio: `36px 32px 30px`
- Step-card: `32px 28px`
- Botón base: `10px 18px` · botón lg: `13px 22px` · ghost: `8px 14px`
- Nav: `16px var(--gutter)`

---

## 4. Radios

| Radio | Uso |
|-------|-----|
| `3px` | marker-highlight, step-num |
| `4px` | badge (borde) |
| `6px` | botones, brand-mark |
| `10px` | cards (precio, pasos), frame del producto |
| `9999px` | badge-promo (pill), dots |
| `50%` | círculos (dots del chrome, eyebrow dot) |

---

## 5. Sombras

| Contexto | Valor |
|----------|-------|
| Frame del producto | `0 30px 60px rgba(0,0,0,0.25), 0 8px 20px rgba(0,0,0,0.15)` |
| Step-card (hover) | `0 12px 24px rgba(0,0,0,0.12)` |
| Card featured | `0 0 0 1px rgba(255,255,255,0.12)` (ring) |
| Badge promo | `0 1px 3px rgba(0,0,0,0.1)` |

---

## 6. Movimiento

- Transición general (links, botones, hovers): **160ms**.
- Step-card hover: **200ms** `cubic-bezier(0.16, 1, 0.3, 1)` + `translateY(-3px)`.
- Flecha de botón (`→`): `translateX(2px)` en hover.
- Navbar: `backdrop-filter: saturate(140%) blur(8px)`.

---

## 7. Inconsistencias observadas (no corregidas)

Documentadas para visibilidad; **no se tocaron** porque el pedido fue solo documentar.

1. **Fuentes mezcladas**: el layout carga Geist/Geist Mono/Dancing Script, pero el grueso del
   CSS usa `-apple-system` y `"Roboto Mono"`. Las cards de precio sí usan `var(--font-geist*)`.
   → La landing renderiza con dos sistemas tipográficos según la sección.
2. **`"Roboto Mono"` no se carga** vía `next/font` → cae al mono del sistema.
3. **Dancing Script** (`--font-script`) se carga pero no se usa en `landing.css`.
4. **`var(--amber)` sin definir** en `.landing-root` (usado en `.price-card .head .badge`):
   no resuelve a ningún valor dentro del scope de la landing.
5. **Clase `.amber` con color periwinkle** `#B8C4FF` en `.steps-sec h2 .amber` — el nombre
   no coincide con el color.
6. **Hex duplicados de tokens existentes**: `#2E3DAE` y `#FFD166` aparecen hardcodeados en
   varios lugares en vez de usar `--bg` / `--accent-butter`.

---

## 8. Reglas de alineación (cómo evitar drift)

Objetivo: que ningún valor viva hardcodeado suelto. Todo color/fuente/medida debe salir de un
**token**. Esto es lo que hay que alinear para no acumular inconsistencias que rompan a futuro.

### Reglas de oro
1. **Cero hex hardcodeado** en componentes o reglas CSS. Siempre `var(--token)`.
2. **Si falta un color, se agrega como token** — nunca se inventa un hex inline.
3. **Una familia tipográfica por rol** (`--font-sans`, `--font-mono`), referida por token en
   todo el CSS. Nada de mezclar `-apple-system` y `var(--font-geist)` según la sección.
4. **El nombre del token/clase debe coincidir con lo que representa** (ej: una clase `.amber`
   no puede ser periwinkle).

### Tokens a definir (hoy faltan)
| Token | Estado actual | Acción |
|-------|---------------|--------|
| `--amber` (en `.landing-root`) | usado en `.badge` pero **sin definir** | definirlo (= `--accent-butter` `#FFD166`, o el valor que se decida) |

### Hex a migrar a token
| Hex hardcodeado | Dónde | Token destino |
|-----------------|-------|---------------|
| `#2E3DAE` | botón primario, highlights, step-num, badges | `var(--bg)` (azul base) |
| `#FFD166` | badge-promo, discount-pill | `var(--accent-butter)` |
| `#FFFFFF` | botón primario, marker-highlight | `var(--accent)` |
| `#F0EDE5` | hover botón primario | token nuevo (`--accent-hover`) si se repite |
| `rgba(46, 61, 174, 0.92)` | navbar | derivar de `--bg` |
| `#FAF8F2` / `#F4F1E7` / `#E8E2D2` | piezas crema (§9) | `--cream` / `--cream-warm` / `--cream-toast` |

### Tipografía a resolver
- Definir `--font-sans` y `--font-mono` como **únicos** tokens tipográficos y usarlos en todo
  el `landing.css`.
- Decidir una sola opción por rol: ¿**Geist** o `-apple-system` para sans? ¿**Geist Mono** o
  `Roboto Mono` para mono? Hoy conviven los dos sistemas.
- `"Roboto Mono"` no se carga vía `next/font` → o se carga, o se reemplaza por `--font-mono`.
- **Dancing Script** se carga pero no se usa: usarlo a propósito o quitar el import.

### Convención cross-superficie (clave a futuro)
Hoy `--bg`, `--text`, `--surface`, etc. **significan cosas distintas** en la landing (azul/blanco)
y en el backoffice (crema/azul). Eso hace frágil compartir piezas.

> **Recomendación:** una capa base de tokens crudos con nombre propio
> (`--cobalt`, `--cream`, `--butter`, …) compartida por ambas superficies, y encima
> alias semánticos por contexto (`--bg`, `--text`) que apunten a esos crudos.
> Así el azul y el cremita se reutilizan entre landing, backoffice y piezas sociales
> sin colisión de significado.

---

## 9. Variante crema — posts e historias

Para **piezas sociales** (posts, historias) algunas composiciones pueden usar el **cremita del
backoffice** en lugar del azul, para variar el tono y dar calidez. Es una variante intencional,
no la base de la landing.

| Token (backoffice) | Valor | Uso en piezas |
|--------------------|-------|---------------|
| crema base | `#FAF8F2` | Fondo principal de la pieza |
| crema cálido | `#F4F1E7` | Superficies/cards sobre el fondo crema |
| crema tostado | `#E8E2D2` | Tinte más marcado, bordes suaves, detalles |

**Cómo combinarlo:**
- Sobre fondo crema, el texto va en **azul** (`#1A237E` tinta del backoffice, o `#2E3DAE`),
  no en blanco — se invierte respecto de la landing.
- El **amarillo manteca `#FFD166`** y el **azul `#2E3DAE`** siguen funcionando como acentos
  sobre crema.
- Pensado para **algunas** piezas, a criterio — no reemplaza el azul como identidad principal.

---

## 10. Resumen rápido (cheat sheet)

```
Azul base      #2E3DAE   (bg)
Azul card      #2530A0   (bg-2)
Azul surface   #3649C0   (surface)
Texto          #FFFFFF / 75% / 50% / 28%
Bordes         white 15% / 28%
Acento         #FFFFFF
Manteca        #FFD166
Tipografía     -apple-system 500  ·  "Roboto Mono" caps
Gutter         48px (22px mobile)
Ancho máx      1200px
Sección        80px vertical
Radios         6px botones · 10px cards · pill badges
Transición     160ms
```
