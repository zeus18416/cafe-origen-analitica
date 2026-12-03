const { generarVentas } = require("./generador");
const { catalogo } = require("./catalogo");
const { ventasDiarias } = require("./ventasDiarias");
const a = require("./analitica");

// Secciones del reporte v0.1
function reporteV01(ventas) {
  a.totalVendido(ventas); a.unidadesVendidas(ventas); a.ticketPromedio(ventas); a.ventaMayor(ventas);
  a.totalPorCiudad(ventas); a.unidadesPorProducto(ventas); a.topProductosPorValor(ventas, 3);
  a.ventasDelDia(ventas, "2026-09-03");
}

// Mismas preguntas del reporte final, resueltas sin optimizar (como estaba el motor antes del Día 3)
function reporteSinOptimizar(ventas) {
  reporteV01(ventas);
  a.clientesRecurrentesBruto(ventas);
  a.comboRegaloBruto(catalogo, 87000);
  a.mejorSemanaBruta(ventasDiarias, 7);
}

// Reporte v1.0 con las versiones optimizadas
function reporteV10(ventas) {
  reporteV01(ventas);
  a.clientesRecurrentesSet(ventas);
  a.productoEstrellaPorCiudad(ventas);
  a.comboRegalo(catalogo, 87000);
  a.primerClienteUnico(ventas);
  a.mejorSemana(ventasDiarias, 7);
}

for (const n of [10000, 100000]) {
  const ventas = generarVentas(n);
  for (const [nombre, reporte] of [["v0.1", reporteV01], ["sin optimizar", reporteSinOptimizar], ["v1.0", reporteV10]]) {
    console.time(`${nombre} n = ${n}`);
    reporte(ventas);
    console.timeEnd(`${nombre} n = ${n}`);
  }
}
