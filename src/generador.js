const productos = [
  { producto: "Origen Nariño 250 g", precio: 26000 },
  { producto: "Origen Huila 500 g", precio: 42000 },
  { producto: "Origen Sierra 500 g", precio: 45000 },
  { producto: "Prensa francesa", precio: 95000 },
  { producto: "Molino manual", precio: 120000 }
];
const ciudades = ["Medellín", "Bogotá", "Cali", "Pereira"];

const azar = max => Math.floor(Math.random() * max);

function generarVentas(n) {
  const ventas = [];
  const clientes = Math.max(1, Math.floor(n / 3));
  for (let i = 0; i < n; i++) {
    const item = productos[azar(productos.length)];
    const dia = 1 + (i % 30);
    ventas.push({
      id: i + 1,
      fecha: `2026-09-${String(dia).padStart(2, "0")}`,
      cliente: "C" + String(1 + azar(clientes)).padStart(2, "0"),
      producto: item.producto,
      ciudad: ciudades[azar(ciudades.length)],
      cantidad: 1 + azar(5),
      precio: item.precio
    });
  }
  return ventas;
}

module.exports = { generarVentas };
