# Registro de cambios

Todos los cambios relevantes de LUKA se documentan aquí. El formato sigue
[Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa
[Versionado Semántico](https://semver.org/lang/es/).

> Las versiones anteriores a la 3.0.0 se numeraron después de ocurrir, al ordenar el historial
> (ver [docs/HISTORIAL.md](docs/HISTORIAL.md)). Las fechas son las del desarrollo real.

## [Sin publicar]

## [3.8.0] - 2026-12-29

### Añadido

- Compra vieja en Tarjetas: registra una compra que ya vienes pagando indicando la fecha real, las cuotas totales y cuántas ya pagaste. Solo ocupa cupo el capital que todavía debes, y LUKA muestra la próxima cuota, el capital pendiente y los intereses pagados y por pagar (las primeras cuotas pagan más interés que las últimas). Sirve para cuadrar el cupo con el extracto del banco.

### Corregido

- Al eliminar una compra con tarjeta solo se devuelve el cupo que aún ocupaba; antes se devolvía el valor completo aunque ya tuviera cuotas pagadas.

## [3.7.1] - 2026-12-19

### Corregido

- La pestaña Crédito mostraba «500 Internal Error» desde la 3.7.0: el nuevo selector de cuotas fallaba al abrirse el formulario de avance en efectivo.

## [3.7.0] - 2026-12-17

### Añadido

- Préstamos "Me deben": en Préstamos hay dos pestañas, Debo y Me deben. En Me deben anotas a quién le prestaste, cuánto y hasta cuándo (con cuotas e interés opcionales) y registras cada cobro. El cobro entra a tu cuenta como traslado, sin contarlo como ingreso del mes, y lo que te deben no aparece como deuda en Inicio ni en los avisos. Requiere ejecutar `supabase/migrations/20261218_loans_direction.sql`.
- Cuotas libres de 1 a 64 en las compras con tarjeta y en el avance en efectivo: escribes el número que necesites y quedan atajos para 1, 2, 3, 6, 12, 24 y 36.
- Animación a pantalla completa al transferir entre cuentas: el dinero viaja de una cuenta a la otra y se confirma al llegar. Respeta "reducir movimiento".

### Cambiado

- Las 4 categorías favoritas del registro rápido ahora también se eligen para Ingresos, no solo para Gastos.

## [3.6.0] - 2026-12-05

### Cambiado

- README reescrito para presentar el producto: banner, funciones con capturas de secciones de la app (claro, oscuro y escritorio) y, al final, arquitectura, base de datos, seguridad y flujo de trabajo.

### Añadido

- Importar movimientos desde Billeteras: copias unas instrucciones, tu IA favorita lee la captura de tu cuenta (Nequi, banco…) y devuelve texto, lo pegas en LUKA y ves una vista previa donde solo eliges la categoría de cada uno. Sugiere la categoría según lo que ya registraste, omite los movimientos repetidos y guarda todo en una sola petición. La captura nunca pasa por LUKA.
- En Análisis (vista Mes), los porcentajes por categoría y "Lo que más subió" también se comparan hasta el mismo día del mes anterior en el mes en curso, igual que el total.
- En Análisis (vista Mes), los ingresos ahora muestran si subieron o bajaron frente al mes pasado: una etiqueta junto a "Entró" y una frase en "De dónde vino". En el mes en curso se compara hasta el mismo día del mes anterior; en un mes cerrado, el mes completo.

## [3.5.2] - 2026-11-30

### Corregido

- Los gastos e ingresos registrados de noche (después de las 7 p. m., hora de Colombia) quedaban con la fecha del día siguiente. A fin de mes caían en el mes siguiente y no aparecían en el mes actual. Ahora se usa siempre la fecha local. También corrige las compras con tarjeta y el recordatorio diario.

## [3.5.1] - 2026-11-29

### Cambiado

- Vuelve la animación a pantalla completa al registrar, renovada: la cartera suelta o recibe monedas, el monto sube contando y un aro con chulo confirma el registro. Cubre la espera del servidor, se cierra sola o al tocarla, y si falla el guardado no celebra.
- Junto a la llama ya no aparecen el nombre del nivel ni la meta del mes: una frase corta dice cuánto llevas ahorrado este mes.

## [3.5.0] - 2026-11-28

### Añadido

- Sonido y vibración opcionales al registrar un movimiento, apagados por defecto; se activan en tu perfil.
- Llama de ahorro en la pestaña Ahorros: crece y cambia de color según lo aportado en el mes frente a la meta mensual (Brasa, Chispa, Llama, Fuego, Hoguera y Llama azul). El aro mide lo mismo que la llama en cada nivel y no se anima si tu dispositivo pide reducir el movimiento.

### Cambiado

- Al registrar un gasto o ingreso ya no aparece una ventana que bloquea la pantalla: una ficha con el monto viaja a la lista, la fila nueva aterriza y el saldo se actualiza. Puedes seguir registrando de inmediato; con movimiento reducido solo se desvanece la fila.
- Aportar a un ahorro y retirarlo ya no cuenta como gasto ni ingreso: es una transferencia que mueve el saldo de la cuenta pero no altera tus totales, presupuestos ni análisis. Los intereses de cada fondo se acumulan aparte y solo al retirarlos se registran como ingreso. **Requiere correr la migración `20261128_savings_as_transfers.sql` en Supabase antes de publicar.**
- El mensaje para empezar la racha se reemplazó por la llama, que ya invita a hacer el primer aporte del mes.

### Corregido

- La llama cuenta el ahorro neto del mes: un retiro la baja y ya no la sube.
- La llama sigue moviéndose mientras miras la pantalla, salvo que tu dispositivo pida reducir el movimiento.

## [3.4.2] - 2026-11-27

### Añadido

- Guía de flujo de trabajo (CONTRIBUTING), plantillas de pull request e issues, y nota sobre el historial.
- La CI también corre al integrar en develop.

### Cambiado

- La licencia pasa de MIT a una licencia de código visible: se puede leer y evaluar, no reutilizar.
- El pie de página y los términos de la app reflejan la nueva licencia.

## [3.4.1] - 2026-11-27

### Corregido

- La hoja de pago de tarjetas rompía la pestaña Crédito antes de cargar los datos.

## [3.4.0] - 2026-11-27

### Añadido

- Borrar movimientos deslizando.

### Cambiado

- La guía y los atajos se configuran desde el perfil.

### Corregido

- Los pagos de préstamo y de tarjeta tienen su propia categoría y ya no se mezclan con los gastos comunes.

## [3.3.0] - 2026-11-25

### Añadido

- Atajos de la barra de abajo elegidos por cada persona.

### Cambiado

- Pulido de la interfaz en móvil y escritorio con la identidad actual.

## [3.2.0] - 2026-11-23

### Añadido

- Manual de identidad de marca en docs/brand.
- Botón oficial de Google en el acceso.

### Cambiado

- Colores alineados con la paleta y los contrastes del manual de marca.
- Nueva pantalla de apertura en liquid glass.
- Registro rápido rediseñado.

### Seguridad

- La URL y la clave de Supabase ya no llegan al navegador: se sirven detrás del dominio de LUKA con /sb.

## [3.1.0] - 2026-11-23

### Añadido

- Perfil con el estilo de la moneda base y la opción «Borrar registro» para empezar de cero sin borrar la cuenta.
- Avisos en la barra del celular.
- Panel financiero para computador.
- Análisis con hallazgos automáticos y gráficas útiles.
- Presupuesto con anillo de progreso y gasto diario sugerido; Suscripciones con orden por fecha de cobro y costo anual.

### Cambiado

- Inicio, Billeteras, Presupuesto, Crédito, Suscripciones, Análisis y Ahorros ahora son componentes Svelte.
- Pruebas automáticas de análisis, panel y ahorros.

### Corregido

- El perfil seguía visible al cerrarlo.

## [3.0.0] - 2026-11-23

### Añadido

- Páginas de privacidad y términos, enlazadas desde el pie.

### Cambiado

- **Incompatible:** la app pasa a SvelteKit 3 con rutas prerenderizadas: cada pestaña tiene su propia dirección.
- Política de seguridad de contenido (CSP) y cabeceras de seguridad en Vercel.
- El conversor es la primera vista nativa en Svelte; el resto se migra por fases.
- La CI ejecuta pruebas, svelte-check y build.

## [2.4.0] - 2026-11-21

### Añadido

- Conversor de moneda.
- Moneda por billetera: COP, USD o EUR.

## [2.3.0] - 2026-11-16

### Añadido

- Centro de notificaciones.
- Tema oscuro «Tinta».

### Cambiado

- Nuevo catálogo de iconos y superficies liquid glass en modales.
- Banner de tarjeta más compacto y más aire en el selector de cuenta.

## [2.2.0] - 2026-11-15

### Añadido

- Inicio de sesión con Google.
- Bloqueo de la app con Face ID o huella (WebAuthn).
- Esqueletos de carga mientras se piden los datos.
- Registro de la última actividad para limpiar cuentas inactivas.
- Pruebas automáticas de la lógica de préstamos y CI en GitHub Actions.
- Documentación del esquema de la base de datos y vista previa en el README.

### Corregido

- El último movimiento registrado aparece primero dentro del mismo día.
- El service worker prioriza la red para js y css y no mezcla versiones tras un despliegue.

### Seguridad

- Migración de refuerzo de seguridad e índices aplicada en Supabase.

## [2.1.0] - 2026-11-14

### Añadido

- La app se puede instalar (PWA) con botón de instalación.
- Pantalla de apertura animada.
- Liquid glass v2: superficies translúcidas con luz especular.

### Cambiado

- Ajustes de UX en Billeteras; el deslizador marca con borde verde cuando se completa.

## [2.0.0] - 2026-11-06

### Añadido

- Préstamos de apps de crédito, bancos y personas, con cuota y saldo.
- Cambio de tema claro/oscuro con animación circular.
- Aviso en Inicio del pago de préstamos del mes.

### Cambiado

- Rediseño completo con el material liquid glass: barra, píldora líquida en las pestañas, modales, tarjetas, botón flotante y deslizador.
- **Incompatible:** la pestaña «Tarjetas» pasa a ser «Crédito» y reúne Tarjetas y Préstamos.

### Corregido

- Cabeceras de caché de index.html y vercel.json.

### Rendimiento

- El cambio de tema es más fluido: se pausan transiciones, desenfoque y fondo animado mientras dura la animación.

## [1.2.0] - 2026-11-03

### Añadido

- Iconos y colores a elegir para cada billetera.
- Ingreso con deslizador: «desliza para ingresar».
- Navegación entre pestañas deslizando el dedo.

## [1.1.0] - 2026-11-01

### Añadido

- Presupuesto en el tutorial del primer ingreso.

### Cambiado

- Cada pantalla se pinta en su propio contenedor: una respuesta lenta ya no pisa la pestaña que abriste después.
- Al cambiar de usuario en el mismo navegador se reinician filtros, pestaña y selecciones.
- Servicios y vistas simplificados.

### Corregido

- Tarjetas y pantalla de acceso alineadas con el esquema real de la base de datos.

## [1.0.0] - 2026-10-31

### Añadido

- Registro de gastos e ingresos con una barra de registro rápido.
- Billeteras y categorías, con saldo por cuenta.
- Presupuestos mensuales por categoría.
- Tarjetas de crédito con cuotas, intereses y fecha de pago.
- Suscripciones con día de cobro, fondos de ahorro y vista de análisis.
- Tutorial del primer ingreso y tema claro u oscuro.
- Cuentas de usuario con Supabase Auth; despliegue en Vercel.

[Sin publicar]: https://github.com/S3scobar/luka-finanzas/compare/v3.7.1...HEAD
[3.8.0]: https://github.com/S3scobar/luka-finanzas/compare/v3.7.1...v3.8.0
[3.7.1]: https://github.com/S3scobar/luka-finanzas/compare/v3.7.0...v3.7.1
[3.7.0]: https://github.com/S3scobar/luka-finanzas/compare/v3.6.0...v3.7.0
[3.6.0]: https://github.com/S3scobar/luka-finanzas/compare/v3.5.2...v3.6.0
[3.5.2]: https://github.com/S3scobar/luka-finanzas/compare/v3.5.1...v3.5.2
[3.5.1]: https://github.com/S3scobar/luka-finanzas/compare/v3.5.0...v3.5.1
[3.5.0]: https://github.com/S3scobar/luka-finanzas/compare/v3.4.2...v3.5.0
[3.4.2]: https://github.com/S3scobar/luka-finanzas/compare/v3.4.1...v3.4.2
[3.4.1]: https://github.com/S3scobar/luka-finanzas/compare/v3.4.0...v3.4.1
[3.4.0]: https://github.com/S3scobar/luka-finanzas/compare/v3.3.0...v3.4.0
[3.3.0]: https://github.com/S3scobar/luka-finanzas/compare/v3.2.0...v3.3.0
[3.2.0]: https://github.com/S3scobar/luka-finanzas/compare/v3.1.0...v3.2.0
[3.1.0]: https://github.com/S3scobar/luka-finanzas/compare/v3.0.0...v3.1.0
[3.0.0]: https://github.com/S3scobar/luka-finanzas/compare/v2.4.0...v3.0.0
[2.4.0]: https://github.com/S3scobar/luka-finanzas/compare/v2.3.0...v2.4.0
[2.3.0]: https://github.com/S3scobar/luka-finanzas/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/S3scobar/luka-finanzas/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/S3scobar/luka-finanzas/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/S3scobar/luka-finanzas/compare/v1.2.0...v2.0.0
[1.2.0]: https://github.com/S3scobar/luka-finanzas/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/S3scobar/luka-finanzas/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/S3scobar/luka-finanzas/releases/tag/v1.0.0
