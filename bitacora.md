# Bitácora · Café Origen

## MiniReto 1 · Primer tueste

### Diccionario de datos

| Propiedad | Tipo | Significado |
|---|---|---|
| id | number | Identificador único de la venta |
| fecha | string (AAAA-MM-DD) | Día en que se hizo la venta |
| cliente | string | Código del cliente (C01, C02…) |
| producto | string | Nombre del producto vendido |
| ciudad | string | Ciudad donde se vendió |
| cantidad | number | Unidades vendidas |
| precio | number | Precio unitario en pesos |

### Casos borde detectados

1. **Ciudad mal escrita**: la venta 5 tiene `"medellín"` en minúscula. Si se compara directo, Medellín queda partida en dos grupos. **Decisión:** normalizar con `trim().toLowerCase()` antes de comparar o agrupar.
2. **Cantidad en 0**: la venta 8 tiene `cantidad: 0`. Su valor es 0 y no es una venta real. **Decisión:** no se borra del arreglo, pero no cuenta como venta válida en el ticket promedio.
3. **Clientes repetidos**: C01, C02 y C03 aparecen varias veces. Contar ventas no es lo mismo que contar clientes. **Decisión:** cuando se pregunte por clientes se cuentan códigos distintos.
4. **Arreglo vacío**: un día o filtro sin ventas da un arreglo vacío. **Decisión:** las funciones devuelven 0 o `null`, nunca `NaN` ni un error.

## MiniReto 2 · Los números del día

### Plan en pseudocódigo

**valorVenta(venta)**: devolver cantidad × precio.

**totalVendido(ventas)**
```
total ← 0
para cada venta en ventas:
    total ← total + valorVenta(venta)
devolver total
```

**unidadesVendidas(ventas)**
```
unidades ← 0
para cada venta en ventas:
    unidades ← unidades + venta.cantidad
devolver unidades
```

**ventaMayor(ventas)** (patrón máximo)
```
mayor ← null
para cada venta en ventas:
    si mayor es null o valorVenta(venta) > valorVenta(mayor):
        mayor ← venta
devolver mayor
```

**ticketPromedio(ventas)** (acumulador + contador)
```
total ← 0, validas ← 0
para cada venta en ventas:
    si venta.cantidad > 0:
        total ← total + valorVenta(venta)
        validas ← validas + 1
si validas = 0: devolver 0
devolver total / validas
```

**ventasPorCiudad(ventas, ciudad)**
```
buscada ← normalizar(ciudad)
total ← 0
para cada venta en ventas:
    si normalizar(venta.ciudad) = buscada:
        total ← total + valorVenta(venta)
devolver total
```

### Pruebas con tres entradas

| Función | Arreglo completo | Un elemento (venta 1) | Arreglo vacío |
|---|---|---|---|
| totalVendido | 985000 | 84000 | 0 |
| unidadesVendidas | 21 | 2 | 0 |
| ventaMayor | venta 10 (168000) | venta 1 | null |
| ticketPromedio | 89545.45 | 84000 | 0 |
| ventasPorCiudad(…, "Medellín") | 356000 | 84000 | 0 |

### Decisiones con el arreglo vacío

- `totalVendido`, `unidadesVendidas` y `ventasPorCiudad` devuelven **0** (no hay nada que sumar).
- `ventaMayor([])` devuelve **null**, porque no existe un registro que devolver.
- `ticketPromedio([])` devuelve **0**: se revisa que haya ventas válidas antes de dividir, así nunca se divide entre 0 (eso daría `NaN`).

### Traza 1 · ventasPorCiudad(ventas, "Medellín")

| id | ciudad normalizada | ¿coincide? | valor | total |
|---|---|---|---|---|
| 1 | medellín | sí | 84000 | 84000 |
| 2 | bogotá | no | – | 84000 |
| 3 | cali | no | – | 84000 |
| 4 | medellín | sí | 42000 | 126000 |
| 5 | medellín | sí | 135000 | 261000 |
| 6–10 | bogotá / cali / pereira | no | – | 261000 |
| 11 | medellín | sí | 95000 | 356000 |
| 12 | bogotá | no | – | 356000 |

