# CLAUDE.md

> **Nota**: Claude actualiza este archivo constantemente conforme evolucionan las reglas de negocio, los precios y la estructura de la cotización. Si detectas información desactualizada, revísala y ajústala antes de usarla como fuente de verdad.

## Descripción del proyecto

Calculadora de cotizaciones para una agencia de automatización con IA. El servicio principal es la **implementación de Chatbots con IA para empresas**, con esquema de precio base (pago único) + mantenimiento mensual + extras opcionales, más IVA y cobro fraccionado.

## Modelo de precios

### Precio base de implementación (pago único)

Depende del volumen de conversaciones mensuales que el cliente necesita:

| Volumen mensual de conversaciones | Precio implementación (USD) |
|-----------------------------------|-----------------------------|
| Hasta 500                         | $2,000                      |
| 501 a 2,000                       | $3,500                      |
| 2,001 a 5,000                     | $5,500                      |
| Más de 5,000                      | $8,000                      |

### Mantenimiento mensual

- Siempre equivale al **10% del precio base de implementación**.
- Se calcula **solo sobre el precio base**, no incluye los extras de pago único.
- Ejemplo: implementación de $3,500 → mantenimiento de $350/mes.

### Extras opcionales

| Extra                                                              | Costo         | Tipo                  |
|--------------------------------------------------------------------|---------------|-----------------------|
| Soporte multiidioma (español + inglés + portugués)                 | +$800 USD     | Pago único (implem.)  |
| Integración con CRM (HubSpot, Salesforce, etc.)                    | +$600 USD     | Pago único (implem.)  |
| Entrenamiento con datos del cliente (documentos, FAQs, historial)  | +$500 USD     | Pago único (implem.)  |
| Panel de analytics y reportes                                      | +$400 USD     | Pago único (implem.)  |
| Soporte prioritario 24/7                                           | +$300 USD/mes | Recurrente (mantto.)  |

## Reglas de negocio

1. **Descuento por volumen de extras**: si el cliente agrega **3 o más extras** (contando los únicos y el recurrente 24/7), se aplica **10% de descuento sobre el subtotal de extras de pago único**. El descuento no aplica al precio base ni al mantenimiento.
2. **Mantenimiento**: se calcula sobre el precio base solamente. La única excepción es **"Soporte prioritario 24/7"**, que se suma al mantenimiento mensual.
3. **IVA 16%**: se aplica tanto al total de implementación como al total de mantenimiento mensual.
4. **Esquema de cobro de la implementación**: **50% de anticipo** para iniciar el proyecto, **50% contra entrega**.
5. El mantenimiento mensual se factura mes a mes (con su IVA).

## Orden de cálculo

1. Determinar `precio_base` según el volumen de conversaciones.
2. Calcular `subtotal_extras_unicos` (suma de extras de pago único seleccionados).
3. Contar el total de extras seleccionados (únicos + recurrente 24/7). Si son ≥ 3:
   - `descuento_extras = subtotal_extras_unicos * 0.10`
   - `subtotal_extras_unicos = subtotal_extras_unicos - descuento_extras`
4. `subtotal_implementacion = precio_base + subtotal_extras_unicos`
5. `iva_implementacion = subtotal_implementacion * 0.16`
6. `total_implementacion = subtotal_implementacion + iva_implementacion`
7. `anticipo = total_implementacion * 0.50`
8. `contra_entrega = total_implementacion * 0.50`
9. `subtotal_mantenimiento = precio_base * 0.10`
10. Si se seleccionó "Soporte prioritario 24/7": `subtotal_mantenimiento += 300`
11. `iva_mantenimiento = subtotal_mantenimiento * 0.16`
12. `total_mantenimiento_mensual = subtotal_mantenimiento + iva_mantenimiento`

## Estructura de la cotización (salida)

La cotización generada debe incluir:

- **Encabezado**: nombre del cliente, nombre de la empresa, fecha.
- **Tabla desglosada de servicios**: concepto, precio unitario, subtotal, tipo (único / mensual).
- **Resumen de implementación (pago único)**:
  - Precio base
  - Subtotal de extras (antes y después del descuento, si aplica)
  - Subtotal de implementación
  - IVA (16%)
  - **Total de implementación**
  - **Anticipo (50%)** y **Contra entrega (50%)**
- **Resumen de mantenimiento mensual (recurrente)**:
  - Mantenimiento base (10% del precio base)
  - Soporte prioritario 24/7 (si aplica)
  - Subtotal mantenimiento
  - IVA (16%)
  - **Total de mantenimiento mensual**

Los dos totales (implementación y mantenimiento mensual) deben presentarse **claramente separados** para distinguir el pago único del recurrente.

## Notas para el asistente

- Todos los montos están en USD.
- Cuando el usuario pida generar una cotización, solicitar (si no fueron provistos): nombre del cliente, nombre de la empresa, volumen estimado de conversaciones mensuales y lista de extras deseados.
- Validar que el volumen de conversaciones encaje en uno de los rangos definidos antes de calcular.
- Formatear montos con separador de miles y dos decimales (ej. `$3,150.00 USD`).
- Indicar explícitamente en la cotización que los precios incluyen IVA del 16% donde corresponda.
