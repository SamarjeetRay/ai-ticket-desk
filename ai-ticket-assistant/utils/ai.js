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

    const res = await fetch(url, {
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

    if (res.ok) {
      data = await res.json();
      break;
    }

    const errText = await res.text().catch(() => "");
    lastError = new Error(
      `Gemini API error on ${model} (${res.status}): ${errText.slice(0, 300)}`
    );
    if (![404, 429, 503].includes(res.status)) {
      throw lastError;
    }
    console.warn(`⚠️ ${lastError.message} — trying fallback model...`);
  }

  if (!data) {
    throw lastError || new Error("All Gemini models failed");
  }

  const raw = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part?.text || "")
    .join("");

  if (typeof raw !== "string" || !raw.trim()) {
    console.log("AI response returned empty or non-text content");
    return null;
  }

  try {
    const match = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    const jsonString = match ? match[1] : raw.trim();
    return JSON.parse(jsonString);
  } catch (e) {
    console.log("Failed to parse JSON from AI response: " + e.message);
    return null;
  }
};

export default analyzeTicket;