Resultado a mano: **356000**. El programa devuelve **356000**. Incluye la venta 5, escrita como "medellín".

### Traza 2 · ticketPromedio(ventas)

| id | cantidad | ¿válida? | total | validas |
|---|---|---|---|---|
| 1 | 2 | sí | 84000 | 1 |
| 2 | 1 | sí | 110000 | 2 |
| 3 | 1 | sí | 205000 | 3 |
| 4 | 1 | sí | 247000 | 4 |
| 5 | 3 | sí | 382000 | 5 |
| 6 | 2 | sí | 434000 | 6 |
| 7 | 1 | sí | 554000 | 7 |
| 8 | 0 | no | 554000 | 7 |
| 9 | 2 | sí | 644000 | 8 |
| 10 | 4 | sí | 812000 | 9 |
| 11 | 1 | sí | 907000 | 10 |
| 12 | 3 | sí | 985000 | 11 |

985000 / 11 = **89545.45**. El programa devuelve **89545.45**.

## MiniReto 3 · Del ciclo al método

### Las cinco preguntas por función

| Función | ¿Qué recorro? | ¿Qué filtro? | ¿Qué transformo? | ¿Qué acumulo? | ¿Cómo agrupo? |
|---|---|---|---|---|---|
| totalVendidoM | todas las ventas | nada | cada venta en su valor (`map`) | la suma de valores (`reduce`) | no agrupa |
| unidadesVendidasM | todas las ventas | nada | nada | la suma de cantidades (`reduce`) | no agrupa |
| ventasPorCiudadM | todas las ventas | las de la ciudad normalizada (`filter`) | venta → valor | la suma de valores (`reduce`) | no agrupa |
| totalPorCiudad | todas las ventas | nada | la ciudad en su clave normalizada | el valor de cada ciudad | objeto diccionario por ciudad normalizada |
| unidadesPorProducto | todas las ventas | nada | nada | las unidades de cada producto | objeto diccionario por producto |
| topProductosPorValor | todas las ventas y luego los pares de `Object.entries` | solo los primeros k (`slice`) | el diccionario en pares [producto, valor] | el valor de cada producto | por producto; ordena una copia (`[...]`) de mayor a menor |

### Resultado de verificar.js

Todos los pares ciclo/método dan **OK**: totalVendido, unidadesVendidas, ventasPorCiudad en las 4 ciudades y el arreglo vacío.

- totalPorCiudad: Medellín 356000, Bogotá 276000, Cali 185000, Pereira 168000 (4 ciudades, sin duplicados).
- topProductosPorValor(3): Origen Huila 500 g (294000), Origen Sierra 500 g (225000), Prensa francesa (190000).
- `sort` se hace sobre una copia, así que el arreglo `ventas` conserva su orden original (verificado en el script).

## MiniReto 4 · Analítica v0.1

### Error 1 · "Bogotá aparece dos veces"

- **Síntoma:** en el reporte por ciudad, Bogotá sale en dos filas.
- **Entrada que lo produce:** una venta con la ciudad escrita `"Bogotá "` (con espacio al final). En la muestra pasa lo mismo con `"medellín"`.
- **Hipótesis:** la agrupación usa el texto de la ciudad tal cual, y `"Bogotá"` y `"Bogotá "` son claves distintas.
- **Prueba realizada:** agrupé la muestra más una venta extra con `"Bogotá "`, con una versión sin normalizar y con `totalPorCiudad`:
  ```js
  const prueba = [...ventas, { id: 13, fecha: "2026-09-07", cliente: "C09", producto: "Molino manual", ciudad: "Bogotá ", cantidad: 1, precio: 120000 }];
  const ingenuo = v => v.reduce((g, x) => { g[x.ciudad] = (g[x.ciudad] || 0) + x.cantidad * x.precio; return g; }, {});
  ```
  - Sin normalizar: `{ Medellín: 221000, Bogotá: 276000, Cali: 185000, medellín: 135000, Pereira: 168000, "Bogotá ": 120000 }` → 6 grupos, con Bogotá y Medellín duplicadas.
  - `totalPorCiudad`: `{ Medellín: 356000, Bogotá: 396000, Cali: 185000, Pereira: 168000 }` → 4 grupos.
