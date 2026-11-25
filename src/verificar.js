const { ventas } = require("./datos");
const a = require("./analitica");

function comparar(nombre, conCiclo, conMetodo) {
  const resultado = conCiclo === conMetodo ? "OK" : "DIFERENTE";
  console.log(`${nombre}: ${conCiclo} vs ${conMetodo} -> ${resultado}`);
}

const copia = ventas.map(v => v.id).join(",");

comparar("totalVendido", a.totalVendido(ventas), a.totalVendidoM(ventas));
comparar("unidadesVendidas", a.unidadesVendidas(ventas), a.unidadesVendidasM(ventas));
for (const ciudad of ["Medellín", "Bogotá", "Cali", "Pereira"]) {
  comparar(`ventasPorCiudad(${ciudad})`, a.ventasPorCiudad(ventas, ciudad), a.ventasPorCiudadM(ventas, ciudad));
}
comparar("totalVendido([])", a.totalVendido([]), a.totalVendidoM([]));

console.log("totalPorCiudad:", a.totalPorCiudad(ventas));
console.log("unidadesPorProducto:", a.unidadesPorProducto(ventas));
console.log("topProductosPorValor(3):", a.topProductosPorValor(ventas, 3));

const orden = ventas.map(v => v.id).join(",") === copia ? "OK" : "DIFERENTE";
console.log("Orden original de ventas se conserva ->", orden);
