# cafe-origen-analitica · v1.0

Motor de analítica de ventas para **Café Origen**, una tostadora de café de especialidad de Medellín. Está hecho en JavaScript con Node.js. Lee el historial de ventas y responde preguntas de negocio por consola, en milisegundos aunque haya cientos de miles de ventas.

## Cómo ejecutarlo

Requisito: Node.js (versión LTS). No necesita instalar dependencias.

```bash
git clone https://github.com/zeus18416/cafe-origen-analitica.git
cd cafe-origen-analitica

node src/reporte.js          # reporte con los datos reales (12 ventas)
node src/reporte.js 100000   # reporte con 100.000 ventas generadas
```

Otros scripts:

```bash
node src/explorar.js            # exploración de los datos
node src/verificar.js           # compara versiones con ciclo y con métodos
node src/medir.js               # cuenta operaciones con varios tamaños
node src/medirRecurrentes.js    # compara las versiones de clientes recurrentes
node src/medirRacha.js          # mejor semana y par de productos por presupuesto
node src/compararVersiones.js   # tiempo del reporte v0.1 frente al v1.0
```

## Preguntas que responde

- ¿Cuánto se vendió, cuántas unidades salieron, cuál fue la venta mayor y cuál es el ticket promedio?
- ¿Cuánto vendió cada ciudad y cuántas unidades se vendieron de cada producto?
- ¿Cuáles son los 3 productos que más dinero generaron?
- ¿Cómo le fue a un día en particular?
- ¿Qué clientes compraron más de una vez?
- ¿Cuál es el producto estrella de cada ciudad?
- ¿Qué dos productos suman exactamente el valor de la tarjeta regalo de $87.000?
- ¿Cuál es el primer cliente que compró una sola vez (para enviarle un cupón)?
- ¿Cuál fue la mejor semana de ventas de septiembre?

## Estructura del proyecto

```
src/
  datos.js               historial de 12 ventas
  catalogo.js            productos y precios
  ventasDiarias.js       totales diarios de septiembre
  analitica.js           todas las funciones de análisis
  reporte.js             reporte final por consola
  generador.js           genera n ventas de prueba
  instrumentadas.js      funciones que cuentan operaciones
  explorar.js, verificar.js, medir.js, medirRecurrentes.js, medirRacha.js, compararVersiones.js
bitacora.md              planes, trazas, mediciones y decisiones
RENDIMIENTO.md           complejidad de cada función y comparación v0.1 vs. v1.0
```