- **Causa:** se comparaba el texto sin limpiar.
- **Corrección:** la clave del grupo se calcula con `trim().toLowerCase()`. Mi versión ya no presenta el error.

### Error 2 · "El ticket promedio da NaN en un día sin ventas"

- **Síntoma:** al filtrar un día sin ventas, el ticket promedio muestra `NaN`.
- **Entrada que lo produce:** `ventasDelDia(ventas, "2026-09-10")`, que devuelve `[]`.
- **Hipótesis:** el promedio divide entre la cantidad de ventas, y con 0 ventas queda `0 / 0`.
- **Prueba realizada:** `totalVendido(dia) / dia.length` da `NaN`; `ticketPromedio(dia)` da `0`.
- **Causa:** `0 / 0` en JavaScript es `NaN`.
- **Corrección:** `ticketPromedio` cuenta las ventas válidas y, si son 0, devuelve 0 antes de dividir. El reporte del día sin ventas muestra todo en $0 y "sin ventas" en la venta mayor.

### Verificación final

`node src/reporte.js` muestra las cuatro secciones y los dos resúmenes por día, sin `NaN`, `undefined` ni grupos duplicados.

## MiniReto 5 · ¿Cuánto cuesta cada reporte?

### Predicción (antes de medir)

Si n se multiplica por 10:
- `primeraVenta`: las operaciones **no cambian** (solo lee la posición 0).
- `totalVendido`: se multiplican por **10** (visita cada venta una vez).
- `ventaMayor`: se multiplican por **10** (visita y compara cada venta una vez, 2 operaciones por venta).
- `totalPorCiudad`: se multiplican por **10** (visita cada venta una vez y la suma a su grupo).

### Resultados de `node src/medir.js`

| n | primeraVenta | totalVendido | ventaMayor | totalPorCiudad |
|---|---|---|---|---|
| 100 | 1 | 100 | 200 | 100 |
| 1.000 | 1 | 1.000 | 2.000 | 1.000 |
| 10.000 | 1 | 10.000 | 20.000 | 10.000 |
| 100.000 | 1 | 100.000 | 200.000 | 100.000 |

### Comparación con la predicción

Se cumplió: cuando n crece 10 veces, las tres funciones lineales hacen 10 veces más operaciones, y `primeraVenta` se queda en 1. `ventaMayor` hace el doble que `totalVendido` (2n), pero crece igual.

### Clasificación Big O

| Función | Big O | Justificación |
|---|---|---|
| primeraVenta | O(1) | Solo accede a `ventas[0]`, sin ciclo. Los números: siempre 1. |
| totalVendido | O(n) | Un `for...of` que visita cada venta una vez. Los números: n operaciones. |
| ventaMayor | O(n) | Un solo ciclo con una comparación por venta: 2n, que se simplifica a O(n). |
| totalPorCiudad | O(n) | Un ciclo; sumar al grupo del objeto es O(1). Los números: n operaciones. |

Ninguna de estas funciones es O(n²): no hay ciclos anidados.

## MiniReto 6 · El reporte que se volvió lento

Con los datos del Día 1, `clientesRecurrentes(ventas)` devuelve `["C01", "C02", "C03"]` ✔.

### Traza con 5 ventas (clientes C01, C02, C01, C03, C02)

| i | se compara con j = | comparaciones |
|---|---|---|
| 0 (C01) | 1, 2, 3, 4 | 4 (en j=2 encuentra C01 → recurrente) |
| 1 (C02) | 2, 3, 4 | 3 (en j=4 encuentra C02 → recurrente) |
| 2 (C01) | 3, 4 | 2 |
| 3 (C03) | 4 | 1 |
| 4 (C02) | – | 0 |

