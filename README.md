<div align="center">

<a href="https://luka-phi-tan.vercel.app" target="_blank" rel="noopener noreferrer">
  <img width="860" src="./docs/banner.png" alt="LUKA: tu plata, clara como el cristal" />
</a>

**Finanzas personales para el día a día en Colombia: registra, presupuesta, ahorra y entiende tu mes.**
<br />
<a href="https://luka-phi-tan.vercel.app" target="_blank" rel="noopener noreferrer"><b>Abrir la app →</b></a>

[![SvelteKit][svelte-badge]][svelte-url]
[![Supabase][supabase-badge]][supabase-url]
[![Vercel][vercel-badge]][vercel-url]
[![PWA][pwa-badge]][pwa-url]
[![CI](https://img.shields.io/github/actions/workflow/status/S3scobar/luka-finanzas/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/S3scobar/luka-finanzas/actions)

</div>

<br />

## El problema

Casi todas las apps de finanzas te piden demasiado: configurar cuentas, categorías y reglas antes de servir para algo, y un gasto de almuerzo termina tomando un minuto. Resultado: dejas de registrar y el mes se vuelve un misterio.

**LUKA lo resuelve al revés.** Registrar un gasto son dos pasos desde la pantalla de inicio: el monto y tu categoría, y todo lo demás (saldos, presupuestos, tarjetas, ahorro, análisis) se calcula solo a partir de eso. Está pensada para el celular, en pesos colombianos, con las cosas que de verdad se usan aquí: Nequi, tarjetas de crédito con cuotas, préstamos entre conocidos y fondos de ahorro con rendimiento.

<div align="center">

| **2 pasos** | **3 monedas** | **13 tablas con RLS** | **54 pruebas** | **22 versiones** |
| :---: | :---: | :---: | :---: | :---: |
| monto y categoría: registrado | COP, USD y EUR | cada usuario ve solo lo suyo | corren en cada PR | publicadas con CHANGELOG |

</div>

<br />

## Funcionalidades

<table>
  <tr>
    <td width="45%" valign="middle">
      <h3>Registro en dos pasos</h3>
      <ul>
        <li>Monto, descripción opcional y <b>tu categoría favorita</b>: queda guardado.</li>
        <li>Eliges la cuenta con la que pagas; si es una <b>tarjeta</b>, defines las cuotas y ves cuánto pagarás en la primera.</li>
        <li>Gastos o ingresos en la misma pastilla; las 4 categorías favoritas son tuyas.</li>
        <li>Al guardar, una <b>animación a pantalla completa</b> confirma el registro (sonido y vibración opcionales). Si el guardado falla, no celebra.</li>
      </ul>
    </td>
    <td width="55%" align="center">
      <img width="300" src="./docs/screenshots/registro-rapido.jpg" alt="Barra de registro rápido" />
    </td>
  </tr>
  <tr>
    <td width="55%" align="center">
      <img width="170" src="./docs/screenshots/registro-animacion-1.jpg" alt="Animación de registro: la cartera suelta monedas" />
      <img width="170" src="./docs/screenshots/registro-animacion-2.jpg" alt="Animación de registro: chulo de confirmación" />
    </td>
    <td width="45%" valign="middle">
      <h3>Un registro que se siente</h3>
      <ul>
        <li>La cartera suelta o recibe monedas y el monto <b>sube contando</b>.</li>
        <li>Cubre la espera del servidor, así que nunca parece que no pasó nada.</li>
        <li>Se cierra sola, al tocarla o con la tecla Escape; respeta «reducir movimiento».</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="45%" valign="middle">
      <h3>Tu mes de un vistazo</h3>
      <ul>
        <li><b>Saldo total</b>, ingresos, gastos y balance del mes en una tarjeta.</li>
        <li>Avisos de <b>lo que toca pagar</b>: tarjeta y préstamos del mes, con la fecha límite y un botón para pagar.</li>
        <li>Movimientos recientes; <b>desliza para eliminar</b> (y el saldo se corrige solo).</li>
      </ul>
    </td>
    <td width="55%" align="center">
      <img width="300" src="./docs/screenshots/saldo.jpg" alt="Saldo total e ingresos y gastos del mes" />
      <br /><br />
      <img width="300" src="./docs/screenshots/pagos.jpg" alt="Avisos de pagos pendientes de tarjeta y préstamos" />
    </td>
  </tr>
  <tr>
    <td width="55%" align="center">
      <img width="300" src="./docs/screenshots/ahorros-llama.jpg" alt="Llama de ahorro con frase del mes" />
      <br /><br />
      <img width="300" src="./docs/screenshots/ahorros-fondo.jpg" alt="Fondo de ahorro con meta, rendimiento y botones de aportar y retirar" />
    </td>
    <td width="45%" valign="middle">
      <h3>Ahorro con llama</h3>
      <ul>
        <li>Fondos con meta, fecha y <b>rendimiento E.A.</b>: LUKA te dice cuánto ahorrar al mes para llegar.</li>
        <li>Una <b>llama</b> que crece con lo que ahorras en el mes y una frase corta que lo resume; la racha cuenta meses seguidos.</li>
        <li>Aportar y retirar son <b>traslados</b>, no gastos: tu análisis no se ensucia. Los intereses entran como ingreso al retirar.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="45%" valign="middle">
      <h3>Presupuestos que avisan a tiempo</h3>
      <ul>
        <li>Un límite mensual por categoría y un aro con lo <b>usado</b> del total.</li>
        <li>Cuánto puedes gastar <b>por día</b> lo que resta del mes.</li>
        <li>Verde, ámbar y rojo según vas; la app te avisa al llegar al 80 % o al pasarte.</li>
      </ul>
    </td>
    <td width="55%" align="center">
      <img width="300" src="./docs/screenshots/presupuesto-resumen.jpg" alt="Resumen del presupuesto del mes" />
      <br /><br />
      <img width="300" src="./docs/screenshots/presupuesto-categorias.jpg" alt="Presupuestos por categoría" />
    </td>
  </tr>
  <tr>
    <td width="55%" align="center">
      <img width="300" src="./docs/screenshots/analisis-resultado.jpg" alt="Resultado del mes comparado con el anterior" />
      <br /><br />
      <img width="300" src="./docs/screenshots/analisis-ritmo.jpg" alt="Ritmo de gasto acumulado y proyección del mes" />
    </td>
    <td width="45%" valign="middle">
      <h3>Análisis que te explica</h3>
      <ul>
        <li>Cuánto entró, cuánto salió y qué porcentaje <b>ahorraste</b>.</li>
        <li><b>Ritmo de gasto</b>: tu línea del mes contra el anterior y una <b>proyección</b> de cómo cerrarás.</li>
        <li>Ingresos y gastos <b>comparados al mismo día</b> del mes pasado, para no mezclar un mes entero con la mitad de otro.</li>
        <li>Tu día más caro, los gastos hormiga y lo que más subió.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="45%" valign="middle">
      <h3>Crédito sin sorpresas</h3>
      <ul>
        <li><b>Tarjetas</b>: cupo, corte, fecha de pago, tasa E.A. y cuota de manejo.</li>
        <li>El <b>extracto del mes</b> separa capital, intereses y cuota de manejo.</li>
        <li>Compras y avances en cuotas, con 0 % de interés por convenio si aplica.</li>
        <li><b>Préstamos</b> de apps, bancos o personas, con su calendario de cuotas.</li>
      </ul>
    </td>
    <td width="55%" align="center">
      <img width="300" src="./docs/screenshots/credito-tarjeta.jpg" alt="Tarjeta de crédito con cupo usado y disponible" />
      <br /><br />
      <img width="300" src="./docs/screenshots/credito-extracto.jpg" alt="Extracto del mes con capital, intereses y deuda total" />
    </td>
  </tr>
</table>

### Y además

<table>
  <tr>
    <td width="33%" valign="top" align="center">
      <img width="230" src="./docs/screenshots/billeteras.jpg" alt="Billeteras" /><br />
      <b>Billeteras</b><br />Bancos, Nequi y efectivo, cada una con su moneda; transferencias entre cuentas.
    </td>
    <td width="33%" valign="top" align="center">
      <img width="230" src="./docs/screenshots/suscripciones.jpg" alt="Suscripciones" /><br />
      <b>Suscripciones</b><br />Tu gasto fijo al mes y al año, con recordatorio del día de cobro.
    </td>
    <td width="33%" valign="top" align="center">
      <img width="230" src="./docs/screenshots/conversor.jpg" alt="Conversor de moneda" /><br />
      <b>Conversor</b><br />Tasas guardadas en el dispositivo, así que funciona aunque estés sin datos.
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top"><b>Face ID y huella</b><br />Un candado local con WebAuthn para abrir la app en el celular.</td>
    <td width="33%" valign="top"><b>Instalable</b><br />PWA: se instala desde el navegador y las páginas ya visitadas abren sin conexión.</td>
    <td width="33%" valign="top"><b>Con tutorial</b><br />Un recorrido corto la primera vez, y tus atajos de categorías los eliges tú.</td>
  </tr>
</table>

### Claro, oscuro y escritorio

<div align="center">
  <img width="215" src="./docs/screenshots/oscuro-saldo.jpg" alt="Saldo en modo oscuro" />
  <img width="215" src="./docs/screenshots/oscuro-llama.jpg" alt="Llama de ahorro en modo oscuro" />
  <img width="215" src="./docs/screenshots/oscuro-ritmo.jpg" alt="Ritmo de gasto en modo oscuro" />
  <br /><br />
  <img width="760" src="./docs/screenshots/escritorio.jpg" alt="Panel de escritorio con saldo, ingresos, gastos, tasa de ahorro y flujo de caja" />
</div>

El tema cambia con una transición de vista (View Transitions) y en pantallas grandes la navegación pasa a una barra lateral con un panel de flujo de caja de 12 meses.

<br />

## Cómo está hecho

LUKA es una aplicación real, no una maqueta: usuarios con sesión, datos aislados por usuario, saldos que no se corrompen y un historial de versiones que se puede revisar.

### Arquitectura

```mermaid
flowchart LR
  U["Navegador / PWA<br/>SvelteKit 3 · Svelte 5"] -->|"HTML estático<br/>(prerender)"| CDN["CDN de Vercel"]
  U -->|"/sb/auth · /sb/rest"| P["Puente /sb<br/>única función de servidor"]
  P -->|"añade la apikey<br/>solo auth y rest/v1"| S[("Supabase<br/>PostgreSQL + Auth")]
  S --- R["RLS por usuario<br/>RPC · triggers"]
  U -.->|"tasas de cambio"| X["open.er-api.com"]
  U -.->|"caché offline"| SW["Service worker"]
```

- **Todo prerenderizado.** Las páginas son HTML estático en la CDN de Vercel (`adapter-vercel`, `prerender = true`). La única función de servidor es el puente a Supabase.
- **Supabase detrás de tu propio dominio.** El navegador solo conoce `/sb`; el servidor añade la `apikey` y solo deja pasar `auth/v1` y `rest/v1`, así que no es un proxy abierto. Esto permite una política de seguridad de contenido estricta y evita CORS.
- **Svelte 5 con runes.** Estado reactivo con `$state`, `$derived` y `$effect`, componentes pequeños (`QuickBar`, `SavingsFlame`, `RegistroOverlay`, `Sheet`, gráficos) y servicios separados por dominio (`walletService`, `transactionService`, `budgetService`, `goalService`, `creditCardService`, `loanService`…).
- **Lógica pura y testeable.** Los cálculos de dinero viven en módulos sin DOM ni red (`analytics.js`, `savings.js`, `registroFx.js`, `utils.js`), así se prueban con `node:test` sin levantar nada.

### Base de datos y dinero

Las cuentas no se pueden «descuadrar» por descuido del cliente: la base de datos es la fuente de verdad.

| Mecanismo | Qué garantiza |
|---|---|
| **RLS en las 13 tablas** | Cada fila pertenece a un `auth.uid()`; ningún usuario puede leer ni escribir lo de otro, aunque conozca los ids. |
| **Trigger `tr_transaction_balance`** | Al insertar o borrar un movimiento, el saldo de la billetera se ajusta en la misma transacción SQL, y comprueba que la billetera sea del usuario. |
| **Funciones RPC** (`adjust_wallet_balance`, `transfer_between_wallets`) | Ajustes y transferencias atómicos: dos pestañas o dos dispositivos no pierden actualizaciones. |
| **Funciones internas no expuestas** | Los triggers y la limpieza de inactivos no se pueden llamar desde la API pública. |
| **Restricciones `check`** | Montos positivos, días de corte entre 1 y 31, tipos de prestamista válidos, etc. |
| **Migraciones versionadas** | `supabase/schema.sql` más una migración por cambio de esquema. |
| **Limpieza de cuentas inactivas** | `purge_inactive_users()` borra lo que lleva dos meses sin actividad (tarea diaria). |

### Seguridad

- **Cabeceras en `vercel.json`:** HSTS, `frame-ancestors 'none'`, `X-Content-Type-Options`, `Referrer-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy` y `Permissions-Policy`.
- **CSP sin scripts en línea:** `script-src 'self'` con hashes y `connect-src` limitado a Supabase y a la API de tasas.
- **Sin secretos en el repositorio:** la clave pública de Supabase se configura como variable de entorno y, si falta, el build falla a propósito.
- **Escape de HTML** en todo texto escrito por el usuario antes de entrar a una plantilla.
- **Datos personales:** páginas de privacidad (Ley 1581 de 2012) y términos enlazadas desde el pie.

### Calidad y flujo de trabajo

- **Pruebas automáticas** (`npm test`, 51 pruebas con `node:test`) de préstamos, monedas, ahorro, análisis, fechas locales, el panel de escritorio y la animación de registro.
- **CI en GitHub Actions** («Pruebas y build»): pruebas, `svelte-check` y build completo en cada push y cada PR.
- **Git Flow:** `main` solo recibe versiones etiquetadas; el trabajo pasa por `feature/*`, `bugfix/*`, `release/*` y `hotfix/*`, siempre con PR y CI en verde.
- **Commits atómicos** con Conventional Commits, **versionado semántico** y [CHANGELOG](CHANGELOG.md) (Keep a Changelog). Las normas están en [CONTRIBUTING.md](CONTRIBUTING.md).
- **Errores que se corrigen de verdad:** la 3.5.2 arregló un desfase de fecha por UTC al registrar de noche y reparó los datos afectados (está contado en el CHANGELOG).

### Rendimiento y experiencia

- Páginas estáticas desde la CDN, vistas cargadas bajo demanda y esqueletos mientras llegan los datos.
- Service worker: archivos con hash en caché permanente, páginas con «red primero» y copia sin conexión; Supabase nunca pasa por caché.
- Consultas de movimientos por páginas de 1000 filas, y cada pestaña se pinta en su contenedor para que una respuesta tardía no pise a otra.
- Sesión compartida entre pestañas: si cierras sesión en una, la otra no sigue mostrando tus datos.
- Formato `es-CO` para moneda y fechas, y la fecha de cada movimiento es siempre la local.

### Stack

| Capa | Tecnología |
|---|---|
| Interfaz | SvelteKit 3, Svelte 5 (runes), Vite 8, CSS propio estilo *liquid glass* |
| Datos | Supabase: PostgreSQL, Auth (correo y Google), RLS, RPC y triggers |
| Despliegue | Vercel (`adapter-vercel`), cabeceras de seguridad en `vercel.json` |
| PWA | Manifest, service worker propio, WebAuthn para el candado biométrico |
| Calidad | `node:test`, `svelte-check`, GitHub Actions |
| Iconos | Phosphor y Font Awesome |

### Estructura

```text
├── supabase/             # schema.sql y migraciones
├── tests/                # pruebas con node:test (más helpers para simular supabase-js)
├── static/               # favicon, iconos, manifest y boot.js (tema antes de pintar)
├── docs/                 # capturas, banner, manual de identidad y nota del historial
├── vercel.json           # cabeceras de seguridad
└── src/
    ├── service-worker.js # caché offline
    ├── routes/
    │   ├── (app)/        # inicio, billeteras, presupuesto, crédito, suscripciones, ahorros, análisis, conversor
    │   ├── sb/           # puente a Supabase (única función de servidor)
    │   ├── privacidad/ · terminos/
    │   └── +layout.svelte
    └── lib/
        ├── services/     # acceso a Supabase y lógica financiera por dominio
        ├── ui/           # componentes Svelte (QuickBar, SavingsFlame, RegistroOverlay, Sheet, gráficos…)
        ├── styles/       # CSS liquid glass
        └── analytics.js · savings.js · registroFx.js · utils.js   # lógica pura con pruebas
```

### Modelo de datos

| Tabla | Propósito |
|---|---|
| `wallets` | Cuentas con su saldo y moneda; también representa el cupo disponible de cada tarjeta |
| `categories` | Categorías de gasto o ingreso, con favoritas ordenadas |
| `transactions` | Ingresos, gastos y traslados, ligados a una billetera y una categoría |
| `budgets` | Límite mensual por categoría (único por usuario y categoría) |
| `credit_cards` · `credit_card_purchases` | Tarjetas y sus compras o avances en cuotas |
| `loans` · `loan_payments` | Préstamos y sus pagos, enlazados a un gasto |
| `subscriptions` | Pagos recurrentes con día de cobro |
| `saving_goals` | Fondos de ahorro con meta, rendimiento e intereses acumulados |
| `profiles` · `user_phones` · `user_activity` | Perfil, celular vinculado (máx. 2 cuentas por número) y última actividad |

### Límites conocidos

Lo que ya sabemos que falta, dicho sin adornos:

- Aportes de ahorro y compras con tarjeta aún hacen varias llamadas; lo ideal es moverlos a una función RPC que lo haga en una sola transacción.
- El correo se confirma automáticamente al registrarse, así que no se comprueba que sea real.
- El candado de Face ID es local: no protege la cuenta desde otro dispositivo.
- Totales y análisis se calculan en el navegador, no en la base de datos.
- Faltan: activar la protección contra contraseñas filtradas en Supabase Auth y exportar movimientos a CSV.

<br />

## Ejecutar en local

Requiere Node 22.17 o superior.

```bash
git clone https://github.com/S3scobar/luka-finanzas.git
cd luka-finanzas
npm install
```

1. Crea un proyecto en [Supabase](https://supabase.com) y ejecuta `supabase/schema.sql` en el SQL Editor.
2. Copia `.env.example` a `.env` y pon la URL y la **anon key** de tu proyecto (nunca la `service_role`).
3. `npm run dev` y abre `http://localhost:5173`.

Para publicar en Vercel basta con importar el repositorio y definir `SUPABASE_URL` y `SUPABASE_ANON_KEY`; en Supabase, agrega la URL de Vercel en **Authentication → URL Configuration** para el inicio con Google.

```bash
npm test        # pruebas (node:test, sin red)
npm run check   # componentes Svelte
npm run build   # build completo con prerenderizado
```

<br />

## Historial de versiones

Cada iteración tiene su etiqueta y su entrada en el [CHANGELOG](CHANGELOG.md).

| Versión | Fecha | Iteración |
|---|---|---|
| 1.0.0 | 31 oct | Primera versión: billeteras, gastos, presupuestos, tarjetas, suscripciones, ahorros y análisis |
| 1.1.0 | 1 nov | Base multiusuario y tutorial con Presupuesto |
| 1.2.0 | 3 nov | Iconos, deslizador de ingreso y navegación por gestos |
| 2.0.0 | 6 nov | Rediseño liquid glass, tema animado y pestaña Crédito con préstamos |
| 2.1.0 | 14 nov | App instalable (PWA), pantalla de apertura y liquid glass v2 |
| 2.2.0 | 15 nov | Google, Face ID, base de datos endurecida, CI y primeras pruebas |
| 2.3.0 | 16 nov | Notificaciones y tema oscuro Tinta |
| 2.4.0 | 21 nov | Conversor y moneda por billetera |
| 3.0.0 | 23 nov | Migración a SvelteKit 3 |
| 3.1.0 | 23 nov | Todas las vistas en Svelte, perfil y panel de escritorio |
| 3.2.0 | 23 nov | Manual de marca, auditoría de color y Supabase detrás del dominio |
| 3.3.0 | 25 nov | Pulido móvil y escritorio, atajos personalizados |
| 3.4.0 | 27 nov | Borrar deslizando y categorías de deuda |
| 3.4.1 | 27 nov | Hotfix: la hoja de pago de tarjetas rompía Crédito |
| 3.4.2 | 27 nov | Licencia de código visible, flujo de trabajo y plantillas |
| 3.5.0 | 28 nov | Llama de ahorro, ahorro como transferencia y recompensa al registrar |
| 3.5.1 | 29 nov | Animación a pantalla completa al registrar y frase junto a la llama |
| 3.5.2 | 30 nov | Corrección de la fecha al registrar de noche |
| 3.6.0 | 5 dic | Importar movimientos con tu IA e ingresos frente al mes pasado |
| 3.7.0 | 17 dic | Préstamos Me deben, cuotas libres hasta 64 y animación al transferir |
| 3.7.1 | 19 dic | Hotfix: la pestaña Crédito mostraba error 500 |
| 3.8.0 | 29 dic | Compra vieja en Tarjetas: registra compras con cuotas ya pagadas |

```bash
git log --graph --oneline --decorate --first-parent develop
git tag -n1
```

Cómo se reconstruyó el historial inicial está en [docs/HISTORIAL.md](docs/HISTORIAL.md). La identidad de la marca (logotipo, paleta, tipografía, voz) está en el [manual de identidad](docs/brand/LUKA-Manual-de-Identidad.pdf).

<br />

## Autor

Desarrollado por **Santiago Escobar**.

## Licencia

Código visible, todos los derechos reservados: puedes leerlo para evaluar el trabajo, pero no copiarlo ni redistribuirlo. El nombre y el logotipo de LUKA tampoco se incluyen en la licencia. Ver [LICENSE](LICENSE).

[svelte-url]: https://svelte.dev/
[supabase-url]: https://supabase.com/
[vercel-url]: https://vercel.com/
[pwa-url]: https://web.dev/progressive-web-apps/
[svelte-badge]: https://img.shields.io/badge/SvelteKit-fff?style=for-the-badge&logo=svelte&logoColor=ff3e00
[supabase-badge]: https://img.shields.io/badge/Supabase-1c1c1c?style=for-the-badge&logo=supabase&logoColor=3ecf8e
[vercel-badge]: https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white
[pwa-badge]: https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white
