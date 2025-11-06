export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // In Vercel serverless functions, req.body is already parsed if using JSON
    const { prompt, language } = req.body;

    if (!prompt || !language) {
      return res.status(400).json({ error: "Missing prompt or language" });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a helpful translator." },
          {
            role: "user",
            content: `Translate the following text to ${language}: ${prompt}`,
          },
        ],
        max_tokens: 500,
      }),
    });

    const data = await response.json();

    if (data.error) {
      return res.status(400).json({ error: data.error.message || data.error });
    }

    const translation = data.choices?.[0]?.message?.content?.trim() || "";
    res.status(200).json({ translation });
  } catch (err) {
    console.error("Translation error:", err);
    res.status(500).json({ error: err.message });
  }
}