Total: 4 + 3 + 2 + 1 = **10 comparaciones**. Con n ventas: (n − 1) + (n − 2) + … + 1 = **n(n − 1) / 2**, que crece como n².

### Tiempos medidos (`node src/medirRecurrentes.js`)

| n | tiempo | factor respecto al anterior |
|---|---|---|
| 1.000 | 6,0 ms | – |
| 2.000 | 17,3 ms | ×2,9 |
| 4.000 | 83,6 ms | ×4,8 |
| 8.000 | 373,7 ms | ×4,5 |
| 16.000 | 1.094 ms | ×2,9 |
| 32.000 | 4.624 ms | ×4,2 |
| 100.000 | 69.391 ms (1 min 9 s) | – |

### Análisis

Cuando n se duplica, el tiempo se multiplica **aproximadamente por 4** (entre ×2,9 y ×4,8; con tamaños pequeños el ruido del equipo pesa más). Eso es lo que predice O(n²): (2n)² = 4n².

### Estimaciones a partir de las mediciones

- **100.000 ventas:** desde 32.000 (4,6 s): (100.000 / 32.000)² ≈ 9,8 → 4,6 s × 9,8 ≈ **45 s**. Como era menos de 2 minutos, lo ejecuté: tardó **69 s** (el mismo orden de magnitud; el costo extra de `includes` y del equipo lo hacen algo mayor).
- **1.000.000 de ventas:** desde la medición real de 100.000 (69,4 s): (1.000.000 / 100.000)² = 100 → 69,4 s × 100 ≈ **6.940 s ≈ 1 hora y 56 minutos**.

### Costo oculto: `recurrentes.includes`

`includes` también recorre un arreglo: revisa uno por uno los clientes ya guardados. Gracias al `&&`, solo se ejecuta cuando los dos clientes coinciden, pero en el peor caso (muchos pares iguales y muchos recurrentes ya guardados, hasta n/2) cada una de las n²/2 comparaciones podría recorrer hasta n/2 elementos. El peor caso deja de ser O(n²) y llega a **O(n³)**.

### Conclusión para la gerente

El reporte de clientes recurrentes compara cada venta con todas las demás, una por una. Si el número de ventas se duplica, el trabajo no se duplica: se cuadruplica. Con las ventas de hoy tarda menos de un segundo, pero con 100.000 ventas ya tarda más de un minuto, y con un millón tardaría casi dos horas. No es un problema del computador sino de la forma en que se hace la búsqueda, y se puede corregir.

## MiniReto 7 · Tiempo, memoria y cadenas de métodos

### Comprobación con 10.000 ventas generadas

| Ciudad | totalCiudadCadena | totalCiudadUnaPasada | ¿Iguales? |
|---|---|---|---|
| Medellín | 495008000 | 495008000 | sí |
| Cali | 493648000 | 493648000 | sí |

### Recorridos y arreglos intermedios

| Versión | Recorridos completos | Arreglos nuevos | Tiempo | Espacio extra |
|---|---|---|---|---|
| totalCiudadCadena | 4 en el peor caso (`map`, `filter`, `map`, `reduce`) | 3 (copia normalizada, filtrado, valores) | O(n) | O(n) |
| totalCiudadUnaPasada | 1 (`for...of`) | 0 (solo la variable `total`) | O(n) | O(1) |

### ¿Por qué las dos son O(n) en tiempo?

La cadena hace como máximo 4n operaciones (n por cada método). En Big O se eliminan las constantes porque solo interesa cómo crece el trabajo cuando crece n: si n se duplica, tanto n como 4n se duplican. Por eso **O(4n) se simplifica a O(n)**. La diferencia de 4 a 1 es real en segundos, pero no cambia la forma en que crece.

### Complejidad espacial del motor

