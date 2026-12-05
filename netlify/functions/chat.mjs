import OpenAI from "openai";

export const handler = async (event) => { if (event.httpMethod !== "POST") { return { statusCode: 405, body: JSON.stringify({ error: "POST method required" }) }; }

try { const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) { throw new Error("OPENAI_API_KEY is not configured"); } const client = new OpenAI({ apiKey }); const data = JSON.parse(event.body || "{}"); if (!data.message || typeof data.message !== "string") { return { statusCode: 400, body: JSON.stringify({ error: "Message is required" }) }; } const response = await client.responses.create({ model: process.env.OPENAI_MODEL || "gpt-4.1-mini", instructions: "You are PAK AI ULTRA, a helpful multilingual assistant. Reply in the language the user uses. Be accurate, clear, and honest about uncertainty.", input: data.message.slice(0, 12000) }); return { statusCode: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reply: response.output_text }) }; 

} catch (error) { return { statusCode: 500, body: JSON.stringify({ error: "AI service error. Check server configuration." }) }; } };

