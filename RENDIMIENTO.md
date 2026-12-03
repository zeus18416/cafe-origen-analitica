# Informe de rendimiento · Café Origen v1.0

Mediciones hechas con `generarVentas(10000)` en Node.js. Los tiempos son de una ejecución, en milisegundos; las operaciones vienen de `src/medir.js`.

## Complejidad de cada función

| Función | Qué hace | Tiempo | Espacio | Justificación | Medido con 10.000 ventas |
|---|---|---|---|---|---|
| valorVenta | cantidad × precio de una venta | O(1) | O(1) | Una multiplicación, sin ciclos | 0,002 ms |
| totalVendido | suma el valor de todas las ventas | O(n) | O(1) | Un `for...of` y un acumulador | 10.000 ops · 0,64 ms |
| unidadesVendidas | suma las cantidades | O(n) | O(1) | Un `for...of` y un acumulador | 0,20 ms |
| ventaMayor | venta de mayor valor | O(n) | O(1) | Un ciclo con una comparación por venta (2n) | 20.000 ops · 0,17 ms |
| ticketPromedio | promedio de las ventas válidas | O(n) | O(1) | Un ciclo con acumulador y contador | 0,15 ms |
| ventasPorCiudad | total de una ciudad | O(n) | O(1) | Un ciclo con normalización O(1) por venta | 0,45 ms |
| totalVendidoM | totalVendido con `map` + `reduce` | O(n) | O(n) | 2 recorridos (2n → n) y un arreglo intermedio | 0,23 ms |
| unidadesVendidasM | unidades con `reduce` | O(n) | O(1) | Un recorrido sin arreglo intermedio | 0,12 ms |
| ventasPorCiudadM | ventasPorCiudad con `filter` + `reduce` | O(n) | O(n) | 2 recorridos y el arreglo filtrado | 0,49 ms |
| totalPorCiudad | total agrupado por ciudad | O(n) | O(c) ≤ O(n) | Un recorrido; sumar a un objeto es O(1) | 10.000 ops · 1,62 ms |
| unidadesPorProducto | unidades agrupadas por producto | O(n) | O(p) ≤ O(n) | Un recorrido con diccionario | 0,38 ms |
| topProductosPorValor | k productos con más valor | O(n + p log p) | O(p) | Un recorrido para agrupar más el `sort` de p productos distintos | 0,43 ms |
| ventasDelDia | ventas de una fecha | O(n) | O(n) | `filter` revisa todas y puede devolver todas | 0,18 ms |
| clientesRecurrentesBruto | clientes con más de una compra | O(n²) (peor caso O(n³) por `includes`) | O(n) | Dos ciclos anidados: n(n−1)/2 comparaciones | **513,9 ms** |
| totalCiudadCadena | total de una ciudad con map/filter/map/reduce | O(n) | O(n) | Hasta 4 recorridos (4n → n) y 3 arreglos intermedios | 1,32 ms |
| totalCiudadUnaPasada | total de una ciudad en un solo ciclo | O(n) | O(1) | Un recorrido, sin arreglos intermedios | 0,48 ms |
| clientesRecurrentesSet | clientes recurrentes con dos Set | O(n) | O(n) | Un recorrido; `has` y `add` son O(1) | 1,46 ms |
| comprasPorCliente | Map cliente → número de compras | O(n) | O(n) | Un recorrido con `get`/`set` O(1) | ≈ 1 ms |
| clientesRecurrentesMap | recurrentes a partir de comprasPorCliente | O(n) | O(n) | Un recorrido de ventas y otro de clientes | 1,06 ms |
| comboRegaloBruto | par de productos que suma un valor, probando todos los pares | O(m²) | O(1) | Dos ciclos anidados sobre el catálogo (m productos) | < 0,1 ms (m = 8) |
| comboRegalo | par que suma un valor con Map de complementos | O(m) | O(m) | Un recorrido del catálogo | < 0,1 ms (m = 8) |
| productoEstrellaPorCiudad | producto más frecuente de cada ciudad | O(n) | O(c·p) | Un recorrido con un Map de conteo por ciudad | incluido en el reporte v1.0 |
| primerClienteUnico | primer cliente con una sola compra | O(n) | O(n) | Dos recorridos con un Map | incluido en el reporte v1.0 |
| mejorSemanaBruta | mejor bloque de k días sumando cada bloque | O(d·k) | O(1) | Para cada inicio suma k días | 1,87 ms con 100.000 días |
| mejorSemana | mejor bloque de k días con ventana deslizante | O(d) | O(1) | Un paso O(1) por día | 0,77 ms con 100.000 días |
| parMasCercano | dos productos con la mayor suma sin pasar el presupuesto | O(m log m) | O(m) | Ordenar una copia domina; los dos punteros son O(m) | < 0,1 ms (m = 8) |

n = número de ventas, c = ciudades distintas, p = productos distintos, m = productos del catálogo, d = días.

## Proyección para 1.000.000 de ventas

Las funciones O(n) multiplican su tiempo por 100 al pasar de 10.000 a 1.000.000 ventas. Las O(n²) lo multiplican por 100² = 10.000.

