// Vercel serverless function: forwards "summarize a URL" requests to the
// RapidAPI summarizer so the API key stays on the server and never reaches the
// browser bundle.
const HOST = "article-extractor-and-summarizer.p.rapidapi.com";

// RAPIDAPI_KEY is preferred. VITE_RAPID_API_ARTICLE_KEY is read as a fallback so
// the app keeps working with the variable that was already set on Vercel.
const getKey = () =>
  process.env.RAPIDAPI_KEY || process.env.VITE_RAPID_API_ARTICLE_KEY;

// Summarizing a long article can take longer than the 10 second default.
export const config = { maxDuration: 30 };

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const key = getKey();
  if (!key) {
    return res.status(500).json({ error: "The summarizer is not configured." });
  }

  const { url, lang = "en", length = "3" } = req.query;
  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "Missing url parameter" });
  }

  const target =
    `https://${HOST}/summarize?url=${encodeURIComponent(url)}` +
    `&length=${encodeURIComponent(String(length))}` +
    `&lang=${encodeURIComponent(String(lang))}`;

  try {
    const upstream = await fetch(target, {
      headers: { "X-RapidAPI-Key": key, "X-RapidAPI-Host": HOST },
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
