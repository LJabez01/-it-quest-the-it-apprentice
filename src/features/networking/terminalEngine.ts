// ============================================================
// Simulated Windows networking commands.
// It does NOT run on the real OS or network — it only produces
// realistic output based on a simulated network state.
// ============================================================
import type { NetScenarioId } from '../../types';
import { hashString } from '../../utils/text';

export interface NetState {
  hostname: string;
  ssid: string;
  mac: string;
  dhcp: boolean;
  ip: string | null; // null = released
  mask: string;
  gateway: string; // '' = none
  dns: string[];
  dnsManual: boolean;
  dhcpServer: string;
  routerIp: string; // the REAL router on the LAN
  lanHosts: string[];
  internet: boolean;
  dnsWorks: boolean; // does the configured DNS server work
  dhcpAvailable: boolean; // is a DHCP server answering
  renew?: { ip: string; mask: string; gateway: string; dns: string[]; dnsWorks: boolean; internet: boolean };
}

const base = (): NetState => ({
  hostname: 'BYNHN-PC-057',
  ssid: 'Bayanihan-Office',
  mac: '3C-A9-F4-12-7B-9E',
  dhcp: true,
  ip: '192.168.1.57',
  mask: '255.255.255.0',
  gateway: '192.168.1.1',
  dns: ['192.168.1.1'],
  dnsManual: false,
  dhcpServer: '192.168.1.1',
  routerIp: '192.168.1.1',
  lanHosts: ['192.168.1.10', '192.168.1.20', '192.168.1.30', '192.168.1.44'],
  internet: true,
  dnsWorks: true,
  dhcpAvailable: true,
});

const opsApipa = (): NetState => ({
  ...base(),
  hostname: 'BYNHN-OPS-LT14',
  ssid: 'Bayanihan-Warehouse',
  ip: '169.254.33.7',
  mask: '255.255.0.0',
  gateway: '',
  dns: [],
  dhcpServer: '',
  routerIp: '192.168.20.1',
  lanHosts: ['192.168.20.10'],
  dhcpAvailable: false,
});

export const NET_SCENARIOS: Record<NetScenarioId, () => NetState> = {
  healthy: base,
  free: base,
  'dns-broken': () => ({ ...base(), dns: ['10.99.0.53'], dnsManual: true, dnsWorks: false }),
  'dns-typo': () => ({ ...base(), hostname: 'BYNHN-OPS-PC22', ip: '192.168.1.122', dns: ['8.8.8.80'], dnsManual: true, dnsWorks: false }),
  'dns-fixed': () => ({ ...base(), hostname: 'BYNHN-PC-057' }),
  'dhcp-fail': opsApipa,
  'dhcp-fixed': () => ({ ...opsApipa(), dhcpAvailable: true, renew: { ip: '192.168.20.112', mask: '255.255.255.0', gateway: '192.168.20.1', dns: ['192.168.20.1'], dnsWorks: true, internet: true } }),
  'no-internet-isp': () => ({ ...base(), internet: false }),
  'wrong-gateway': () => ({ ...base(), hostname: 'BYNHN-FIN-PC88', dhcp: false, ip: '192.168.1.88', gateway: '192.168.1.254', dhcpServer: '' }),
};

const KNOWN_HOSTS: Record<string, string> = {
  'google.com': '142.250.66.78',
  'www.google.com': '142.250.66.68',
  'facebook.com': '157.240.22.35',
  'youtube.com': '142.250.70.238',
  'bayanihancorp.ph': '203.177.12.40',
  'cloudflare.com': '104.16.132.229',
  'github.com': '20.205.243.166',
  'microsoft.com': '20.70.246.20',
};

const isIp = (s: string) => /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.test(s) && s.split('.').every((n) => Number(n) <= 255);
const toInt = (ip: string) => ip.split('.').reduce((a, n) => (a << 8) + Number(n), 0) >>> 0;
const sameNet = (a: string, b: string, mask: string) => (toInt(a) & toInt(mask)) === (toInt(b) & toInt(mask));
const isApipa = (ip: string | null) => !!ip && ip.startsWith('169.254.');

function resolveHost(name: string): string {
  const n = name.toLowerCase();
  if (KNOWN_HOSTS[n]) return KNOWN_HOSTS[n];
  const h = hashString(n);
  return `${(h % 150) + 50}.${(h >> 8) % 255}.${(h >> 16) % 255}.${((h >> 24) % 250) + 2}`;
}

export interface CmdResult {
  output: string;
  events: string[];
  clear?: boolean;
}

function pad(label: string) {
  // Windows-style dotted labels
  const width = 36;
  let s = '   ' + label + ' ';
  while (s.length < width) s += '. ';
  return s.slice(0, width) + ': ';
}

