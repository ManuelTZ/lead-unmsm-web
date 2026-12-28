# 04 — Sistema visual

La fuente de verdad es `src/styles/global.css`. La razón de cada elección está en ADR-037.

## Idea

Una cinta, seis hilos: cada pilar tiene un hilo con color propio (`src/lib/strands.ts`). Es el único recurso expresivo; todo lo demás se mantiene quieto.

## Color

| Token         | Valor     | Uso                                                |
| ------------- | --------- | -------------------------------------------------- |
| `--carbon`    | `#1B191C` | Fondo                                              |
| `--graphite`  | `#272428` | Imágenes sin cargar, monogramas y avisos           |
| `--line`      | `#4A454C` | Separadores y borde de botones                     |
| `--mist`      | `#C2BAC3` | Texto secundario                                   |
| `--rose`      | `#EE3F78` | Acción principal, fechas y página actual           |
| `--rose-soft` | `#FF94B5` | Texto rosa pequeño y estados al pasar el cursor    |
| `--petal`     | `#FFD9E4` | Campo de contacto y participación, con texto tinta |

Los colores de los hilos son para trazos e iconos, no para texto pequeño.

## Tipografía

Archivo variable, alojada en el sitio. Títulos anchos (`font-stretch: 116%`) y texto en ancho normal. Los títulos usan mayúscula inicial, sin rótulos encima.

## Formas y composición

- Botones de extremos redondos, como el trazo del logo. Imágenes y campos, rectos.
- Contenido alineado a la izquierda; `.split` pone el título a un lado y el contenido al otro.
- Los eventos son filas de agenda con la fecha destacada, no tarjetas.

## Movimiento

Solo se anima la cinta al abrir Inicio. Las demás transiciones responden a una acción y respetan `prefers-reduced-motion`.