| Función | Espacio extra | Por qué |
|---|---|---|
| valorVenta | O(1) | Solo multiplica |
| totalVendido, unidadesVendidas, ventaMayor, ticketPromedio, ventasPorCiudad | O(1) | Unas pocas variables, sin importar n |
| totalVendidoM | O(n) | `map` crea un arreglo de n valores antes del `reduce` |
| unidadesVendidasM | O(1) | `reduce` directo, sin arreglo intermedio |
| ventasPorCiudadM | O(n) | `filter` crea un arreglo que, en el peor caso, tiene las n ventas |
| totalPorCiudad | O(c), c = ciudades distintas; O(n) en el peor caso | El objeto guarda un grupo por ciudad distinta |
| unidadesPorProducto | O(p); O(n) en el peor caso | Un grupo por producto distinto |
| topProductosPorValor | O(p); O(n) en el peor caso | Diccionario por producto, más la copia de `Object.entries` para ordenar |
| ventasDelDia | O(n) | `filter` puede devolver todas las ventas |
| clientesRecurrentes | O(n) | El arreglo `recurrentes` puede llegar a n/2 clientes |
| totalCiudadCadena | O(n) | 3 arreglos intermedios de hasta n elementos |
| totalCiudadUnaPasada | O(1) | Solo la variable `total` |

### Decisión

Dejo **`totalCiudadUnaPasada`** como versión oficial. La cadena se lee muy bien, pero recorre los datos hasta 4 veces y crea 3 arreglos del tamaño de los datos. El marketplace correrá el motor en un servidor con memoria limitada, y la versión de una pasada usa memoria O(1) y sigue siendo fácil de leer: un ciclo, una condición y un acumulador.

## MiniReto 8 · Analítica v0.2

Creé `RENDIMIENTO.md` con la tabla de las 16 funciones del motor (tiempo, espacio, justificación y medición con 10.000 ventas), la proyección para 1.000.000 de ventas, los riesgos y el plan de optimización de `clientesRecurrentes`.

### Revisión de un compañero

- **Revisor:** Samuel Alexander
- **Observación 1:** `clientesRecurrentes` quedó exportada y fuera del reporte, así que cualquiera que lea el módulo puede elegirla creyendo que da lo mismo, y con un millón de ventas son casi dos horas sin timeout. Sugiere renombrar las versiones de fuerza bruta a `clientesRecurrentesBruto` y `comboRegaloBruto`, o moverlas a `src/legacy/`.
- **Observación 2:** `RENDIMIENTO.md` no traduce la columna de espacio a megabytes, y la proyección dice que `topProductosPorValor` siempre ve cinco productos cuando el catálogo tiene ocho y el generador cinco. Pide unificar el generador con el catálogo y cuantificar la memoria.
- **Observación 3 (menor):** `normalizar` no quita tildes, así que "Medellin" y "Medellín" quedan en grupos distintos con datos reales.

**Respuesta a la observación 1:** tiene razón: la función más lenta del motor no se usa en ningún flujo y el nombre no lo advertía. La renombré a `clientesRecurrentesBruto` y actualicé `medirRecurrentes.js` y `compararVersiones.js`; `comboRegaloBruto` ya seguía la convención. No la moví a `src/legacy/` porque los scripts de medición la necesitan para la comparación antes/después. Además, cada versión de fuerza bruta (`clientesRecurrentesBruto`, `comboRegaloBruto`, `mejorSemanaBruta`) tiene ahora un comentario con su complejidad y la versión que la reemplaza.

**Respuesta a la observación 2:** aceptada. El generador ahora importa `catalogo` y sortea entre los ocho productos, y en `RENDIMIENTO.md` se corrigió la nota de `topProductosPorValor`. Agregué la sección "Memoria medida con 1.000.000 de ventas": el arreglo ocupa unos 140 MB y `totalCiudadCadena` suma unos 110 MB más por sus arreglos intermedios, mientras que la versión de una pasada no agrega memoria.

**Respuesta a la observación 3:** corregido: `normalizar` aplica `normalize("NFD")` y quita los diacríticos. Con los datos del Día 1 no cambia ningún resultado, y `node src/verificar.js` sigue en "OK" en todos los pares.

**Verificación después de los cambios:** `node src/reporte.js`, `node src/reporte.js 100000`, `node src/verificar.js` y los scripts de medición corren sin errores. Ninguna función del reporte final es O(n²).

