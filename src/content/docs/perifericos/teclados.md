---
title: Teclados magnéticos
description: Qué significa cada especificación de un teclado HE o TMR — actuación, rapid trigger, polling rate, keycaps y tamaños.
---

![Teclado](/img/teclados/keyboard.webp#fondo-claro,pequena)

Guía sobre teclados magnéticos, actualizada a **28/11/2025**. La tabla con los
modelos concretos está en [la comparativa](/perifericos/teclados-comparativa/).

## HE (Hall Effect) y TMR

Las dos son tecnologías magnéticas: un teclado etiquetado como **HE** o **TMR**
es un teclado magnético.

- **Hall Effect** mide los cambios en el campo magnético que produce un imán
  dentro del switch. Al bajar la tecla, la distancia entre imán y sensor varía y
  el teclado detecta ese cambio en tiempo real.
- **TMR** (resistencia magneto-túnel) es la evolución moderna. Usa un sensor
  cuya resistencia eléctrica cambia según la orientación del campo magnético.

![Switch magnético](/img/teclados/magnetic-switch.webp)

La consecuencia práctica de ambas: como la posición de la tecla se conoce de
forma continua —y no como un simple «pulsada / no pulsada»—, se puede elegir a
qué profundidad se activa, y activarla varias veces sin soltarla del todo.

## Actuation point

Es la distancia que debe recorrer la tecla para activarse y enviar la señal.
Cuanto menor, más rápido responde el teclado.

![Puntos de actuación ajustables](/img/teclados/adjustable-actuation-points.webp)

:::caution
No confundirlo con el Rapid Trigger. El punto de actuación define **dónde** se
activa la tecla; el rapid trigger define **cuándo se puede volver a activar**.
:::

## Rapid Trigger

Permite que la tecla se reactive sin tener que volver al punto inicial. En un
teclado mecánico clásico hay que soltar la tecla por encima del punto de reset;
con rapid trigger basta con levantarla unas décimas de milímetro.

![Rapid trigger](/img/teclados/rapid-trigger.gif)

## Polling Rate

Frecuencia con la que el teclado envía información al PC, en Hz. Valores más
altos reducen la latencia y hacen que las pulsaciones se registren antes.

| Polling rate | Intervalo entre reportes |
| --- | --- |
| 1 kHz | 1 ms |
| 8 kHz | 0,125 ms |
| 16 kHz | 0,0625 ms |
| 32 kHz | 0,03125 ms |

## Keycap Material

El material de la tecla. Los dos habituales son **ABS** (acrilonitrilo butadieno
estireno) y **PBT** (tereftalato de polibutileno). De los dos, PBT es el mejor:
más resistente al desgaste y no adquiere brillo con el uso.

![PBT](/img/teclados/pbt.webp)

## Keycap Method

El método de fabricación de la leyenda de la tecla. Los más comunes son
**Double-Shot**, **Dye-Sub** y **Pad Printing**. Double-shot es el más duradero:
usa dos capas moldeadas juntas para formar la tecla y su letra, así que la
leyenda no puede borrarse porque es parte de la pieza.

![Double-shot](/img/teclados/double-shot-keycaps.jpg)

## Keycap Profile

La forma y altura de las teclas, incluyendo inclinación y curvatura de cada
fila. Afecta a la ergonomía, la comodidad y la sensación al escribir.

![Perfiles de keycap](/img/teclados/keycap-profiles.jpg)

## Size

El tamaño se expresa en porcentaje: el 100 % es el teclado tradicional completo.
A partir de ahí, cada formato sacrifica una parte.

![Tamaños de teclado](/img/teclados/sizes.jpg)

### TKL (tenkeyless)

Teclado sin bloque numérico. Es el 80 %.

![TKL](/img/teclados/tkl.jpg)

## Hot-Swappable

Permite cambiar los switches sin soldar: se extraen y se colocan otros, sin
herramientas ni modificaciones.

![Hot-swap](/img/teclados/hot-swappable.webp)

:::note
En muchos teclados magnéticos el hot-swap solo funciona **con switches de la
propia marca**, porque el sensor está calibrado para un imán concreto. Está
indicado en las notas de [la comparativa](/perifericos/teclados-comparativa/).
:::

## Software type

Si la configuración se hace desde una web o desde una aplicación de escritorio.
Lo bueno del software web es que no hay que instalar nada, y funciona igual en
cualquier equipo.
