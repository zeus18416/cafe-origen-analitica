const { ventas } = require("./datos");
const { generarVentas } = require("./generador");
const a = require("./analitica");

const versiones = {
  original: a.clientesRecurrentesBruto,
  set: a.clientesRecurrentesSet,
  map: a.clientesRecurrentesMap
};
const ordenado = lista => [...lista].sort().join(",");

// Verificación: las tres versiones deben devolver los mismos clientes
const generadas = generarVentas(5000);
for (const [nombre, datos] of [["Día 1", ventas], ["5.000 generadas", generadas]]) {
  const resultados = Object.values(versiones).map(f => ordenado(f(datos)));
  const iguales = resultados.every(r => r === resultados[0]);
  console.log(`${nombre}: ${iguales ? "OK" : "DIFERENTE"} (${a.clientesRecurrentesSet(datos).length} clientes)`);
}
console.log("Día 1:", a.clientesRecurrentesSet(ventas));

// Tiempos. La original solo hasta 16.000 (más allá tarda demasiado)
const tamanios = process.argv.slice(2).map(Number);
for (const n of tamanios.length ? tamanios : [1000, 10000, 100000]) {
  const datos = generarVentas(n);
  for (const [nombre, f] of Object.entries(versiones)) {
    if (nombre === "original" && n > 16000) continue;
    console.time(`${nombre} n = ${n}`);
    f(datos);
    console.timeEnd(`${nombre} n = ${n}`);
  }
}
