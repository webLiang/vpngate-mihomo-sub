# vpngate-mihomo-sub

[English](./README.md) · [简体中文](./README.zh-CN.md) · [Español](./README.es.md) · [हिन्दी](./README.hi.md) · [العربية](./README.ar.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

Importa los servidores públicos de VPN Gate en Clash Verge Rev mediante una suscripción de Mihomo. Tu dispositivo se conecta directamente al servidor voluntario que elijas. También puedes buscar servidores en el sitio web y descargar sus perfiles de OpenVPN.

[Explorar servidores](https://webliang.github.io/vpngate-mihomo-sub/?lang=es) · [Descargar la suscripción](https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml) · [GitHub](https://github.com/webLiang/vpngate-mihomo-sub)

## Conectarse con Clash Verge Rev

Copia esta URL de suscripción. La dirección se mantiene cuando cambia la lista de servidores.

```text
https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml
```

1. Descarga el instalador oficial de Clash Verge Rev para tu sistema operativo y procesador. Una vez instalada la aplicación, comprueba en los ajustes la **versión del núcleo Mihomo**. Usa la **v1.19.26 o posterior** para los servidores OpenVPN que emplean cifrado CBC. [Descargas oficiales](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest)
2. Abre **Profiles / Subscriptions** (suscripciones), pega la URL y pulsa **Import** (importar). Selecciona la tarjeta del nuevo perfil para activarlo.
3. Activa el modo **Rule** (reglas). En **Proxies**, abre el grupo **VPNGate-Test**, ejecuta la prueba de latencia y selecciona un servidor que responda. La bandera, la región y la IP permiten distinguirlos.
4. Para usar un navegador que respete la configuración de proxy del sistema, activa **System Proxy**. Si quieres incluir aplicaciones que ignoran esa configuración, activa **TUN Mode**. El sistema puede pedirte permisos.

![Guía ilustrada para importar la suscripción y elegir un servidor en Clash Verge Rev](./docs/images/es-guide.png)

*Activa el perfil importado y elige un servidor en VPNGate-Test.*

## Actualizaciones, reglas y exportaciones

GitHub Actions tiene programada la generación de la suscripción pública **cada dos horas**. Si la compilación falla, la última versión publicada sigue disponible. Actualiza el perfil en Clash para obtenerla. El número de servidores varía según la disponibilidad de los voluntarios. Si uno no responde, prueba otro desde tu dispositivo.

En el modo de reglas, las conexiones a destinos privados y a dominios chinos incluidos en las listas son directas. Los dominios incluidos que estén fuera de China usan el servidor seleccionado. Para los demás destinos se comprueba la IP. Las IP chinas usan conexión directa y el resto usa el servidor. Las cinco entradas `RULE-SET` hacen referencia a listas descargables de MetaCubeX. Mihomo comprueba sus actualizaciones cada 24 horas. [Datos de las reglas](https://github.com/MetaCubeX/meta-rules-dat/tree/meta/geo)

`VPNGate-Test` selecciona inicialmente el primer servidor. Si eliges uno a mano, se mantiene hasta que lo cambies. Para automatizar la selección, elige `VPNGate-Auto` dentro de `VPNGate-Test`. Compara la latencia cada 15 minutos con una tolerancia de 100 ms para cambiar de servidor. `VPNGate-Fallback` comprueba la disponibilidad cada 5 minutos y usa el primer servidor de la lista que responde. Estos grupos realizan comprobaciones periódicas mientras están en uso. Al cambiar de servidor puede cambiar el país de salida.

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
