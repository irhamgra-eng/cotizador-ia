const PRECIOS_BASE = [
  { id: 'tier1', label: 'Hasta 500',         rango: 'hasta 500',        max: 500,      precio: 2000 },
  { id: 'tier2', label: '501 a 2,000',       rango: '501 – 2,000',      max: 2000,     precio: 3500 },
  { id: 'tier3', label: '2,001 a 5,000',     rango: '2,001 – 5,000',    max: 5000,     precio: 5500 },
  { id: 'tier4', label: 'Más de 5,000',      rango: '5,000+',           max: Infinity, precio: 8000 },
];

const EXTRAS = [
  { id: 'multiidioma',   label: 'Soporte multiidioma',                desc: 'Español + Inglés + Portugués',                costo: 800, tipo: 'unico' },
  { id: 'crm',           label: 'Integración con CRM',                desc: 'HubSpot, Salesforce y otros',                 costo: 600, tipo: 'unico' },
  { id: 'entrenamiento', label: 'Entrenamiento con datos del cliente', desc: 'Documentos, FAQs e historial conversacional', costo: 500, tipo: 'unico' },
  { id: 'analytics',     label: 'Panel de analytics y reportes',       desc: 'Métricas, embudos y exportes',                costo: 400, tipo: 'unico' },
  { id: 'soporte247',    label: 'Soporte prioritario 24/7',            desc: 'Recurrente — se suma al mantenimiento',       costo: 300, tipo: 'recurrente' },
];

const IVA = 0.16;
const ANTICIPO = 0.50;
const DESCUENTO_EXTRAS = 0.10;
const UMBRAL_DESCUENTO = 3;
const FACTOR_MANTENIMIENTO = 0.10;

function calcularCotizacion({ tierId, extrasIds }) {
  const tier = PRECIOS_BASE.find(t => t.id === tierId);
  if (!tier) throw new Error(`Tier desconocido: ${tierId}`);

  const seleccion = EXTRAS.filter(e => extrasIds.includes(e.id));
  const unicos = seleccion.filter(e => e.tipo === 'unico');
  const recurrentes = seleccion.filter(e => e.tipo === 'recurrente');

  const precio_base = tier.precio;

  let subtotal_extras_unicos = unicos.reduce((acc, e) => acc + e.costo, 0);
  const subtotal_extras_unicos_bruto = subtotal_extras_unicos;

  const total_extras = seleccion.length;
  const aplica_descuento = total_extras >= UMBRAL_DESCUENTO;
  const descuento_extras = aplica_descuento ? subtotal_extras_unicos_bruto * DESCUENTO_EXTRAS : 0;
  subtotal_extras_unicos = subtotal_extras_unicos_bruto - descuento_extras;

  const subtotal_implementacion = precio_base + subtotal_extras_unicos;
  const iva_implementacion = subtotal_implementacion * IVA;
  const total_implementacion = subtotal_implementacion + iva_implementacion;
  const anticipo = total_implementacion * ANTICIPO;
  const contra_entrega = total_implementacion * ANTICIPO;

  let subtotal_mantenimiento = precio_base * FACTOR_MANTENIMIENTO;
  const recurrente247 = recurrentes.find(e => e.id === 'soporte247');
  if (recurrente247) subtotal_mantenimiento += recurrente247.costo;
  const iva_mantenimiento = subtotal_mantenimiento * IVA;
  const total_mantenimiento_mensual = subtotal_mantenimiento + iva_mantenimiento;

  return {
    tier,
    seleccion,
    unicos,
    recurrentes,
    precio_base,
    subtotal_extras_unicos_bruto,
    descuento_extras,
    aplica_descuento,
    subtotal_extras_unicos,
    subtotal_implementacion,
    iva_implementacion,
    total_implementacion,
    anticipo,
    contra_entrega,
    subtotal_mantenimiento,
    iva_mantenimiento,
    total_mantenimiento_mensual,
  };
}

const _fmtUSD = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatUSD(n) {
  return `${_fmtUSD.format(n)} USD`;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PRECIOS_BASE, EXTRAS, IVA, ANTICIPO, DESCUENTO_EXTRAS, UMBRAL_DESCUENTO, FACTOR_MANTENIMIENTO, calcularCotizacion, formatUSD };
}
