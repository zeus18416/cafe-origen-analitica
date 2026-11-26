const { ventas } = require("./datos");
const { generarVentas } = require("./generador");
const { clientesRecurrentes } = require("./analitica");

console.log("Con los datos del Día 1:", clientesRecurrentes(ventas));

const tamanios = process.argv.slice(2).map(Number);
for (const n of tamanios.length ? tamanios : [1000, 2000, 4000, 8000, 16000]) {
  const datos = generarVentas(n);
  console.time(`n = ${n}`);
  clientesRecurrentes(datos);
  console.timeEnd(`n = ${n}`);
}
