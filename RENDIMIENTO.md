# Informe de rendimiento · Café Origen v0.2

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
| clientesRecurrentes | clientes con más de una compra | O(n²) (peor caso O(n³) por `includes`) | O(n) | Dos ciclos anidados: n(n−1)/2 comparaciones | **513,9 ms** |
| totalCiudadCadena | total de una ciudad con map/filter/map/reduce | O(n) | O(n) | Hasta 4 recorridos (4n → n) y 3 arreglos intermedios | 1,32 ms |
| totalCiudadUnaPasada | total de una ciudad en un solo ciclo | O(n) | O(1) | Un recorrido, sin arreglos intermedios | 0,48 ms |

n = número de ventas, c = ciudades distintas, p = productos distintos.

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
| topProductosPorValor | 0,43 ms | ≈ 43 ms (p no crece: siempre 5 productos) |
| totalCiudadCadena | 1,32 ms | ≈ 132 ms, más la memoria de 3 arreglos de 1.000.000 |
| clientesRecurrentes | 513,9 ms | ≈ 5.139 s ≈ **1 h 26 min**. Con la medición real de 100.000 (69,4 s × 100) da ≈ **1 h 56 min** |

## Riesgos (de mayor a menor)

Criterio: qué tan rápido crece el tiempo y la memoria cuando crecen los datos; a igual complejidad, el que más tarda hoy va primero.

1. **clientesRecurrentes**: O(n²), con riesgo de O(n³) por el `includes`. Pasa de medio segundo a más de una hora. Es el único que no cumple con el marketplace.
2. **totalCiudadCadena**: O(n) en tiempo, pero O(n) en memoria con 3 arreglos intermedios; en un servidor con poca memoria es el siguiente en fallar.
3. **ventasPorCiudadM, totalVendidoM, ventasDelDia**: O(n) en tiempo y O(n) en memoria por sus arreglos intermedios.
4. **totalPorCiudad, unidadesPorProducto, topProductosPorValor**: O(n) en tiempo; su memoria depende de las ciudades y productos distintos, que son pocos.
5. **totalVendido, unidadesVendidas, ventaMayor, ticketPromedio, ventasPorCiudad, totalCiudadUnaPasada**: O(n) en tiempo y O(1) en memoria.
6. **valorVenta**: O(1).

## Plan de optimización (clientesRecurrentes)

- **¿Qué trabajo se repite?** Para cada venta se vuelven a revisar todas las ventas siguientes preguntando "¿este cliente ya apareció?". La misma pregunta se responde una y otra vez recorriendo el arreglo. Además, `recurrentes.includes` recorre otro arreglo para saber si el cliente ya fue agregado.
- **¿Qué información se podría guardar?** Los clientes ya vistos, en una estructura donde preguntar "¿ya lo vi?" cueste O(1) (un `Set`), o la cantidad de compras de cada cliente (un `Map`). Con eso basta un solo recorrido: si el cliente ya estaba en los vistos, es recurrente. El tiempo bajaría de O(n²) a O(n), a cambio de O(n) de memoria.
