const analyzeTicket = async (ticket) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing");
  }

  const preferredModel = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const models = [
    ...new Set([
      preferredModel,
      "gemini-3.5-flash",
      "gemini-flash-lite-latest",
      "gemini-flash-latest",
    ]),
  ];

  const prompt = `You are an expert technical support triage assistant.
Analyze the following support ticket and respond with ONLY a valid JSON object:
{
  "summary": "A short 1-2 sentence summary of the issue.",
  "priority": "low" | "medium" | "high",
  "helpfulNotes": "A detailed technical explanation a moderator can use to solve this issue. Include useful external links or resources if possible.",
  "relatedSkills": ["React", "Node.js"]
}

Ticket information:
- Title: ${ticket.title}
- Description: ${ticket.description}`;

  let data = null;
  let lastError = null;

  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    let res;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
        signal: AbortSignal.timeout(25000),
      });
    } catch (error) {
      lastError = new Error(
        `Gemini network/timeout error on ${model}: ${error.message}`
      );
      console.warn(`⚠️ ${lastError.message} — trying fallback model...`);
      continue;
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      lastError = new Error(
        `Gemini API error on ${model} (${res.status}): ${errText.slice(0, 300)}`
      );
      if (![404, 429, 500, 502, 503, 504].includes(res.status)) {
        throw lastError;
      }
      console.warn(`⚠️ ${lastError.message} — trying fallback model...`);
      continue;
    }

    const payload = await res.json().catch(() => null);
    const raw = payload?.candidates?.[0]?.content?.parts
      ?.map((part) => part?.text || "")
      .join("");

    if (typeof raw !== "string" || !raw.trim()) {
      lastError = new Error(`Gemini returned empty content on ${model}`);
      console.warn(`⚠️ ${lastError.message} — trying fallback model...`);
      continue;
    }

    try {
      const match = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
      const jsonString = match ? match[1] : raw.trim();
      data = JSON.parse(jsonString);
      break;
    } catch (e) {
      lastError = new Error(
        `Failed to parse JSON from Gemini on ${model}: ${e.message}`
      );
      console.warn(`⚠️ ${lastError.message} — trying fallback model...`);
      continue;
    }
  }

  if (!data) {
    throw lastError || new Error("All Gemini models failed");
  }

  return data;
};

export default analyzeTicket;
