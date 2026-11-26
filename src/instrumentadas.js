// Versiones que cuentan operaciones: +1 por cada elemento visitado o comparación
const { valorVenta } = require("./analitica");

function primeraVenta(ventas, contador) {
  contador.ops++;
  return ventas[0];
}

function totalVendido(ventas, contador) {
  let total = 0;
  for (const venta of ventas) {
    contador.ops++;
    total += valorVenta(venta);
  }
  return total;
}

function ventaMayor(ventas, contador) {
  let mayor = null;
  for (const venta of ventas) {
    contador.ops++; // visita
    contador.ops++; // comparación
    if (mayor === null || valorVenta(venta) > valorVenta(mayor)) mayor = venta;
  }
  return mayor;
}

function totalPorCiudad(ventas, contador) {
  const grupos = {};
  for (const venta of ventas) {
    contador.ops++;
    const clave = venta.ciudad.trim().toLowerCase();
    grupos[clave] = (grupos[clave] || 0) + valorVenta(venta);
  }
  return grupos;
}

module.exports = { primeraVenta, totalVendido, ventaMayor, totalPorCiudad };
