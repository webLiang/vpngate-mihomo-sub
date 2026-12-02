const messages = {
  en: {
    browser: 'Server browser', readme: 'Readme', language: 'Language', subscription: 'Mihomo subscription',
    intro: 'Import this URL in Clash Verge Rev to receive updated servers and routing rules.', copyURL: 'Copy URL',
    guide: 'How to use this subscription', install: 'Download and install Clash Verge Rev.',
    importStep: 'Copy the URL above. In Profiles, paste it into the subscription URL field, then select Import.',
    activate: 'Activate the profile, switch to Rule mode and choose a server in Proxies → VPNGate-Test.',
    diagram: 'Illustrated subscription setup guide', nodes: 'Public servers', refresh: 'Refresh list',
    search: 'Search servers', placeholder: 'Search by host, IP, country or operator', countryFilter: 'Filter by country or region',
    allCountries: 'All countries and regions', sort: 'Sort servers', highestScore: 'Highest score first', lowestLatency: 'Lowest latency first',
    fastest: 'Highest speed first', mostSessions: 'Most sessions first', longestUptime: 'Longest uptime first',
    export: 'Export Mihomo YAML', selectAll: 'Select all matching servers', country: 'Country / region', host: 'Host / IP',
    score: 'Score', ping: 'Latency', speed: 'Speed', sessions: 'Sessions', config: 'Config', close: 'Close',
    details: 'Server details', format: 'Export format', preview: 'Configuration preview', edit: 'Edit Mihomo YAML',
    copyConfig: 'Copy config', download: 'Download {ext}', view: 'View', selectServer: 'Select {ip}', viewServer: 'View config for {ip}',
    unknown: 'Unknown', loading: 'Loading servers…', noMatch: 'No matching servers. Try another search or filter.',
    none: 'No servers available.', updated: 'Updated {time}', loadError: 'Could not load the server list.',
    retry: 'Select Refresh list to try again.', network: 'Check your connection or try again later.', invalidData: 'The server returned an invalid list.',
    transport: 'Transport', uptime: 'Uptime', users: 'Total users', traffic: 'Total traffic', logs: 'Log retention',
    operator: 'Operator', notes: 'Notes', bulkStats: 'Selected {selected} · Exportable {count}',
    copiedConfig: 'Config copied', copiedURL: 'Subscription URL copied', manual: 'Text selected. Copy it manually.',
    decodeError: 'Unable to decode the OpenVPN profile.', skipped: 'This profile could not be converted to Mihomo.',
  },
  'zh-CN': {
    browser: '节点浏览器', readme: '使用文档', language: '语言', subscription: 'Mihomo 订阅',
    intro: '在 Clash Verge Rev 中导入此地址，获取最新节点和分流规则。', copyURL: '复制地址',
    guide: '如何使用订阅', install: '下载并安装 Clash Verge Rev。',
    importStep: '复制上方地址，打开「订阅」，粘贴到订阅链接输入框后点击「导入」。',
    activate: '启用新配置，切换到「规则」模式，在「代理 → VPNGate-Test」里选一个节点。',
    diagram: '订阅导入步骤图解', nodes: '公共节点', refresh: '刷新列表', search: '搜索节点',
    placeholder: '搜索主机、IP、国家或运营者', countryFilter: '按国家或地区筛选', allCountries: '全部国家和地区',
    sort: '节点排序', highestScore: '评分从高到低', lowestLatency: '延迟从低到高', fastest: '速度从高到低',
    mostSessions: '在线会话从多到少', longestUptime: '运行时间从长到短', export: '导出 Mihomo YAML',
    selectAll: '选择全部筛选结果', country: '国家 / 地区', host: '主机 / IP', score: '评分', ping: '延迟', speed: '速度',
    sessions: '在线会话', config: '配置', close: '关闭', details: '节点详情', format: '导出格式', preview: '配置预览',
    edit: '编辑 Mihomo YAML', copyConfig: '复制配置', download: '下载 {ext}', view: '查看', selectServer: '选择 {ip}',
    viewServer: '查看 {ip} 的配置', unknown: '未知', loading: '正在获取节点…', noMatch: '没有匹配的节点，请调整筛选条件。',
    none: '暂无节点。', updated: '更新于 {time}', loadError: '节点列表获取失败。', retry: '点击「刷新列表」重试。',
    network: '请检查网络连接或稍后重试。', invalidData: '服务返回的节点列表格式无效。', transport: '传输协议', uptime: '运行时间',
    users: '累计用户', traffic: '累计流量', logs: '日志保留', operator: '运营者', notes: '节点说明', bulkStats: '已选 {selected} 个节点，可导出 {count} 个',
    copiedConfig: '配置已复制', copiedURL: '订阅地址已复制', manual: '已选中文本，请手动复制。', decodeError: '无法解码 OpenVPN 配置。',
    skipped: '此配置无法转换为 Mihomo 节点。',
  },
  es: {
    browser: 'Explorador de servidores', readme: 'Documentación', language: 'Idioma', subscription: 'Suscripción de Mihomo',
    intro: 'Importa esta URL en Clash Verge Rev para recibir nuevos servidores y reglas de enrutamiento.', copyURL: 'Copiar URL',
    guide: 'Cómo usar la suscripción', install: 'Descarga e instala Clash Verge Rev.',
    importStep: 'Copia la URL de arriba. En Perfiles, pégala en el campo de suscripción y selecciona Importar.',
    activate: 'Activa el perfil, cambia al modo Regla y elige un servidor en Proxies → VPNGate-Test.',
    diagram: 'Guía ilustrada para importar la suscripción', nodes: 'Servidores públicos', refresh: 'Actualizar lista',
    search: 'Buscar servidores', placeholder: 'Buscar por host, IP, país u operador', countryFilter: 'Filtrar por país o región',
    allCountries: 'Todos los países y regiones', sort: 'Ordenar servidores', highestScore: 'Mayor puntuación', lowestLatency: 'Menor latencia',
    fastest: 'Mayor velocidad', mostSessions: 'Más sesiones', longestUptime: 'Mayor tiempo activo', export: 'Exportar YAML de Mihomo',
    selectAll: 'Seleccionar los servidores del filtro', country: 'País / región', host: 'Host / IP', score: 'Puntuación', ping: 'Latencia',
    speed: 'Velocidad', sessions: 'Sesiones', config: 'Configuración', close: 'Cerrar', details: 'Detalles del servidor',
    format: 'Formato de exportación', preview: 'Vista previa de la configuración', edit: 'Editar YAML de Mihomo',
    copyConfig: 'Copiar configuración', download: 'Descargar {ext}', view: 'Ver', selectServer: 'Seleccionar {ip}', viewServer: 'Ver configuración de {ip}',
    unknown: 'Desconocido', loading: 'Cargando servidores…', noMatch: 'No hay coincidencias. Prueba con otra búsqueda o filtro.',
    none: 'No hay servidores disponibles.', updated: 'Actualizado el {time}', loadError: 'No se pudo cargar la lista de servidores.',
    retry: 'Selecciona Actualizar lista para volver a intentarlo.', network: 'Comprueba la conexión o inténtalo más tarde.',
    invalidData: 'El servidor devolvió una lista no válida.', transport: 'Transporte', uptime: 'Tiempo activo', users: 'Usuarios totales',
    traffic: 'Tráfico total', logs: 'Conservación de registros', operator: 'Operador', notes: 'Notas', bulkStats: 'Seleccionados {selected} · Exportables {count}',
    copiedConfig: 'Configuración copiada', copiedURL: 'URL de suscripción copiada', manual: 'Texto seleccionado. Cópialo manualmente.',
    decodeError: 'No se pudo decodificar el perfil OpenVPN.', skipped: 'No se pudo convertir este perfil a Mihomo.',
  },
  hi: {
    browser: 'सर्वर ब्राउज़र', readme: 'दस्तावेज़', language: 'भाषा', subscription: 'Mihomo सदस्यता',
    intro: 'सर्वर और रूटिंग नियमों के अपडेट पाने के लिए यह URL Clash Verge Rev में इंपोर्ट करें।', copyURL: 'URL कॉपी करें',
    guide: 'सदस्यता कैसे इस्तेमाल करें', install: 'Clash Verge Rev डाउनलोड करके इंस्टॉल करें।',
    importStep: 'ऊपर दिया URL कॉपी करें। Profiles में सदस्यता URL के फ़ील्ड में इसे पेस्ट करें और Import चुनें।',
    activate: 'प्रोफ़ाइल सक्रिय करें, Rule मोड चुनें और Proxies → VPNGate-Test में एक सर्वर चुनें।',
    diagram: 'सदस्यता इंपोर्ट करने की सचित्र मार्गदर्शिका', nodes: 'सार्वजनिक सर्वर', refresh: 'सूची रीफ़्रेश करें',
    search: 'सर्वर खोजें', placeholder: 'होस्ट, IP, देश या संचालक से खोजें', countryFilter: 'देश या क्षेत्र से फ़िल्टर करें',
    allCountries: 'सभी देश और क्षेत्र', sort: 'सर्वर क्रम', highestScore: 'सबसे अधिक स्कोर पहले', lowestLatency: 'सबसे कम विलंब पहले',
    fastest: 'सबसे तेज़ पहले', mostSessions: 'सबसे अधिक सत्र पहले', longestUptime: 'सबसे लंबा अपटाइम पहले', export: 'Mihomo YAML एक्सपोर्ट करें',
    selectAll: 'फ़िल्टर से मिले सभी सर्वर चुनें', country: 'देश / क्षेत्र', host: 'होस्ट / IP', score: 'स्कोर', ping: 'विलंब', speed: 'गति',
    sessions: 'सत्र', config: 'कॉन्फ़िगरेशन', close: 'बंद करें', details: 'सर्वर का विवरण', format: 'एक्सपोर्ट फ़ॉर्मैट',
    preview: 'कॉन्फ़िगरेशन का पूर्वावलोकन', edit: 'Mihomo YAML संपादित करें', copyConfig: 'कॉन्फ़िगरेशन कॉपी करें', download: '{ext} डाउनलोड करें',
    view: 'देखें', selectServer: '{ip} चुनें', viewServer: '{ip} का कॉन्फ़िगरेशन देखें', unknown: 'अज्ञात', loading: 'सर्वर लोड हो रहे हैं…',
    noMatch: 'कोई सर्वर नहीं मिला। खोज या फ़िल्टर बदलें।', none: 'कोई सर्वर उपलब्ध नहीं है।', updated: 'अपडेट का समय {time}',
    loadError: 'सर्वर सूची लोड नहीं हो सकी।', retry: 'दोबारा कोशिश करने के लिए सूची रीफ़्रेश करें।', network: 'कनेक्शन जाँचें या कुछ देर बाद फिर कोशिश करें।',
    invalidData: 'सर्वर से अमान्य सूची मिली।', transport: 'ट्रांसपोर्ट', uptime: 'अपटाइम', users: 'कुल उपयोगकर्ता', traffic: 'कुल ट्रैफ़िक',
    logs: 'लॉग रखने की अवधि', operator: 'संचालक', notes: 'टिप्पणी', bulkStats: 'चुने गए {selected} · एक्सपोर्ट योग्य {count}',
    copiedConfig: 'कॉन्फ़िगरेशन कॉपी हो गया', copiedURL: 'सदस्यता URL कॉपी हो गया', manual: 'टेक्स्ट चुन लिया गया है। इसे मैन्युअल रूप से कॉपी करें।',
    decodeError: 'OpenVPN प्रोफ़ाइल डिकोड नहीं हो सकी।', skipped: 'इस प्रोफ़ाइल को Mihomo में नहीं बदला जा सका।',
  },
  ar: {
    browser: 'متصفح الخوادم', readme: 'دليل المشروع', language: 'اللغة', subscription: 'اشتراك Mihomo',
    intro: 'استورد هذا الرابط في Clash Verge Rev لتلقّي تحديثات الخوادم وقواعد التوجيه.', copyURL: 'نسخ الرابط',
    guide: 'كيفية استخدام الاشتراك', install: 'نزّل Clash Verge Rev وثبّته.',
    importStep: 'انسخ الرابط أعلاه. افتح الملفات الشخصية (Profiles)، والصقه في حقل رابط الاشتراك، ثم اختر استيراد (Import).',
    activate: 'فعّل الملف واختر وضع القواعد (Rule). من قسم الوكلاء (Proxies)، اختر خادمًا ضمن VPNGate-Test.',
    diagram: 'دليل مصوّر لاستيراد الاشتراك', nodes: 'الخوادم العامة', refresh: 'تحديث القائمة',
    search: 'البحث عن خوادم', placeholder: 'ابحث بالمضيف أو عنوان IP أو البلد أو المشغّل', countryFilter: 'التصفية حسب البلد أو المنطقة',
    allCountries: 'جميع البلدان والمناطق', sort: 'ترتيب الخوادم', highestScore: 'الأعلى تقييمًا أولًا', lowestLatency: 'الأقل تأخيرًا أولًا',
    fastest: 'الأسرع أولًا', mostSessions: 'الأكثر جلسات أولًا', longestUptime: 'الأطول تشغيلًا أولًا', export: 'تصدير ملف Mihomo YAML',
    selectAll: 'تحديد كل الخوادم المطابقة', country: 'البلد / المنطقة', host: 'المضيف / IP', score: 'التقييم', ping: 'زمن الاستجابة',
    speed: 'السرعة', sessions: 'الجلسات', config: 'الإعدادات', close: 'إغلاق', details: 'تفاصيل الخادم', format: 'صيغة التصدير',
    preview: 'معاينة الإعدادات', edit: 'تعديل ملف Mihomo YAML', copyConfig: 'نسخ الإعدادات', download: 'تنزيل {ext}',
    view: 'عرض', selectServer: 'تحديد {ip}', viewServer: 'عرض إعدادات {ip}', unknown: 'غير معروف', loading: 'جارٍ تحميل الخوادم…',
    noMatch: 'لا توجد خوادم مطابقة. غيّر البحث أو عوامل التصفية.', none: 'لا توجد خوادم متاحة.', updated: 'آخر تحديث {time}',
    loadError: 'تعذّر تحميل قائمة الخوادم.', retry: 'اختر تحديث القائمة للمحاولة مجددًا.', network: 'تحقّق من الاتصال أو حاول لاحقًا.',
    invalidData: 'أعاد الخادم قائمة غير صالحة.', transport: 'بروتوكول النقل', uptime: 'مدة التشغيل', users: 'إجمالي المستخدمين',
    traffic: 'إجمالي البيانات', logs: 'مدة الاحتفاظ بالسجلات', operator: 'المشغّل', notes: 'ملاحظات', bulkStats: 'المحدد {selected} · القابل للتصدير {count}',
    copiedConfig: 'نُسخت الإعدادات', copiedURL: 'نُسخ رابط الاشتراك', manual: 'تم تحديد النص. يُرجى نسخه يدويًا.',
    decodeError: 'تعذّرت قراءة ملف OpenVPN.', skipped: 'تعذّر تحويل هذا الملف إلى صيغة Mihomo.',
  },
};