function ipconfigText(s: NetState, all: boolean): string {
  const lines: string[] = ['', 'Windows IP Configuration', ''];
  if (all) {
    lines.push(pad('Host Name') + s.hostname, pad('Primary Dns Suffix') + '', pad('Node Type') + 'Hybrid', pad('IP Routing Enabled') + 'No', '');
  }
  lines.push('', 'Wireless LAN adapter Wi-Fi:', '');
  lines.push(pad('Connection-specific DNS Suffix') + (s.dhcp && s.ip && !isApipa(s.ip) ? 'bayanihan.local' : ''));
  if (all) {
    lines.push(pad('Description') + 'Intel(R) Wi-Fi 6 AX201 160MHz', pad('Physical Address') + s.mac, pad('DHCP Enabled') + (s.dhcp ? 'Yes' : 'No'), pad('Autoconfiguration Enabled') + 'Yes');
  }
  if (s.ip) {
    lines.push(pad(isApipa(s.ip) ? 'Autoconfiguration IPv4 Address' : 'IPv4 Address') + s.ip + (all ? (isApipa(s.ip) ? '(Preferred)' : '(Preferred)') : ''));
    lines.push(pad('Subnet Mask') + s.mask);
  }
  if (all && s.dhcp && s.ip && !isApipa(s.ip)) {
    lines.push(pad('Lease Obtained') + 'Wednesday, December 16, 2026 7:58:12 AM', pad('Lease Expires') + 'Thursday, December 17, 2026 7:58:12 AM');
  }
  lines.push(pad('Default Gateway') + (s.ip ? s.gateway : ''));
  if (all) {
    if (s.dhcp && s.dhcpServer && s.ip && !isApipa(s.ip)) lines.push(pad('DHCP Server') + s.dhcpServer);
    lines.push(pad('DNS Servers') + (s.dns[0] ?? ''));
    s.dns.slice(1).forEach((d) => lines.push(' '.repeat(39) + d));
    lines.push(pad('NetBIOS over Tcpip') + 'Enabled');
  }
  return lines.join('\n');
}

type Reach = { ok: true; ms: () => number; ttl: number } | { ok: false; kind: 'timeout' | 'unreachable' | 'general' };

function reach(s: NetState, target: string): Reach {
  if (target.startsWith('127.')) return { ok: true, ms: () => 0, ttl: 128 };
  if (!s.ip) return { ok: false, kind: 'general' };
  if (target === s.ip) return { ok: true, ms: () => 0, ttl: 128 };
  if (isApipa(s.ip)) return sameNet(target, s.ip, s.mask) ? { ok: false, kind: 'timeout' } : { ok: false, kind: 'general' };
  if (sameNet(target, s.ip, s.mask)) {
    if (target === s.routerIp || s.lanHosts.includes(target)) return { ok: true, ms: () => 1 + Math.floor(Math.random() * 4), ttl: target === s.routerIp ? 64 : 128 };
    return { ok: false, kind: 'unreachable' };
  }
  // different network → needs the correct gateway
  if (!s.gateway) return { ok: false, kind: 'general' };
  if (s.gateway !== s.routerIp) return { ok: false, kind: 'unreachable' };
  if (!s.internet) return { ok: false, kind: 'timeout' };
  return { ok: true, ms: () => 18 + Math.floor(Math.random() * 14), ttl: 117 };
}

function ping(s: NetState, args: string[]): CmdResult {
  const events = ['cmd:ping'];
  const nIdx = args.findIndex((a) => a.toLowerCase() === '-n');
  const count = nIdx >= 0 ? Math.min(10, Math.max(1, Number(args[nIdx + 1]) || 4)) : 4;
  const target = args.find((a, i) => !a.startsWith('-') && !(nIdx >= 0 && i === nIdx + 1));
  if (!target) return { output: '\nUsage: ping [-n count] target_name\n\nExample: ping 8.8.8.8   or   ping google.com', events };
  let ip = target;
  let header = target;
  if (!isIp(target)) {
    events.push('cmd:ping:name');
    const canResolve = s.ip && !isApipa(s.ip) && s.dns.length > 0 && s.dnsWorks && (s.internet || target.endsWith('.local'));
    const dnsReachable = s.dns[0] && reach(s, s.dns[0]).ok;
    if (!canResolve || !dnsReachable) {
      events.push('cmd:ping:fail');
      return { output: `Ping request could not find host ${target}. Please check the name and try again.`, events };
    }
    ip = resolveHost(target);
    header = `${target} [${ip}]`;
  } else {
    events.push('cmd:ping:ip');
  }
  const r = reach(s, ip);
  if (!r.ok && r.kind === 'general') {
    events.push('cmd:ping:fail');
    return { output: `\nPinging ${header} with 32 bytes of data:\n${Array(count).fill('PING: transmit failed. General failure.').join('\n')}\n\nPing statistics for ${ip}:\n    Packets: Sent = ${count}, Received = 0, Lost = ${count} (100% loss),`, events };
  }
  const lines = [`\nPinging ${header} with 32 bytes of data:`];
  const times: number[] = [];
  for (let i = 0; i < count; i++) {
    if (r.ok) {
      const t = r.ms();
      times.push(t);
      lines.push(`Reply from ${ip}: bytes=32 time${t < 1 ? '<1' : '='}${Math.max(1, t)}ms TTL=${r.ttl}`);
    } else if (r.kind === 'timeout') lines.push('Request timed out.');
    else lines.push(`Reply from ${s.ip}: Destination host unreachable.`);
  }
  const received = r.ok ? count : r.kind === 'unreachable' ? count : 0;
  const lost = count - received;
  lines.push('', `Ping statistics for ${ip}:`, `    Packets: Sent = ${count}, Received = ${received}, Lost = ${lost} (${Math.round((lost / count) * 100)}% loss),`);
  if (r.ok) {
    const mn = Math.max(1, Math.min(...times));
    const mx = Math.max(1, ...times);
    const avg = Math.max(1, Math.round(times.reduce((a, b) => a + b, 0) / times.length));
    lines.push('Approximate round trip times in milli-seconds:', `    Minimum = ${mn}ms, Maximum = ${mx}ms, Average = ${avg}ms`);
    events.push('cmd:ping:ok');
  } else events.push('cmd:ping:fail');
  return { output: lines.join('\n'), events };
}

