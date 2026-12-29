# vpngate-mihomo-sub

[English](./README.md) · [简体中文](./README.zh-CN.md) · [Español](./README.es.md) · [हिन्दी](./README.hi.md) · [العربية](./README.ar.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

Importa los servidores públicos de VPN Gate en Clash Verge Rev mediante una suscripción de Mihomo. Tu dispositivo se conecta directamente al servidor voluntario que elijas. También puedes buscar servidores en el sitio web y descargar sus perfiles de OpenVPN.

[Explorar servidores](https://webliang.github.io/vpngate-mihomo-sub/?lang=es) · [Descargar la suscripción](https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml) · [GitHub](https://github.com/webLiang/vpngate-mihomo-sub)

## Compatibilidad y descargas de clientes

Esta suscripción contiene servidores OpenVPN (`type: openvpn`) en formato YAML de Mihomo. El cliente debe admitir OpenVPN y usar **Mihomo v1.19.28 o posterior**; se recomienda **v1.19.34 o posterior**, con v1.19.34 verificada en las pruebas del proyecto. El soporte de CBC llegó en v1.19.26, pero los tres ajustes de estabilidad usados aquí requieren v1.19.28. [Notas de v1.19.28](https://github.com/MetaCubeX/mihomo/releases/tag/v1.19.28)

- **Windows / macOS / Linux:** se recomienda [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest). Descarga la versión **Rev**, que se mantiene actualmente, en lugar del antiguo Clash Verge.
- **iOS / iPadOS:** se recomienda **Clash Mi**, para iOS 15 o posterior. [App Store oficial](https://apps.apple.com/us/app/clash-mi/id6744321968) · [Página oficial de descargas](https://clashmi.app/download). Las cuentas de Apple de China continental no pueden descargarlo ni actualizarlo; necesitas una cuenta de una región donde esté disponible.
- **Android:** se recomienda [FlClash](https://github.com/chen08209/FlClash/releases/latest) o [Clash Mi](https://clashmi.app/download).

Estos clientes usan la misma URL de suscripción que aparece a continuación. Comprueba la versión del núcleo: la versión de la aplicación por sí sola no garantiza la compatibilidad. En Clash Mi, el núcleo se actualiza junto con la aplicación.

**Actualmente no se recomienda Karing para esta suscripción.** Utiliza un núcleo sing-box modificado y su [lista oficial de protocolos](https://karing.app/en/faq.html) no incluye OpenVPN. Poder importar una suscripción de Clash no basta para conectarse a estos servidores.

Como alternativa en el móvil, descarga el archivo `.ovpn` original de un servidor desde el sitio del proyecto e impórtalo en [OpenVPN Connect](https://openvpn.net/client/). Esta opción no importa las actualizaciones automáticas de la suscripción ni las reglas de este proyecto. [Guía oficial de VPN Gate](https://www.vpngate.net/en/howto_openvpn.aspx)

La columna OpenVPN de la [lista de VPN Gate](https://www.vpngate.net/en/#LIST) muestra los protocolos y puertos disponibles. Usamos el perfil de cada fila del [CSV oficial](https://www.vpngate.net/api/iphone/) y omitimos las filas sin un perfil válido. La web puede ofrecer TCP y UDP aunque el CSV solo incluya uno de ellos. La lista es parcial y un servidor publicado puede agotar el tiempo de espera desde tu red.

En un dispositivo físico con **Android 12**, se verificó que **Clash Mi 1.0.33 / Mihomo v1.19.34** podía cargar una página HTTPS a través de un servidor OpenVPN seleccionado. En un iPhone, OpenVPN Connect se conectó al mismo servidor (TCP 443) por Wi-Fi y agotó el tiempo de espera en una prueba con 5G. La conexión por red móvil no está garantizada.

Si muchas pruebas agotan el tiempo de espera, actualiza la suscripción en ambos clientes y compara el mismo servidor por su IP, usando la misma URL de prueba. La prueba manual nativa de Clash Mi usa la URL y el tiempo de espera guardados en el perfil o en la aplicación: el YAML no establece esos valores. Configúralos una vez como `http://cp.cloudflare.com/generate_204` y **15000 ms**, los ajustes verificados en Android. La suscripción ya activa `unified-delay: true`, pero los ajustes de sobrescritura de la aplicación pueden cambiarlo; comprueba **Unified Delay** en los ajustes del núcleo y vuelve a conectar después de cambiarlos. Unified Delay reduce la influencia del establecimiento inicial en la medición de latencia; no acelera la conexión real. Algunos servidores siguen fallando por rechazo de autenticación o por tiempo de espera agotado; consulta los registros.

Cada servidor generado incluye `ping: 3`, `ping-restart: 30` y `handshake-timeout: 30`, en segundos. Estos ajustes evitan cierres por inactividad de VPN Gate y permiten esperar una negociación inicial lenta. Aun así, una primera solicitud normal puede alcanzar el límite de 5 segundos de Mihomo; prueba antes el servidor o vuelve a intentarlo. No garantizan que todos los servidores funcionen: `AUTH_FAILED` indica un rechazo del servidor. Probar todos a la vez mantiene varios túneles OpenVPN activos y consume batería y datos. Prueba de uno a tres servidores por separado. Si falla el primer intento, espera entre 10 y 15 segundos y repite la prueba. La etiqueta UDP indica que el servidor admite tráfico UDP. Consulta `proto` y `port` en el YAML para conocer el protocolo y el puerto del túnel.

Los servidores OpenVPN generados también activan `remote-dns-resolve: true` con `dns: [1.1.1.1, 8.8.8.8]`. Los dominios del tráfico enviado por el proxy se resuelven a través del servidor VPN seleccionado, evitando respuestas incorrectas del DNS local para Google. En Quetta sobre Android, Google Search pasó de mostrar `ERR_CONNECTION_CLOSED` a cargar tras activar este DNS por servidor, sin cambiar de servidor. El tráfico directo sigue usando el DNS del cliente; si el navegador conserva una IP incorrecta en caché, puede ser necesario recargar la página.

## Conectarse con Clash Verge Rev

Copia esta URL de suscripción. La dirección se mantiene cuando cambia la lista de servidores.

```text
https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml
```

1. Descarga el instalador oficial de Clash Verge Rev para tu sistema operativo y procesador. Una vez instalada la aplicación, comprueba en los ajustes la **versión del núcleo Mihomo**. Usa la **v1.19.28 o posterior** para estos servidores OpenVPN; se recomienda **v1.19.34 o posterior**. [Descargas oficiales](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest)
2. Abre **Profiles / Subscriptions** (suscripciones), pega la URL y pulsa **Import** (importar). Selecciona la tarjeta del nuevo perfil para activarlo.
3. Activa el modo **Rule** (reglas). En **Proxies**, abre el grupo **VPNGate-Test**, mide la latencia de cada candidato por separado y selecciona un servidor que responda. La bandera, la región y la IP permiten distinguirlos.
4. Para usar un navegador que respete la configuración de proxy del sistema, activa **System Proxy**. Si quieres incluir aplicaciones que ignoran esa configuración, activa **TUN Mode**. El sistema puede pedirte permisos.

![Guía ilustrada para importar la suscripción y elegir un servidor en Clash Verge Rev](./docs/images/es-guide.png)

*Activa el perfil importado y elige un servidor en VPNGate-Test.*

## Actualizaciones, reglas y exportaciones

GitHub Actions tiene programada la generación de la suscripción pública **cada dos horas**. Si la compilación falla, la última versión publicada sigue disponible. Tras actualizar el perfil en Clash, comprueba que esté activo. Para actualizar una suscripción de `127.0.0.1:18788`, el servicio local debe estar en ejecución en ese dispositivo. El número de servidores varía según la disponibilidad de los voluntarios. Si uno no responde, prueba otro desde tu dispositivo.

Cada cliente guarda su propia copia descargada: la misma URL puede mostrar servidores distintos si las copias se actualizaron en momentos diferentes. Publicar cada dos horas no hace que los clientes descarguen la nueva versión. Los comentarios al principio del YAML indican la hora de consulta del origen en UTC y el número de servidores convertidos para comparar las copias.

Configura la actualización de la suscripción en el cliente **cada dos horas**. En Clash Mi con GitHub Pages, desactiva `prefer-provider-update-interval` y selecciona un intervalo local de dos horas: Pages no permite enviar esta cabecera HTTP personalizada y el valor predeterminado de la aplicación es de 24 horas. El servicio local y el Worker anuncian `profile-update-interval: 2` a los clientes que admiten esa cabecera. En el móvil, la programación depende de si la aplicación está en primer plano o la VPN está conectada; no se garantiza una actualización en segundo plano a la hora exacta.

En el modo de reglas, las conexiones a destinos privados y a dominios chinos incluidos en las listas son directas. Los dominios incluidos que estén fuera de China usan el servidor seleccionado. Para los demás destinos se comprueba la IP. Las IP chinas usan conexión directa y el resto usa el servidor. Las cinco entradas `RULE-SET` hacen referencia a listas descargables de MetaCubeX. Mihomo comprueba sus actualizaciones cada 24 horas. [Datos de las reglas](https://github.com/MetaCubeX/meta-rules-dat/tree/meta/geo)

`VPNGate-Test` conserva todos los servidores y da prioridad a subredes `/24` distintas en los primeros ocho puestos. Para reducir el número de túneles que se abren a la vez al iniciar, Auto y Fallback prueban el mismo conjunto de servidores, limitado a los ocho primeros de la lista. Al iniciar puede haber una prueba automática. `lazy` solo se aplica a las siguientes.

Al principio se selecciona el primer servidor. Si eliges uno a mano, se mantiene hasta que lo cambies. Para automatizar la selección, elige `VPNGate-Auto` dentro de `VPNGate-Test`. Compara la latencia cada 15 minutos con una tolerancia de 100 ms para cambiar de servidor. `VPNGate-Fallback` comprueba la disponibilidad cada 5 minutos y usa el primer servidor de la lista que responde. Estos grupos realizan comprobaciones periódicas mientras están en uso. Las pruebas del núcleo usan `http://cp.cloudflare.com/generate_204`, esperan HTTP **204** y tienen un tiempo de espera de **15000 ms**. Las comprobaciones de Auto y Fallback solo prueban los servidores ya descargados; no actualizan la suscripción. Al cambiar de servidor puede cambiar el país de salida.

Para comprobar la IP de salida en un navegador que respeta el proxy del sistema, activa **System Proxy** y el modo **Rule**. Las solicitudes a `whatismyip.com`, `whatismyipaddress.com`, `ipify.org`, `ipinfo.io` y sus subdominios pasan por `VPNGate-Test` con prioridad sobre las reglas para China. En modo **Global**, selecciona explícitamente `VPNGate-Test` en el grupo independiente `GLOBAL` para utilizar el mismo servidor.

En la web puedes filtrar por región y buscar por nombre de host o IP. Descarga el `.ovpn` original de un servidor o selecciona varios para exportar una lista `proxies:` de Mihomo e incorporarla a una configuración existente. La URL de suscripción incluye el grupo de selección y las reglas. Los perfiles con opciones incompatibles se pueden consultar en la web y se omiten al convertir.

## Ejecutar el servicio en tu dispositivo

Con Node.js 22 o posterior, inicia el servicio local con estos comandos. El proyecto se ejecuta sin dependencias de npm.

```sh
git clone https://github.com/webLiang/vpngate-mihomo-sub.git
cd vpngate-mihomo-sub
node local.mjs
```

En Clash, en el mismo dispositivo, importa `http://127.0.0.1:18788/subscription.yaml`. Mantén el servidor en ejecución mientras descargas o actualizas la suscripción local. Si el puerto está ocupado, puedes cambiarlo con la variable `PORT`. [Explorador local de servidores](http://127.0.0.1:18788/)

El servicio guarda la lista en caché durante cinco minutos. Si el origen deja de responder temporalmente, puede entregar la última copia guardada. `GET /api/servers` devuelve los registros de origen y la hora de consulta.

## Publicar una copia estática

Para desplegar desde tu repositorio en GitHub Pages, abre **Settings → Pages → Source** y selecciona **GitHub Actions**. El flujo de Pages se ejecuta al enviar cambios a `main`, cada dos horas y al iniciarlo manualmente. El entorno de compilación necesita acceso a VPN Gate y a GitHub.

```sh
npm test
npm run build:static -- https://webliang.github.io/vpngate-mihomo-sub/
```

Usa Node.js 24 para generar el sitio estático. Para alojarlo en tu cuenta, sustituye la URL del comando por la dirección HTTPS pública donde publicarás `dist/`, incluida la ruta del repositorio. Sube todo el contenido de `dist/` en una misma publicación. Incluye el sitio web, los datos de los servidores en JSON, la suscripción y cinco archivos de reglas alojados en el mismo sitio.

## Despliegue opcional en Cloudflare Workers

Con Wrangler 4 puedes probar el Worker en local y desplegarlo en tu cuenta de Cloudflare. La configuración incluida sirve el sitio y la suscripción sin una base de datos.

```sh
npx wrangler@4 dev
npx wrangler@4 login
npx wrangler@4 deploy
```

Añade `/subscription.yaml` a la dirección HTTPS que muestre Wrangler e importa esa URL en Clash. Cada ubicación de la red de Cloudflare conserva la lista en caché durante cinco minutos.

## Créditos y licencia

Este proyecto deriva de OpenVPNGate4Mihomo, de RememberOurPromise, y conserva su licencia Unlicense. MetaCubeX mantiene los datos de las reglas. [OpenVPNGate4Mihomo](https://github.com/RememberOurPromise/OpenVPNGate4Mihomo) · [Unlicense](./LICENSE)

VPN Gate proporciona la lista pública y los perfiles de OpenVPN. Los voluntarios administran los servidores. Consulta la política de registro de VPN Gate al decidir cómo usarlos. [Lista de VPN Gate](https://www.vpngate.net/api/iphone/) · [Política de registro](https://www.vpngate.net/en/about_abuse.aspx)
