// Funciones de análisis del motor de Café Origen

// Quita espacios sobrantes, mayúsculas y tildes: "Medellin" y " medellín " quedan iguales
function normalizar(texto) {
  return texto.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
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
// Los grupos se arman en un Map (una ciudad o producto llamado "constructor" o
// "__proto__" no choca con propiedades heredadas) y se devuelven como objeto
function totalPorCiudad(ventas) {
  const nombres = new Map(); // ciudad normalizada -> nombre como aparece primero
  const grupos = ventas.reduce((grupos, venta) => {
    const clave = normalizar(venta.ciudad);
    if (!nombres.has(clave)) nombres.set(clave, venta.ciudad.trim());
    const nombre = nombres.get(clave);
    grupos.set(nombre, (grupos.get(nombre) || 0) + valorVenta(venta));
    return grupos;
  }, new Map());
  return Object.fromEntries(grupos);
}

function unidadesPorProducto(ventas) {
  const grupos = ventas.reduce((grupos, venta) => {
    grupos.set(venta.producto, (grupos.get(venta.producto) || 0) + venta.cantidad);
    return grupos;
  }, new Map());
  return Object.fromEntries(grupos);
}

function topProductosPorValor(ventas, k) {
  const valores = ventas.reduce((grupos, venta) => {
    grupos.set(venta.producto, (grupos.get(venta.producto) || 0) + valorVenta(venta));
    return grupos;
  }, new Map());
  return [...valores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([producto, valor]) => ({ producto, valor }));
}

function ventasDelDia(ventas, fecha) {
  return ventas.filter(venta => venta.fecha === fecha);
}

// Fuerza bruta (versión original del MiniReto 6): O(n²), peor caso O(n³) por el includes.
// Reemplazada por clientesRecurrentesSet / clientesRecurrentesMap, O(n). Solo para comparar.
function clientesRecurrentesBruto(ventas) {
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

// Fuerza bruta: prueba todos los pares, O(n²).
// Reemplazada por comboRegalo (Map de complementos), O(n). Solo para comparar.
function comboRegaloBruto(catalogo, valor) {
  for (let i = 0; i < catalogo.length; i++) {
    for (let j = i + 1; j < catalogo.length; j++) {
      if (catalogo[i].precio + catalogo[j].precio === valor) return [catalogo[i], catalogo[j]];
    }
  }
  return null;
}

// Complementos con Map: un solo recorrido, O(n)
function comboRegalo(catalogo, valor) {
  const vistos = new Map(); // precio -> producto
  for (const item of catalogo) {
    const complemento = valor - item.precio;
    if (vistos.has(complemento)) return [vistos.get(complemento), item];
    vistos.set(item.precio, item);
  }
  return null;
}

// Desempate: gana el producto que llegó primero al conteo máximo
function productoEstrellaPorCiudad(ventas) {
  const conteos = new Map(); // ciudad -> Map(producto -> veces)
  const nombres = new Map(); // ciudad normalizada -> nombre como aparece primero
  const estrellas = new Map(); // ciudad -> { producto, veces }
  for (const venta of ventas) {
    const clave = normalizar(venta.ciudad);
    if (!nombres.has(clave)) nombres.set(clave, venta.ciudad.trim());
    const ciudad = nombres.get(clave);
    if (!conteos.has(ciudad)) conteos.set(ciudad, new Map());
    const productos = conteos.get(ciudad);
    const veces = (productos.get(venta.producto) || 0) + 1;
    productos.set(venta.producto, veces);
    const actual = estrellas.get(ciudad);
    if (!actual || veces > actual.veces) {
      estrellas.set(ciudad, { producto: venta.producto, veces });
    }
  }
  return Object.fromEntries(estrellas);
}

function primerClienteUnico(ventas) {
  const compras = comprasPorCliente(ventas);
  for (const venta of ventas) {
    if (compras.get(venta.cliente) === 1) return venta.cliente;
  }
  return null;
}

// Fuerza bruta: suma cada bloque de k días desde cero, O(n·k).
// Reemplazada por mejorSemana (ventana deslizante), O(n). Solo para comparar.
function mejorSemanaBruta(dias, k) {
  if (k <= 0 || k > dias.length) return null;
  let mejor = null;
  for (let i = 0; i + k <= dias.length; i++) {
    let suma = 0;
    for (let j = i; j < i + k; j++) suma += dias[j];
    if (mejor === null || suma > mejor.total) mejor = { total: suma, diaInicio: i + 1 };
  }
  return mejor;
}

// Ventana deslizante: entra un día y sale otro, O(n)
function mejorSemana(dias, k) {
  if (k <= 0 || k > dias.length) return null;
  let suma = 0;
  for (let i = 0; i < k; i++) suma += dias[i];
  let mejor = { total: suma, diaInicio: 1 };
  for (let i = k; i < dias.length; i++) {
    suma = suma + dias[i] - dias[i - k];
    if (suma > mejor.total) mejor = { total: suma, diaInicio: i - k + 2 };
  }
  return mejor;
}

// Dos punteros sobre los precios ordenados: la mayor suma sin superar el presupuesto
function parMasCercano(productos, presupuesto) {
  const ordenados = [...productos].sort((a, b) => a.precio - b.precio);
  let izq = 0;
  let der = ordenados.length - 1;
  let mejor = null;
  while (izq < der) {
    const suma = ordenados[izq].precio + ordenados[der].precio;
    if (suma <= presupuesto) {
      if (mejor === null || suma > mejor.total) {
        mejor = { productos: [ordenados[izq], ordenados[der]], total: suma };
      }
      izq++;
    } else {
      der--;
    }
  }
  return mejor;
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
  clientesRecurrentesBruto,
  totalCiudadCadena,
  totalCiudadUnaPasada,
  clientesRecurrentesSet,
  comprasPorCliente,
  clientesRecurrentesMap,
  comboRegaloBruto,
  comboRegalo,
  productoEstrellaPorCiudad,
  primerClienteUnico,
  mejorSemanaBruta,
  mejorSemana,
  parMasCercano
};
