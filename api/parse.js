export default async function handler(req, res) {
  const text = req.body?.text;
  const key = process.env.GEMINI_API_KEY;
  if (req.method !== 'POST' || typeof text !== 'string' || text.length > 4000) return res.status(400).end();
  if (!key) return res.status(501).end();
  const model = process.env.GEMINI_MODEL || 'gemini-flash-latest';
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: 'Extract film scenes from the text. Return a JSON array of {"num","desc","time"} strings, time as 24h HH:MM or "". Do not invent anything.\n\n' + text }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    });
    const data = await r.json();
    const rows = JSON.parse(data.candidates[0].content.parts[0].text);
    const str = v => String(v ?? '');
    res.json(rows.map(s => ({ num: str(s.num), desc: str(s.desc), time: /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time) ? s.time : '' })));
  } catch {
    res.status(502).end();
  }
}
