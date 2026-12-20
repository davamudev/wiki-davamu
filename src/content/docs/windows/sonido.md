---
title: Sonido y DAC
description: Configuración del DAC en el equipo de escritorio, ajuste a ajuste y qué hace cada uno.
---

![Windows 11](/img/windows/windows11.png)

## Configuración del DAC

Ajustes con los que está configurado el DAC. El firmware de referencia es el
**M79**.

| Ajuste | Valor | Qué hace |
| --- | --- | --- |
| `48K` | `80` | Frecuencia de muestreo |
| `GAIN` | `L` | Ganancia de salida. Según impedancia de los auriculares |
| `OUT` | `PO` | Usa la salida frontal de auriculares del DAC |
| `SAM` | `OS` | Activa el sobremuestreo |
| `DSD` | `D2P` | Modo de reproducción DSD |
| `UAC` | `2` | USB Audio Class 2 |
| `LCD-b` | `1` | Brillo de la pantalla |
| `LCD-T` | `30` | La pantalla se apaga a los 30 minutos |
| `RGB-M` | `1` | Color rojo en el logo |
| `RGB-P` | `N` | El logo no parpadea |
| `RGB-b` | `1` | Brillo del logo |
| `IDLE` | `Y` | Modo de ahorro si no se reproduce nada en 30 minutos |

### Elegir la ganancia

`GAIN` va según la impedancia de los auriculares: a más impedancia, más ganancia
hace falta.

| Valor | Para qué auriculares |
| --- | --- |
| `L` | In-ear |
| `M` | De diadema comunes |
| `H` | De estudio |

:::caution
Subir la ganancia por encima de lo que pide el auricular no mejora el sonido:
solo reduce el margen del control de volumen y añade ruido de fondo. Empieza por
`L` y sube solo si te quedas corto de volumen.
:::
