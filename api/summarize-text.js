// Vercel serverless function: forwards "summarize this text" requests (used for
// PDFs and pasted text) to the RapidAPI summarizer, keeping the key server-side.
const HOST = "article-extractor-and-summarizer.p.rapidapi.com";

const getKey = () =>
  process.env.RAPIDAPI_KEY || process.env.VITE_RAPID_API_ARTICLE_KEY;

// Summarizing a long article can take longer than the 10 second default.
export const config = { maxDuration: 30 };

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const key = getKey();
  if (!key) {
    return res.status(500).json({ error: "The summarizer is not configured." });
  }

  const { text, lang = "en" } = req.body || {};
  if (!text || typeof text !== "string") {
    return res.status(400).json({ error: "Missing text" });
  }

  try {
    const upstream = await fetch(`https://${HOST}/summarize-text`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-RapidAPI-Key": key,
        "X-RapidAPI-Host": HOST,
      },
      body: JSON.stringify({ text, lang }),
    });
    const body = await upstream.text();
    res.setHeader(
      "Content-Type",
      upstream.headers.get("content-type") || "application/json"
    );
    return res.status(upstream.status).send(body);
  } catch (error) {
    return res.status(502).json({ error: "The summarizer request failed." });
  }
}
