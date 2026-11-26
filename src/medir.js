const { generarVentas } = require("./generador");
const f = require("./instrumentadas");

const tabla = [];
for (const n of [100, 1000, 10000, 100000]) {
  const ventas = generarVentas(n);
  const fila = { n };
  for (const nombre of ["primeraVenta", "totalVendido", "ventaMayor", "totalPorCiudad"]) {
    const contador = { ops: 0 };
    f[nombre](ventas, contador);
    fila[nombre] = contador.ops;
  }
  tabla.push(fila);
}
console.table(tabla);
