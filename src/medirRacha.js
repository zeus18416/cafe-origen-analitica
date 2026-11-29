const { ventasDiarias } = require("./ventasDiarias");
const { catalogo } = require("./catalogo");
const a = require("./analitica");

const bruta = a.mejorSemanaBruta(ventasDiarias, 7);
const ventana = a.mejorSemana(ventasDiarias, 7);
console.log("Septiembre bruta:", bruta, "ventana:", ventana,
  bruta.total === ventana.total && bruta.diaInicio === ventana.diaInicio ? "OK" : "DIFERENTE");

const aleatorios = Array.from({ length: 100000 }, () => 200 + Math.floor(Math.random() * 600));
console.time("bruta 100.000 días");
const b = a.mejorSemanaBruta(aleatorios, 7);
console.timeEnd("bruta 100.000 días");
console.time("ventana 100.000 días");
const v = a.mejorSemana(aleatorios, 7);
console.timeEnd("ventana 100.000 días");
console.log("100.000 días:", b.total === v.total && b.diaInicio === v.diaInicio ? "OK" : "DIFERENTE");
console.log("k mayor que los días:", a.mejorSemana(ventasDiarias, 40));

for (const presupuesto of [100000, 140000, 40000]) {
  const par = a.parMasCercano(catalogo, presupuesto);
  console.log(presupuesto, par ? `${par.productos.map(p => p.producto).join(" + ")} = ${par.total}` : null);
}