## MiniReto 9 · Clientes recurrentes en tiempo lineal

### Método de resolución

1. **Entender.** Entrada: arreglo de ventas, cada una con `cliente`. Salida: arreglo con los códigos de los clientes que aparecen más de una vez, sin repetir. Restricción: menos de 1 segundo con 100.000 ventas. El orden no importa.
2. **Ejemplos y casos borde.**
   - Datos del Día 1 → `C01, C02, C03`.
   - `[]` → `[]`.
   - Todas las ventas del mismo cliente → `[ese cliente]`.
   - Todos los clientes distintos → `[]`.
   - Un cliente con 3 compras debe salir una sola vez.
3. **Fuerza bruta.** Comparar cada venta con todas las siguientes (la versión original): O(n²) en tiempo, más el `includes`.
4. **Optimizar.** El trabajo repetido es volver a buscar si un cliente ya apareció. Guardar los vistos en un `Set` hace que esa pregunta cueste O(1). Otra forma: contar compras por cliente en un `Map`.
5. **Implementar.**
   - `clientesRecurrentesSet`: un Set `vistos` y un Set `recurrentes`. Si el cliente ya estaba en vistos, va a recurrentes; si no, se agrega a vistos.
   - `comprasPorCliente`: un Map cliente → número de compras. `clientesRecurrentesMap` se queda con los que tienen más de 1.
6. **Probar.** `node src/medirRecurrentes.js` compara las tres versiones con los resultados ordenados: **OK** con los datos del Día 1 (3 clientes) y **OK** con 5.000 ventas generadas (1.322 clientes).

### Tabla de tiempos

| n | original O(n²) | Set O(n) | Map O(n) |
|---|---|---|---|
| 1.000 | 4,3 ms | 0,19 ms | 0,07 ms |
| 10.000 | 544,4 ms | 1,46 ms | 1,06 ms |
| 100.000 | 69.391 ms (medido en el MiniReto 6) | 25,0 ms | 8,3 ms |

De 10.000 a 100.000, la original multiplica su tiempo por ~127 (cuadrática), mientras Set y Map lo multiplican por ~8–17 (lineal). Las dos versiones nuevas procesan 100.000 ventas en mucho menos de 1 segundo.

### Intercambio tiempo/memoria

La versión nueva gana tiempo a cambio de memoria: los Set (o el Map) guardan un registro por cliente distinto. En el peor caso (todos los clientes distintos) son n entradas, o sea **O(n) de memoria extra**. La original casi no usaba memoria (solo el arreglo de recurrentes), pero tardaba O(n²). Para el marketplace conviene pagar esa memoria: con 100.000 ventas son unos pocos MB y el tiempo baja de más de un minuto a milisegundos.

## MiniReto 10 · Combos de regalo y frecuencias

### comboRegalo

- **Fuerza bruta (`comboRegaloBruto`)**: dos ciclos anidados que prueban todos los pares, n(n−1)/2 → **O(n²)**.
- **Optimizada (`comboRegalo`)**: un `Map` precio → producto. Para cada producto se pregunta si ya apareció su complemento (`valor − precio`). Un solo recorrido → **O(n)** en tiempo y O(n) en memoria.

Pruebas:

| Valor | Resultado (bruta y optimizada) |
|---|---|
| 87.000 | Origen Huila 500 g + Origen Sierra 500 g |
| 61.000 | Origen Nariño 250 g + Taza de cerámica |
| 10.000 | null (no existe combinación) |

### Traza de `comboRegalo(catalogo, 87000)`

| Producto | Precio | Complemento (87.000 − precio) | ¿Está en el Map? | Map después |
|---|---|---|---|---|
| Origen Nariño 250 g | 26.000 | 61.000 | no | {26000} |
| Origen Huila 500 g | 42.000 | 45.000 | no | {26000, 42000} |
| Origen Sierra 500 g | 45.000 | 42.000 | **sí** → Origen Huila 500 g | se devuelve el par |

