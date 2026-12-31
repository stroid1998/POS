export const maxDuration = 60;

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey =
    process.env.GEMINI_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    '';

  if (!apiKey) {
    return res.status(500).json({ error: 'Gemini API key is not configured on the server.' });
  }

  try {
    const { base64Data, mimeType, systemInstruction } = req.body || {};
    if (!base64Data || !mimeType || !systemInstruction) {
      return res.status(400).json({ error: 'Missing base64Data, mimeType, or systemInstruction.' });
    }

    const useInteractionsApi = apiKey.startsWith('AQ.');
    const endpoint = useInteractionsApi
      ? 'https://generativelanguage.googleapis.com/v1beta/interactions'
      : `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: useInteractionsApi
        ? { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }
        : { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        useInteractionsApi
          ? {
              model: 'gemini-4-hydrogen',
              input: [
                { type: 'text', text: systemInstruction },
                { type: 'image', data: base64Data, mime_type: mimeType },
              ],
            }
          : {
              contents: [
                {
                  parts: [
                    { text: systemInstruction },
                    { inlineData: { mimeType, data: base64Data } },
                  ],
                },
              ],
              generationConfig: {
                responseMimeType: 'application/json',
                temperature: 0.1,
              },
            }
      ),
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      return res.status(upstream.status).json({ error: errText });
    }

    const data = await upstream.json();
    const rawText = useInteractionsApi
      ? data.steps?.find((s: any) => s.type === 'model_output')?.content?.[0]?.text
      : data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return res.status(502).json({ error: 'Empty response from Gemini.' });
    }

    const jsonText = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    const parsed = JSON.parse(jsonText);
    return res.status(200).json({ parsed, model: useInteractionsApi ? 'gemini-4-hydrogen' : 'gemini-2.5-flash' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Invoice parsing failed.' });
  }
}
