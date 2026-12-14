export const byTime = key => (a, b) => (a[key] || '99:99').localeCompare(b[key] || '99:99');

function to24(h, m, ap) {
  h = Number(h); m = Number(m || 0);
  if (ap) {
    if (h < 1 || h > 12) return '';
    h = (h % 12) + (ap.toLowerCase() === 'pm' ? 12 : 0);
  }
  if (h > 23 || m > 59) return '';
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

export function parseScenes(text) {
  return text.split('\n').map(line => line.trim()).filter(Boolean).map(line => {
    let time = '';
    let rest = line.replace(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)\b|\b(\d{1,2}):(\d{2})\b/i,
      (match, h, m, ap, h24, m24) => {
        time = ap ? to24(h, m, ap) : to24(h24, m24);
        return time ? '' : match;
      });
    const num = rest.match(/^\s*(?:(?:scene|sc)\b\.?\s*)?#?(\d+[A-Za-z]?)\b[\s.):-]*/i);
    if (num) rest = rest.slice(num[0].length);
    const desc = rest.replace(/\s+/g, ' ').replace(/^[\s,|–—-]+|(?:\s+at)?[\s,|@–—-]*$/gi, '');
    return { num: num ? num[1] : '', desc, time };
  });
}

export const encode = data => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data))));
export const decode = str => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(str), c => c.charCodeAt(0))));

