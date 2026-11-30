const datos = require("./datos");
const { generarVentas } = require("./generador");
const { catalogo } = require("./catalogo");
const { ventasDiarias } = require("./ventasDiarias");
const a = require("./analitica");

// node src/reporte.js          -> datos reales del Día 1
// node src/reporte.js 100000   -> 100.000 ventas generadas
const n = Number(process.argv[2]);
const ventas = n > 0 ? generarVentas(n) : datos.ventas;
const inicio = Date.now();

const pesos = valor => "$" + valor.toLocaleString("es-CO");
const linea = (etiqueta, valor) => console.log(`  ${etiqueta.padEnd(30)}${valor}`);
const titulo = texto => console.log(`\n=== ${texto} ===`);

function resumen(lista) {
  const mayor = a.ventaMayor(lista);
  linea("Total vendido:", pesos(a.totalVendido(lista)));
  linea("Unidades vendidas:", a.unidadesVendidas(lista));
  linea("Ticket promedio:", pesos(Math.round(a.ticketPromedio(lista))));
  linea("Venta mayor:", mayor ? `#${mayor.id} ${mayor.producto} (${pesos(a.valorVenta(mayor))})` : "sin ventas");
}

console.log(`REPORTE CAFÉ ORIGEN · v1.0 (${n > 0 ? `${n} ventas generadas` : "datos reales"})`);

titulo("Resumen general");
resumen(ventas);

titulo("Ventas por ciudad");
for (const [ciudad, total] of Object.entries(a.totalPorCiudad(ventas))) linea(ciudad, pesos(total));

titulo("Unidades por producto");
for (const [producto, unidades] of Object.entries(a.unidadesPorProducto(ventas))) linea(producto, unidades);

titulo("Top 3 de productos por valor");
a.topProductosPorValor(ventas, 3).forEach((p, i) => linea(`${i + 1}. ${p.producto}`, pesos(p.valor)));

titulo("Resumen del día 2026-09-03");
resumen(a.ventasDelDia(ventas, "2026-09-03"));

titulo("Resumen de un día sin ventas (2026-10-01)");
resumen(a.ventasDelDia(ventas, "2026-10-01"));

titulo("Clientes recurrentes");
const recurrentes = a.clientesRecurrentesSet(ventas);
linea("Cantidad:", recurrentes.length);
linea("Primeros:", recurrentes.slice(0, 10).join(", ") || "ninguno");

titulo("Producto estrella por ciudad");
for (const [ciudad, estrella] of Object.entries(a.productoEstrellaPorCiudad(ventas))) {
  linea(ciudad, `${estrella.producto} (${estrella.veces} ventas)`);
}

titulo("Combo de regalo sugerido ($87.000)");
const combo = a.comboRegalo(catalogo, 87000);
linea("Combo:", combo ? combo.map(p => p.producto).join(" + ") : "no hay combinación");

titulo("Cliente para cupón de regreso");
linea("Primer cliente con 1 compra:", a.primerClienteUnico(ventas) || "ninguno");

titulo("Mejor semana de septiembre");
const semana = a.mejorSemana(ventasDiarias, 7);
linea("Inicia el día:", semana.diaInicio);
linea("Total (miles de pesos):", semana.total);

console.log(`\nReporte generado en ${Date.now() - inicio} ms`);
