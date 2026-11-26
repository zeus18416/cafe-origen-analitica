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
