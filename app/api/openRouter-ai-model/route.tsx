import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    // Check if API key is configured
    if (!process.env.OPENROUTER_API_KEY) {
      console.error("OpenRouter API key is not configured");
      return Response.json(
        { success: false, error: "API key not configured" },
        { status: 500 }
      );
    }

    const { provider, userInput, aiResp } = await request.json();

    // Validate required fields
    if (!userInput || !userInput.trim()) {
      return Response.json(
        { success: false, error: "User input is required" },
        { status: 400 }
      );
    }

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "HTTP-Referer": "http://localhost:3000", // Your site URL
          "X-Title": "Personal AI Agent", // Your site name
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: provider || "mistralai/mistral-7b-instruct",
          messages: [
            {
              role: "system",
              content:
                "You are a helpful AI assistant. Respond naturally to the user's questions and requests.",
            },
            {
              role: "user",
              content: userInput,
            },
            ...(aiResp
              ? [
                  {
                    role: "assistant",
                    content: aiResp,
                  },
                ]
              : []),
          ],
          max_tokens: 1000,
          temperature: 0.7,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter API error:", errorText);
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json();
    return Response.json({
      role: "assistant",
      content: data.choices[0]?.message?.content || "No response generated",
    });
  } catch (error) {
    console.error("OpenRouter API error:", error);
    return Response.json(
      { success: false, error: "Failed to get AI response" },
      { status: 500 }
    );
  }
}
