const json = (body, status = 200, origin = "*") =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
    },
  });

export default async (request) => {
  const origin = process.env.URL || "*";

  if (request.method === "OPTIONS") {
    return json({}, 204, origin);
  }

  if (request.method !== "POST") {
    return json({ error: "Only POST requests are supported." }, 405, origin);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return json({ error: "GEMINI_API_KEY is not configured on the server." }, 503, origin);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Request body must be valid JSON." }, 400, origin);
  }

  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message || message.length > 2000) {
    return json({ error: "Message must be between 1 and 2000 characters." }, 400, origin);
  }

  const section = typeof body?.section === "string" ? body.section : "About";
  const portfolio = body?.portfolio && typeof body.portfolio === "object" ? body.portfolio : {};
  const prompt = [
    "You are the AI assistant for Chiru Chaitanya's personal portfolio.",
    "Answer only from the portfolio context below. Be concise, friendly, and useful.",
    "Do not invent employers, projects, skills, links, dates, or contact details.",
    "If the visitor asks for something not in the context, say you do not have that detail and suggest a relevant portfolio section.",
    `The visitor is currently viewing the ${section} section.`,
    `Portfolio context:\n${JSON.stringify(portfolio)}`,
    `Visitor question: ${message}`,
  ].join("\n\n");

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 300,
          },
        }),
      },
    );

    const data = await response.json();
    if (!response.ok) {
      console.error("Gemini request failed", response.status, data?.error?.message);
      return json({ error: "The AI service is temporarily unavailable." }, 502, origin);
    }

    const reply = data?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text)
      .filter(Boolean)
      .join("\n")
      .trim();

    if (!reply) {
      return json({ error: "The AI service returned an empty response." }, 502, origin);
    }

    return json({ reply }, 200, origin);
  } catch (error) {
    console.error("Gemini request error", error);
    return json({ error: "The AI service is temporarily unavailable." }, 502, origin);
  }
};

export const config = {
  path: "/api/portfolio-assistant",
};
