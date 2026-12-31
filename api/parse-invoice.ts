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

    const callGemini = async (model: string, useInteractions: boolean) => {
      const endpoint = useInteractions
        ? 'https://generativelanguage.googleapis.com/v1beta/interactions'
        : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

      const upstream = await fetch(endpoint, {
        method: 'POST',
        headers: useInteractions
          ? { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }
          : { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          useInteractions
            ? {
                model,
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
        return { ok: false as const, status: upstream.status, error: await upstream.text() };
      }

      const data = await upstream.json();
      const rawText = useInteractions
        ? data.steps?.find((s: any) => s.type === 'model_output')?.content?.[0]?.text
        : data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!rawText) {
        return { ok: false as const, status: 502, error: 'Empty response from Gemini.' };
      }

      const jsonText = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      const parsed = JSON.parse(jsonText);
      return { ok: true as const, parsed, model };
    };

    const isInteractionsKey = apiKey.startsWith('AQ.');
    if (isInteractionsKey) {
      const resH = await callGemini('gemini-4-hydrogen', true);
      if (!resH.ok) return res.status(resH.status).json({ error: resH.error });
      return res.status(200).json({ parsed: resH.parsed, model: resH.model });
    }

    // Tier 1: Fast & cheap Flash
    const resFlash = await callGemini('gemini-2.5-flash', false);
    if (resFlash.ok && Array.isArray(resFlash.parsed?.items) && resFlash.parsed.items.length > 0) {
      return res.status(200).json({ parsed: resFlash.parsed, model: resFlash.model });
    }

    // Tier 2: Automatic fallback to Hydrogen for messy/handwritten bills
    const resHydrogen = await callGemini('gemini-4-hydrogen', false);
    if (!resHydrogen.ok) {
      return res.status(resHydrogen.status).json({ error: resHydrogen.error });
    }
    return res.status(200).json({ parsed: resHydrogen.parsed, model: resHydrogen.model });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Invoice parsing failed.' });
  }
}
