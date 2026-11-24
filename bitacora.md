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
