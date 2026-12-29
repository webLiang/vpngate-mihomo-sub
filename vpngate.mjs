const feedURL = 'https://www.vpngate.net/api/iphone/';
const headerFields = [
  'HostName', 'IP', 'Score', 'Ping', 'Speed', 'CountryLong', 'CountryShort',
  'NumVpnSessions', 'Uptime', 'TotalUsers', 'TotalTraffic', 'LogType', 'Operator',
  'Message', 'OpenVPN_ConfigData_Base64',
];

function* csvRecords(text) {
  let row = [];
  let start = 0;
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"' && i === start) {
      quoted = true;
    } else if (ch === '"' && quoted) {
      if (text[i + 1] === '"') i++;
      else quoted = false;
    } else if (!quoted && (ch === ',' || ch === '\r' || ch === '\n')) {
      row.push(unquote(text.slice(start, i)));
      if (ch !== ',') {
        yield row;
        row = [];
        if (ch === '\r' && text[i + 1] === '\n') i++;
      }
      start = i + 1;
    }
  }
  if (quoted) throw new Error('Unterminated quoted field in VPN Gate CSV');
  if (start < text.length || row.length > 0) {
    row.push(unquote(text.slice(start)));
    yield row;
  }
}

function unquote(field) {
  return field.startsWith('"') && field.endsWith('"')
    ? field.slice(1, -1).replaceAll('""', '"')
    : field;
}

function metric(field) {
  const value = Number(field);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

export function parseVpnGateCSV(raw) {
  let headers;
  const servers = [];
  for (const row of csvRecords(raw.replace(/^\uFEFF/, ''))) {
    if (!headers) {
      if (row[0] !== '#HostName') continue;
      row[0] = 'HostName';
      if (!headerFields.every(key => row.includes(key))) {
        throw new Error('VPN Gate CSV is missing expected columns');
      }
      headers = row;
      continue;
    }
    if (row.length < headers.length) continue;
    if (row.length > headers.length) {
      // Some operators supply unquoted commas in Message. The config is the last column.
      const messageIndex = headers.length - 2;
      if (headers[messageIndex] !== 'Message' || headers.at(-1) !== 'OpenVPN_ConfigData_Base64') continue;
      const messageParts = row.splice(messageIndex, row.length - headers.length + 1);
      row.splice(messageIndex, 0, messageParts.join(','));
    }
    const fields = Object.fromEntries(headers.map((header, index) => [header, row[index]]));
    const ip = fields.IP.trim();
    const configDataBase64 = fields.OpenVPN_ConfigData_Base64.trim();
    if (!ip || !/^[A-Za-z0-9+/]+={0,2}$/.test(configDataBase64)) continue;
    servers.push({
      hostName: fields.HostName.trim(),
      ip,
      score: metric(fields.Score),
      ping: metric(fields.Ping),
      speed: metric(fields.Speed),
      countryLong: fields.CountryLong.trim(),
      countryShort: fields.CountryShort.trim(),
      numSessions: metric(fields.NumVpnSessions),
      uptime: metric(fields.Uptime),
      totalUsers: metric(fields.TotalUsers),
      totalTraffic: metric(fields.TotalTraffic),
      logType: fields.LogType,
      operator: fields.Operator,
      message: fields.Message,
      configDataBase64,
    });
  }
  if (!headers) throw new Error('VPN Gate response is missing the CSV header');
  if (!servers.length) throw new Error('VPN Gate returned no valid servers');
  return servers;
}

export async function fetchServers() {
  const response = await fetch(feedURL, {
    headers: { Accept: 'text/plain,*/*', 'User-Agent': 'vpngate-mihomo-sub/0.1.0' },
    // The feed includes a full inline OpenVPN profile for each relay. A slow
    // transfer can take over a minute even when the server responds promptly.
    signal: AbortSignal.timeout(120_000),
  });
  if (!response.ok) {
    await response.body?.cancel();
    const error = new Error(`VPN Gate returned HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  const servers = parseVpnGateCSV(await response.text());
  return { fetchedAt: new Date().toISOString(), count: servers.length, servers };
}