function nslookup(s: NetState, args: string[]): CmdResult {
  const events = ['cmd:nslookup'];
  const target = args[0];
  const server = s.dns[0];
  if (!server || !s.ip || isApipa(s.ip)) {
    return { output: `*** Default servers are not available\nServer:  UnKnown\nAddress:  127.0.0.1\n\n${target ? `*** UnKnown can't find ${target}: No response from server` : ''}`, events };
  }
  const serverReachable = reach(s, server).ok;
  if (!s.dnsWorks || !serverReachable) {
    return { output: `DNS request timed out.\n    timeout was 2 seconds.\nServer:  UnKnown\nAddress:  ${server}\n\n${target ? `DNS request timed out.\n    timeout was 2 seconds.\nDNS request timed out.\n    timeout was 2 seconds.\n*** Request to UnKnown timed-out` : ''}`, events };
  }
  const srvName = server === s.routerIp ? 'router.bayanihan.local' : 'dns.server';
  if (!target) return { output: `Default Server:  ${srvName}\nAddress:  ${server}\n\n(Interactive mode is not supported in the simulation — use: nslookup google.com)`, events };
  if (!s.internet && !target.endsWith('.local')) return { output: `Server:  ${srvName}\nAddress:  ${server}\n\n*** ${srvName} can't find ${target}: Server failed`, events };
  return { output: `Server:  ${srvName}\nAddress:  ${server}\n\nNon-authoritative answer:\nName:    ${target}\nAddress:  ${resolveHost(target)}`, events: [...events, 'cmd:nslookup:ok'] };
}

function tracert(s: NetState, args: string[]): CmdResult {
  const events = ['cmd:tracert'];
  const target = args[0];
  if (!target) return { output: 'Usage: tracert target_name', events };
  let ip = target;
  if (!isIp(target)) {
    const p = ping(s, [target, '-n', '1']);
    if (p.output.startsWith('Ping request could not find')) return { output: `Unable to resolve target system name ${target}.`, events };
    ip = resolveHost(target);
  }
  const lines = [`\nTracing route to ${target}${ip !== target ? ` [${ip}]` : ''}\nover a maximum of 30 hops:\n`];
  if (!s.ip || isApipa(s.ip) || !s.gateway) {
    lines.push('Transmit error: code 1231.\n\nTrace complete.');
    return { output: lines.join('\n'), events };
  }
  if (s.gateway !== s.routerIp) {
    lines.push(`  1  ${s.ip}  reports: Destination host unreachable.\n\nTrace complete.`);
    return { output: lines.join('\n'), events };
  }
  lines.push(`  1     2 ms     1 ms     2 ms  ${s.routerIp}`);
  if (!s.internet) {
    for (let i = 2; i <= 5; i++) lines.push(`  ${i}     *        *        *     Request timed out.`);
    lines.push('\n(The simulation stops after 5 hops)\n\nTrace complete.');
    return { output: lines.join('\n'), events };
  }
  lines.push('  2     8 ms     7 ms     9 ms  10.120.0.1', '  3    12 ms    11 ms    13 ms  isp-core.ph.example.net [122.2.0.1]', '  4    21 ms    19 ms    22 ms  ix-manila.example.net [202.90.1.5]', `  5    24 ms    23 ms    25 ms  ${ip}`, '', 'Trace complete.');
  return { output: lines.join('\n'), events };
}

const HELP = `Available simulated commands:
  ipconfig              Show the IP address, subnet mask, and default gateway
  ipconfig /all         Detailed config (DHCP, DNS servers, MAC address)
  ipconfig /release     Release the current IP (DHCP)
  ipconfig /renew       Request a new IP from the DHCP server
  ipconfig /flushdns    Clear the DNS cache
  ping <target>         Test connectivity (e.g. ping 8.8.8.8, ping google.com)
  ping -n <N> <target>  Ping N times
  nslookup <name>       Test DNS directly (e.g. nslookup google.com)
  tracert <target>      See the hops to the target
  hostname              Show the computer name
  cls                   Clear the screen

Note: this terminal is SIMULATED — it does not run on your real computer or network.`;

export function runCommand(state: NetState, raw: string): { result: CmdResult; state: NetState } {
  const input = raw.trim();
  const parts = input.split(/\s+/);
  const cmd = (parts[0] || '').toLowerCase();
  const args = parts.slice(1);
  const sub = (args[0] || '').toLowerCase();
  let s = state;
  if (!cmd) return { result: { output: '', events: [] }, state };
  switch (cmd) {
    case 'help':
    case '/?':
      return { result: { output: HELP, events: ['cmd:help'] }, state };
    case 'cls':
    case 'clear':
      return { result: { output: '', events: [], clear: true }, state };
    case 'hostname':
      return { result: { output: s.hostname, events: ['cmd:hostname'] }, state };
    case 'ipconfig': {
      if (!sub) return { result: { output: ipconfigText(s, false), events: ['cmd:ipconfig'] }, state };
      if (sub === '/all') return { result: { output: ipconfigText(s, true), events: ['cmd:ipconfig', 'cmd:ipconfig /all'] }, state };
      if (sub === '/flushdns') return { result: { output: '\nWindows IP Configuration\n\nSuccessfully flushed the DNS Resolver Cache.', events: ['cmd:ipconfig /flushdns'] }, state };
      if (sub === '/release') {
        if (!s.dhcp) return { result: { output: '\nWindows IP Configuration\n\nThe operation failed as no adapter is in the state permissible for this operation. (The adapter uses a static IP — not DHCP.)', events: ['cmd:ipconfig /release'] }, state };
        s = { ...s, ip: null };
        return { result: { output: '\nWindows IP Configuration\n\n' + ipconfigText(s, false).split('\n').slice(3).join('\n'), events: ['cmd:ipconfig /release'] }, state: s };
      }
      if (sub === '/renew') {
        if (!s.dhcp) return { result: { output: '\nWindows IP Configuration\n\nAn error occurred while renewing interface Wi-Fi : DHCP is not enabled on this adapter. (This is a static IP configuration.)', events: ['cmd:ipconfig /renew'] }, state };
        if (!s.dhcpAvailable) {
          s = { ...s, ip: '169.254.33.7', mask: '255.255.0.0', gateway: '' };
          return { result: { output: '\nWindows IP Configuration\n\nAn error occurred while renewing interface Wi-Fi : unable to contact your DHCP server. Request has timed out.', events: ['cmd:ipconfig /renew', 'cmd:renew:fail'] }, state: s };
        }
        if (s.renew) {
          s = { ...s, ip: s.renew.ip, mask: s.renew.mask, gateway: s.renew.gateway, dns: s.dnsManual ? s.dns : s.renew.dns, dnsWorks: s.dnsManual ? s.dnsWorks : s.renew.dnsWorks, internet: s.renew.internet, dhcpServer: s.renew.gateway, routerIp: s.renew.gateway };
        } else if (!s.ip || isApipa(s.ip)) {
          const b = base();
          s = { ...s, ip: b.ip, mask: b.mask, gateway: b.gateway };
        }
        return { result: { output: '\nWindows IP Configuration\n' + ipconfigText(s, false).split('\n').slice(3).join('\n'), events: ['cmd:ipconfig /renew', 'cmd:renew:ok'] }, state: s };
      }
      return { result: { output: `Error: unrecognized or incomplete command line.\n\nTry: ipconfig, ipconfig /all, ipconfig /release, ipconfig /renew, ipconfig /flushdns`, events: [] }, state };
    }
    case 'ping':
      return { result: ping(s, args), state };
    case 'nslookup':
      return { result: nslookup(s, args), state };
    case 'tracert':
    case 'traceroute':
      return { result: tracert(s, args), state };
    case 'exit':
      return { result: { output: '(Simulation: this terminal cannot be closed 😄)', events: [] }, state };
    default:
      return {
        result: {
          output: `'${parts[0]}' is not recognized as an internal or external command,\noperable program or batch file.\n\nTip: Type "help" to see the available simulated commands.`,
          events: ['cmd:unknown'],
        },
        state,
      };
  }
}
