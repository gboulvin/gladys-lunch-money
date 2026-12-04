# Lunch Money

Siga su presupuesto de [Lunch Money](https://lunchmoney.app) en Gladys: cifras del mes, saldos de las cuentas, alertas y un widget de panel. La integración solo lee sus datos, mediante la API en la nube de Lunch Money.

## Instalación

1. En Gladys, abra **Integraciones** y después la tienda de integraciones externas.
2. Busque **Lunch Money** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

En Lunch Money, abra **Settings > Developers** y cree un token de acceso. En la pestaña **Configuración** de la integración, péguelo en **Clave de API**, guarde y haga clic en **Probar la conexión**. El intervalo de actualización (mínimo 5 minutos, 15 por defecto) fija la frecuencia de lectura de Lunch Money.

## Dispositivos

Abra la pestaña **Descubrimiento** y añada el dispositivo **Lunch Money budget**. Ofrece cuatro valores de solo lectura: presupuestado, gastado y restante del mes en curso (solo categorías con presupuesto, en su moneda principal) y el saldo neto de sus cuentas (las cuentas de crédito y préstamo cuentan en negativo). Una vez leído Lunch Money, los valores se actualizan en el intervalo configurado.

## Escenas y paneles

**Disparadores**: _Presupuesto superado_ (una categoría supera su presupuesto mensual; filtro de categoría opcional; variables `category`, `budgeted`, `spent`) y _Nuevas transacciones por revisar_ (variables `count`, `new_count`). Se disparan cuando cambia la situación, nunca en cada actualización.

**Acción**: _Actualizar el presupuesto_ lee Lunch Money al instante y devuelve `remaining`, `spent`, `over_budget_count` y `uncleared_count` a las siguientes acciones de la escena.

**Widget**: _Resumen del presupuesto_ muestra el presupuesto restante, el saldo neto, las categorías sobre presupuesto, las transacciones por revisar y un botón _Actualizar_.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-lunch-money/issues). No publique nunca su clave de API.
