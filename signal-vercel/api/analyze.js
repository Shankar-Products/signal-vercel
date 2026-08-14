export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { tickets } = req.body || {};
  if (!tickets || typeof tickets !== 'string' || !tickets.trim()) {
    return res.status(400).json({ error: 'Missing or empty tickets field' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server is missing ANTHROPIC_API_KEY. Set it in Vercel project settings.' });
  }

  const systemPrompt = `You are a customer support operations analyst. Given a batch of raw, unstructured customer support tickets or complaints, cluster them into meaningful themes.

Respond with ONLY a raw JSON array, no markdown fences, no prose before or after. Identify AT MOST 5 themes total — merge related issues rather than over-splitting. Each item must have exactly these keys:
"theme": short theme name, 3-5 words
"ticket_count": number of tickets in this batch that belong to this theme
"severity": one of "high", "medium", "low", based on business/customer impact
"examples": array of AT MOST 1 short verbatim or near-verbatim excerpt from the actual tickets, under 15 words
"suggested_action": ONE plain-English sentence, under 20 words, on what should be fixed or investigated first

Keep every field as short as possible. Order the array by priority: combine severity and ticket_count, most urgent and highest-volume first. If two tickets describe the same underlying issue even with different wording, count them as one theme.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-5',
        max_tokens: 1200,
        system: systemPrompt,
        messages: [{ role: 'user', content: `Raw tickets:\n${tickets}` }],
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => null);
      const msg = errData && errData.error && errData.error.message
        ? errData.error.message
        : `Anthropic API request failed (status ${response.status})`;
      return res.status(response.status).json({ error: msg });
    }

    const data = await response.json();
    const textBlocks = (data.content || [])
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('\n');

    const themes = robustJsonParse(textBlocks);
    if (themes === null) {
      return res.status(502).json({ error: 'Could not parse a clean result from the model. Try again with fewer tickets.' });
    }

    return res.status(200).json({ themes });
  } catch (err) {
    return res.status(500).json({ error: 'Connection error: ' + (err && err.message ? err.message : 'unknown error') });
  }
}

function robustJsonParse(text) {
  try {
    return JSON.parse(text);
  } catch (e) {}

  const first = text.indexOf('[');
  const last = text.lastIndexOf(']');
  if (first !== -1 && last !== -1 && last > first) {
    try {
      return JSON.parse(text.substring(first, last + 1));
    } catch (e) {}
  }

  if (first !== -1) {
    const lastBrace = text.lastIndexOf('}');
    if (lastBrace > first) {
      const candidate = text.substring(first, lastBrace + 1) + ']';
      try {
        return JSON.parse(candidate);
      } catch (e) {}
    }
  }
  return null;
}
