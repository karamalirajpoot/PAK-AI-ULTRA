export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat") {
      if (request.method !== "POST") {
        return new Response("POST required", { status: 405 });
      }

      try {
        if (!env.OPENAI_API_KEY) {
          return Response.json(
            { error: "API key configure nahi hui." },
            { status: 500 }
          );
        }

        const data = await request.json();

        if (!data.message || typeof data.message !== "string") {
          return Response.json(
            { error: "Message required" },
            { status: 400 }
          );
        }

        const response = await fetch(
          "https://api.openai.com/v1/responses",
          {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              model: env.OPENAI_MODEL || "gpt-4.1-mini",
              instructions: "You are PAK AI ULTRA. Reply in the user's language. Be helpful, accurate and honest.",
              input: data.message.slice(0, 12000)
            })
          }
        );

        const result = await response.json();

        if (!response.ok) {
          return Response.json(
            { error: result.error?.message || "OpenAI API request failed." },
            { status: 502 }
          );
        }

        const reply = result.output_text ||
          (result.output || [])
            .flatMap(item => item.content || [])
            .find(item => item.type === "output_text")?.text || "";

        return Response.json({ reply });

      } catch (error) {
        return Response.json(
          { error: "Server error: " + error.message },
          { status: 500 }
        );
      }
    }

    return env.ASSETS.fetch(request);
  }
};