Se detiene en el tercer producto: `[Origen Huila 500 g, Origen Sierra 500 g]`.

### productoEstrellaPorCiudad

Un `Map` por ciudad (normalizada) que cuenta cuántas veces aparece cada producto en sus ventas; mientras cuenta, guarda el más frecuente. Resultado con los datos del Día 1:

| Ciudad | Producto estrella | Veces |
|---|---|---|
| Medellín | Origen Huila 500 g | 2 |
| Bogotá | Origen Nariño 250 g | 3 |
| Cali | Prensa francesa | 1 |
| Pereira | Origen Huila 500 g | 1 |

**Regla de desempate:** si dos productos tienen el mismo número de apariciones, gana el que llegó primero a ese número, en el orden de las ventas. Solo se reemplaza la estrella cuando otro producto la supera (`>`), no cuando la iguala. Por eso en Cali, donde Prensa francesa, Origen Huila 500 g y Origen Sierra 500 g aparecen una vez cada uno, gana Prensa francesa (venta 3, la primera). Con `[]` devuelve `{}`.

### primerClienteUnico

Dos recorridos y un Map: el primero cuenta las compras de cada cliente (`comprasPorCliente`) y el segundo recorre las ventas en orden y devuelve el primer cliente con exactamente 1 compra. Con los datos del Día 1 devuelve **C04** (C01, C02 y C03 compran varias veces). Con `[]` devuelve `null`.

### Complejidad

| Función | Tiempo | Justificación |
|---|---|---|
| comboRegalo | O(n) | Un recorrido; `has`, `get` y `set` del Map son O(1) |
| productoEstrellaPorCiudad | O(n) | Un recorrido; cada conteo y comparación es O(1) |
| primerClienteUnico | O(n) | Dos recorridos (2n → n), con búsquedas O(1) en el Map |

## MiniReto 11 · La mejor racha y el presupuesto exacto

### mejorSemana

- **Fuerza bruta (`mejorSemanaBruta`)**: suma desde cero cada bloque de k días. Hay n − k + 1 bloques de k sumas → **O(n·k)**, que con k cercano a n/2 llega a O(n²).
- **Ventana deslizante (`mejorSemana`)**: suma la primera ventana una vez y luego, en cada paso, suma el día que entra y resta el que sale → **O(n)**.

**Primeras tres posiciones de la ventana (k = 7):**

```
Días:      1    2    3    4    5    6    7    8    9   ...
         [320  410  280  390  510  620  700] 300  290       total = 3230
          320 [410  280  390  510  620  700  300] 290       3230 − 320 + 300 = 3210
          320  410 [280  390  510  620  700  300  290]      3210 − 410 + 290 = 3090
```

**Resultado de septiembre:** la mejor semana empieza el **día 24** (días 24 a 30) con un total de **3.670** (miles de pesos). La fuerza bruta y la ventana coinciden ✔.

**100.000 días al azar:** las dos versiones coinciden ✔. Tiempos: bruta 1,87 ms y ventana 0,77 ms. Con k = 7 la diferencia es pequeña porque k es fijo; con ventanas más grandes la fuerza bruta crece con k y la ventana no.

**Caso borde:** si k es mayor que el número de días (o ≤ 0), las dos devuelven `null`.

### parMasCercano

Ordena una copia de los precios del catálogo de menor a mayor y pone un puntero en cada extremo. Si la suma cabe en el presupuesto, se guarda si es la mejor y se mueve `izq` a la derecha (para probar una suma mayor). Si se pasa, se mueve `der` a la izquierda (para probar una suma menor). Nunca acepta una suma mayor al presupuesto.

| Presupuesto | Resultado |
|---|---|
| 100.000 | Filtros de papel x100 + Origen Huila 1 kg = 97.000 |
| 140.000 | Origen Sierra 500 g + Prensa francesa = 140.000 |
| 40.000 | null (los dos más baratos suman 44.000) |

**Traza para 100.000** (precios ordenados: 18, 26, 35, 42, 45, 79, 95, 120 mil):

