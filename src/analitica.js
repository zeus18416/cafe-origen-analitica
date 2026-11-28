// Funciones de análisis del motor de Café Origen

function normalizar(texto) {
  return texto.trim().toLowerCase();
}

function valorVenta(venta) {
  return venta.cantidad * venta.precio;
}

function totalVendido(ventas) {
  let total = 0;
  for (const venta of ventas) {
    total += valorVenta(venta);
  }
  return total;
}

function unidadesVendidas(ventas) {
  let unidades = 0;
  for (const venta of ventas) {
    unidades += venta.cantidad;
  }
  return unidades;
}

// Con el arreglo vacío no hay registro que devolver: devuelve null
function ventaMayor(ventas) {
  let mayor = null;
  for (const venta of ventas) {
    if (mayor === null || valorVenta(venta) > valorVenta(mayor)) {
      mayor = venta;
    }
  }
  return mayor;
}

// Solo cuentan las ventas con cantidad mayor que 0; sin ventas válidas devuelve 0
function ticketPromedio(ventas) {
  let total = 0;
  let validas = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      total += valorVenta(venta);
      validas++;
    }
  }
  if (validas === 0) return 0;
  return total / validas;
}

function ventasPorCiudad(ventas, ciudad) {
  const buscada = normalizar(ciudad);
  let total = 0;
  for (const venta of ventas) {
    if (normalizar(venta.ciudad) === buscada) {
      total += valorVenta(venta);
    }
  }
  return total;
}

// Versiones con métodos de arreglo

function totalVendidoM(ventas) {
  return ventas.map(valorVenta).reduce((suma, valor) => suma + valor, 0);
}

function unidadesVendidasM(ventas) {
  return ventas.reduce((suma, venta) => suma + venta.cantidad, 0);
}

function ventasPorCiudadM(ventas, ciudad) {
  const buscada = normalizar(ciudad);
  return ventas
    .filter(venta => normalizar(venta.ciudad) === buscada)
    .reduce((suma, venta) => suma + valorVenta(venta), 0);
}

// Agrupa por ciudad normalizada; muestra el nombre como aparece la primera vez
function totalPorCiudad(ventas) {
  const nombres = {};
  return ventas.reduce((grupos, venta) => {
    const clave = normalizar(venta.ciudad);
    if (!(clave in nombres)) nombres[clave] = venta.ciudad.trim();
    const nombre = nombres[clave];
    grupos[nombre] = (grupos[nombre] || 0) + valorVenta(venta);
    return grupos;
  }, {});
}

function unidadesPorProducto(ventas) {
  return ventas.reduce((grupos, venta) => {
    grupos[venta.producto] = (grupos[venta.producto] || 0) + venta.cantidad;
    return grupos;
  }, {});
}

function topProductosPorValor(ventas, k) {
  const valores = ventas.reduce((grupos, venta) => {
    grupos[venta.producto] = (grupos[venta.producto] || 0) + valorVenta(venta);
    return grupos;
  }, {});
  return [...Object.entries(valores)]
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([producto, valor]) => ({ producto, valor }));
}

function ventasDelDia(ventas, fecha) {
  return ventas.filter(venta => venta.fecha === fecha);
}

function clientesRecurrentes(ventas) {
  const recurrentes = [];
  for (let i = 0; i < ventas.length; i++) {
    for (let j = i + 1; j < ventas.length; j++) {
      if (ventas[i].cliente === ventas[j].cliente &&
          !recurrentes.includes(ventas[i].cliente)) {
        recurrentes.push(ventas[i].cliente);
      }
    }
  }
  return recurrentes;
}

// 4 recorridos y 3 arreglos intermedios
function totalCiudadCadena(ventas, ciudad) {
  const buscada = normalizar(ciudad);
  return ventas
    .map(venta => ({ ...venta, ciudad: normalizar(venta.ciudad) }))
    .filter(venta => venta.ciudad === buscada)
    .map(valorVenta)
    .reduce((suma, valor) => suma + valor, 0);
}

// 1 recorrido y ningún arreglo intermedio
function totalCiudadUnaPasada(ventas, ciudad) {
  const buscada = normalizar(ciudad);
  let total = 0;
  for (const venta of ventas) {
    if (normalizar(venta.ciudad) === buscada) total += valorVenta(venta);
  }
  return total;
}

function clientesRecurrentesSet(ventas) {
  const vistos = new Set();
  const recurrentes = new Set();
  for (const venta of ventas) {
    if (vistos.has(venta.cliente)) recurrentes.add(venta.cliente);
    else vistos.add(venta.cliente);
  }
  return [...recurrentes];
}

function comprasPorCliente(ventas) {
  const compras = new Map();
  for (const venta of ventas) {
    compras.set(venta.cliente, (compras.get(venta.cliente) || 0) + 1);
  }
  return compras;
}

function clientesRecurrentesMap(ventas) {
  const recurrentes = [];
  for (const [cliente, cantidad] of comprasPorCliente(ventas)) {
    if (cantidad > 1) recurrentes.push(cliente);
  }
  return recurrentes;
}

module.exports = {
  valorVenta,
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  ventasPorCiudad,
  totalVendidoM,
  unidadesVendidasM,
  ventasPorCiudadM,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  ventasDelDia,
  clientesRecurrentes,
  totalCiudadCadena,
  totalCiudadUnaPasada,
  clientesRecurrentesSet,
  comprasPorCliente,
  clientesRecurrentesMap
};