| Función | Medido con 10.000 | Proyección con 1.000.000 |
|---|---|---|
| totalVendido | 0,64 ms | ≈ 64 ms |
| ventaMayor | 0,17 ms | ≈ 17 ms |
| ticketPromedio | 0,15 ms | ≈ 15 ms |
| ventasPorCiudad / totalCiudadUnaPasada | 0,45–0,48 ms | ≈ 48 ms |
| totalPorCiudad | 1,62 ms | ≈ 162 ms |
| unidadesPorProducto | 0,38 ms | ≈ 38 ms |
| topProductosPorValor | 0,43 ms | ≈ 43 ms (p no crece: como máximo los 8 productos del catálogo) |
| totalCiudadCadena | 1,32 ms | ≈ 132 ms, más la memoria de 3 arreglos de 1.000.000 |
| clientesRecurrentesBruto | 513,9 ms | ≈ 5.139 s ≈ **1 h 26 min**. Con la medición real de 100.000 (69,4 s × 100) da ≈ **1 h 56 min** |

## Memoria medida con 1.000.000 de ventas

Medido con `process.memoryUsage().heapUsed` en Node.js (ejecutado con `--expose-gc` para limpiar la memoria antes de cada lectura), con `generarVentas(1000000)`:

| Qué se mide | Memoria aproximada |
|---|---|
| El arreglo de 1.000.000 de ventas (la base) | ≈ 140 MB |
| `totalCiudadCadena`: copia normalizada con spread + arreglo filtrado + arreglo de valores | ≈ 110 MB adicionales (≈ 0,8 veces la base; pico ≈ 250 MB) |
| `totalCiudadUnaPasada`, `totalPorCiudad` | prácticamente 0 MB adicionales |
| `comprasPorCliente` (Map con ≈ 317.000 clientes distintos) | ≈ 14 MB adicionales |

Así, el O(n) de memoria de la cadena se traduce en cerca de 110 MB extra por cada millón de ventas, algo que se puede comparar con la RAM del servidor del marketplace. La versión de una pasada no agrega memoria.

## Riesgos (de mayor a menor)

Criterio: qué tan rápido crece el tiempo y la memoria cuando crecen los datos; a igual complejidad, el que más tarda hoy va primero.

1. **clientesRecurrentesBruto**: O(n²), con riesgo de O(n³) por el `includes`. Pasa de medio segundo a más de una hora. Es el único que no cumple con el marketplace.
2. **totalCiudadCadena**: O(n) en tiempo, pero O(n) en memoria con 3 arreglos intermedios; en un servidor con poca memoria es el siguiente en fallar.
3. **ventasPorCiudadM, totalVendidoM, ventasDelDia**: O(n) en tiempo y O(n) en memoria por sus arreglos intermedios.
4. **totalPorCiudad, unidadesPorProducto, topProductosPorValor**: O(n) en tiempo; su memoria depende de las ciudades y productos distintos, que son pocos.
5. **totalVendido, unidadesVendidas, ventaMayor, ticketPromedio, ventasPorCiudad, totalCiudadUnaPasada**: O(n) en tiempo y O(1) en memoria.
6. **valorVenta**: O(1).

## Plan de optimización (clientesRecurrentesBruto)

- **¿Qué trabajo se repite?** Para cada venta se vuelven a revisar todas las ventas siguientes preguntando "¿este cliente ya apareció?". La misma pregunta se responde una y otra vez recorriendo el arreglo. Además, `recurrentes.includes` recorre otro arreglo para saber si el cliente ya fue agregado.
- **¿Qué información se podría guardar?** Los clientes ya vistos, en una estructura donde preguntar "¿ya lo vi?" cueste O(1) (un `Set`), o la cantidad de compras de cada cliente (un `Map`). Con eso basta un solo recorrido: si el cliente ya estaba en los vistos, es recurrente. El tiempo bajaría de O(n²) a O(n), a cambio de O(n) de memoria.

## Comparación v0.1 vs. v1.0

Medido con `node src/compararVersiones.js`, con las mismas ventas generadas para cada tamaño:

- **v0.1**: las secciones del primer reporte.
- **Sin optimizar**: las mismas preguntas del reporte final resueltas como estaba el motor antes del Día 3 (clientes recurrentes O(n²), combo por fuerza bruta, semana por fuerza bruta).
- **v1.0**: el reporte final con las versiones optimizadas.

| n | v0.1 | sin optimizar | v1.0 |
|---|---|---|---|
| 10.000 | 6,5 ms | 505,5 ms | 8,0 ms |
| 100.000 | 35,6 ms | 60.319 ms (1 min) | 70,7 ms |

Con 100.000 ventas, responder todas las preguntas pasa de **1 minuto a 71 ms** (unas 850 veces más rápido). La v1.0 responde 5 preguntas más que la v0.1 y sigue en el mismo orden de tiempo, porque todas sus funciones son O(n) o mejores. `node src/reporte.js 100000` imprime el reporte completo en unos 100 ms.

Ninguna función del reporte final es O(n²). Las versiones O(n²) (`clientesRecurrentesBruto`, `comboRegaloBruto`) quedan en el motor solo para comparar.