export function isLocale(value) {
  return Object.hasOwn(messages, value);
}

export function translate(locale, key, values = {}) {
  return messages[locale][key].replace(/\{(\w+)\}/g, (_, name) => values[name]);
}

// These are the diagnostics returned by the shared converter, including stored snapshots.
const diagnostics = [
  ['OpenVPN profile is empty or exceeds the size limit', 'OpenVPN 配置为空或超出大小限制。', 'El perfil OpenVPN está vacío o es demasiado grande.', 'OpenVPN प्रोफ़ाइल खाली है या सीमा से बड़ी है।', 'ملف OpenVPN فارغ أو يتجاوز الحجم المسموح.'],
  ['Could not decode the OpenVPN profile', '无法解码 OpenVPN 配置。', 'No se pudo decodificar el perfil OpenVPN.', 'OpenVPN प्रोफ़ाइल डिकोड नहीं हो सकी।', 'تعذّرت قراءة ملف OpenVPN.'],
  ['Incomplete or duplicate certificate or key block', '证书或密钥块不完整或重复', 'Bloque de certificado o clave incompleto o duplicado', 'प्रमाणपत्र या कुंजी का ब्लॉक अधूरा है या दोहराया गया है', 'كتلة الشهادة أو المفتاح ناقصة أو مكررة'],
  ['Unsupported directive', '不支持的指令', 'Directiva no compatible', 'असमर्थित निर्देश', 'تعليمة غير مدعومة'],
  ['Duplicate directive or missing argument', '指令重复或缺少参数', 'Directiva duplicada o argumento ausente', 'निर्देश दोहराया गया है या तर्क मौजूद नहीं है', 'تعليمة مكررة أو وسيط مفقود'],
  ['Invalid server IPv4 address', '节点 IPv4 地址无效。', 'Dirección IPv4 del servidor no válida.', 'सर्वर का IPv4 पता अमान्य है।', 'عنوان IPv4 للخادم غير صالح.'],
  ['Only dev tun is supported', '仅支持 dev tun。', 'Solo se admite dev tun.', 'केवल dev tun समर्थित है।', 'يُدعم dev tun فقط.'],
  ['remote must specify the listed server IP and a port', 'remote 需要指定列表中的节点 IP 和端口。', 'remote debe indicar la IP del servidor listado y un puerto.', 'remote में सूची वाला सर्वर IP और पोर्ट होना चाहिए।', 'يجب أن يحتوي remote على عنوان الخادم المدرج ومنفذ.'],
  ['remote port is out of range', 'remote 端口超出范围。', 'Puerto de remote fuera de rango.', 'remote का पोर्ट सीमा से बाहर है।', 'منفذ remote خارج النطاق.'],
  ['Unsupported transport protocol', '传输协议不受支持。', 'Protocolo de transporte no compatible.', 'ट्रांसपोर्ट प्रोटोकॉल समर्थित नहीं है।', 'بروتوكول النقل غير مدعوم.'],
  ['Unsupported cipher or cipher negotiation list', '加密算法或协商列表不受支持。', 'Cifrado o lista de negociación no compatibles.', 'सिफ़र या उसकी वार्ता सूची समर्थित नहीं है।', 'خوارزمية التشفير أو قائمة التفاوض غير مدعومة.'],
  ['Unsupported auth algorithm', 'auth 算法不受支持。', 'Algoritmo auth no compatible.', 'auth एल्गोरिदम समर्थित नहीं है।', 'خوارزمية auth غير مدعومة.'],
  ['An inline PEM CA, client certificate and private key are required', '配置需要内嵌 PEM 格式的 CA、客户端证书和私钥。', 'Se requieren una CA, un certificado de cliente y una clave privada en bloques PEM integrados.', 'प्रोफ़ाइल में PEM प्रारूप का CA, क्लाइंट प्रमाणपत्र और निजी कुंजी होनी चाहिए।', 'يلزم تضمين شهادة الجهة المصدرة وشهادة العميل ومفتاحه الخاص بتنسيق PEM.'],
  ['CA, client certificate or private key validation failed', 'CA、客户端证书或私钥校验失败。', 'Falló la validación de la CA, el certificado del cliente o la clave privada.', 'CA, क्लाइंट प्रमाणपत्र या निजी कुंजी का सत्यापन विफल रहा।', 'تعذّر التحقق من شهادة الجهة المصدرة أو شهادة العميل أو مفتاحه الخاص.'],
  ['Duplicate server name. Kept the first entry.', '已保留第一个同名节点。', 'Nombre duplicado. Se conservó la primera entrada.', 'सर्वर का नाम दोहराया गया है। पहली प्रविष्टि रखी गई।', 'اسم الخادم مكرر. تم الاحتفاظ بالإدخال الأول.'],
];

export function localizeWarning(locale, warning) {
  const separator = ' · ';
  const index = warning.indexOf(separator);
  const label = index < 0 ? '' : warning.slice(0, index);
  const reason = index < 0 ? warning : warning.slice(index + separator.length);
  const entry = diagnostics.find(([english]) => reason === english || reason.startsWith(english + ': '));
  let description = translate(locale, 'skipped');
  if (entry) {
    const column = ['en', 'zh-CN', 'es', 'hi', 'ar'].indexOf(locale);
    description = entry[column] + reason.slice(entry[0].length);
  }
  return (label && label !== 'Unknown server' ? label + separator : '') + description;
}
