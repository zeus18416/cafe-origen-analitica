const { ventas } = require("./datos");
const a = require("./analitica");

const pesos = valor => "$" + valor.toLocaleString("es-CO");
const linea = (etiqueta, valor) => console.log(`  ${etiqueta.padEnd(28)}${valor}`);
const titulo = texto => console.log(`\n=== ${texto} ===`);

function resumen(datos) {
  const mayor = a.ventaMayor(datos);
  linea("Total vendido:", pesos(a.totalVendido(datos)));
  linea("Unidades vendidas:", a.unidadesVendidas(datos));
  linea("Ticket promedio:", pesos(Math.round(a.ticketPromedio(datos))));
  linea("Venta mayor:", mayor ? `#${mayor.id} ${mayor.producto} (${pesos(a.valorVenta(mayor))})` : "sin ventas");
}

console.log("REPORTE CAFÉ ORIGEN · v0.1");

titulo("Resumen general");
resumen(ventas);

titulo("Ventas por ciudad");
for (const [ciudad, total] of Object.entries(a.totalPorCiudad(ventas))) {
  linea(ciudad, pesos(total));
}

titulo("Unidades por producto");
for (const [producto, unidades] of Object.entries(a.unidadesPorProducto(ventas))) {
  linea(producto, unidades);
}

titulo("Top 3 de productos por valor");
a.topProductosPorValor(ventas, 3).forEach((p, i) => linea(`${i + 1}. ${p.producto}`, pesos(p.valor)));

titulo("Resumen del día 2026-09-03 (con ventas)");
resumen(a.ventasDelDia(ventas, "2026-09-03"));

titulo("Resumen del día 2026-09-10 (sin ventas)");
resumen(a.ventasDelDia(ventas, "2026-09-10"));