| izq | der | suma | ¿≤ 100.000? | Acción y motivo |
|---|---|---|---|---|
| 18.000 | 120.000 | 138.000 | no | se pasa → `der--` para bajar la suma |
| 18.000 | 95.000 | 113.000 | no | se pasa → `der--` |
| 18.000 | 79.000 | 97.000 | sí | mejor = 97.000 → `izq++` para intentar subir la suma |
| 26.000 | 79.000 | 105.000 | no | se pasa → `der--` |
| 26.000 | 45.000 | 71.000 | sí | no supera 97.000 → `izq++` |
| 35.000 | 45.000 | 80.000 | sí | no supera → `izq++` |
| 42.000 | 45.000 | 87.000 | sí | no supera → `izq++` |
| – | – | – | – | `izq` alcanza a `der`: termina |

### Complejidad

| Función | Tiempo | Justificación |
|---|---|---|
| mejorSemanaBruta | O(n·k) | Para cada inicio suma k días |
| mejorSemana | O(n) | Una suma inicial de k y luego un paso O(1) por día: k + (n − k) = n |
| parMasCercano | O(n log n) | Ordenar cuesta O(n log n); los dos punteros son O(n). Domina el ordenamiento |

## MiniReto 12 · Analítica Café Origen v1.0

- `src/reporte.js` usa las versiones optimizadas y agrega 5 secciones nuevas: clientes recurrentes, producto estrella por ciudad, combo de regalo, cliente para cupón y mejor semana.
- `node src/reporte.js 100000` genera 100.000 ventas y muestra todo en unos 100 ms, sin `NaN` ni `undefined`.
- `RENDIMIENTO.md` tiene las complejidades de todas las funciones y la comparación v0.1 vs. v1.0 con mediciones reales: con 100.000 ventas, de 1 minuto sin optimizar a 71 ms.
- README convertido en documentación del producto.

## Cierre de la semana

| MiniReto | Qué construí | Estrategia |
|---|---|---|
| 1. Primer tueste | Arreglo de 12 ventas, exploración y diccionario de datos | Mirar los datos antes de programar; detectar casos borde |
| 2. Los números del día | Indicadores con `for...of` | Patrones contador, acumulador y máximo; normalización |
| 3. Del ciclo al método | Versiones con métodos, agrupaciones y top k | `map`/`filter`/`reduce`, objetos como diccionario, `sort` sobre copia |
| 4. Analítica v0.1 | Primer reporte por consola | Depuración: síntoma, hipótesis, prueba, causa, corrección |
| 5. ¿Cuánto cuesta cada reporte? | Generador y contador de operaciones | Medir el crecimiento del trabajo: O(1) vs. O(n) |
| 6. El reporte que se volvió lento | Diagnóstico de clientes recurrentes | Tiempos que se multiplican ×4 al duplicar n: O(n²) |
| 7. Tiempo, memoria y cadenas | Cadena de métodos vs. una pasada | Complejidad espacial; O(4n) = O(n) |
| 8. Analítica v0.2 | RENDIMIENTO.md | Riesgos ordenados y plan de optimización |
| 9. Clientes recurrentes lineal | Versiones con Set y con Map | Guardar lo ya visto para no buscarlo de nuevo: O(n²) → O(n) |
| 10. Combos y frecuencias | Combo regalo, producto estrella, cliente único | Map de complementos y conteo de frecuencias |
| 11. Mejor racha y presupuesto | Mejor semana y par por presupuesto | Ventana deslizante y dos punteros sobre datos ordenados |
| 12. Analítica v1.0 | Reporte final, comparación y documentación | Integrar solo versiones O(n) o mejores |

## Ajustes finales después de la revisión

- Además de lo que respondí a Samuel en el MiniReto 8, `totalPorCiudad`, `unidadesPorProducto`, `topProductosPorValor` y `productoEstrellaPorCiudad` ahora agrupan en un `Map` y devuelven un objeto con `Object.fromEntries`. Así, una ciudad o un producto llamado `constructor` o `__proto__` ya no choca con propiedades heredadas de los objetos (lo probé con esos nombres).
