// import { ChatGroq } from "@langchain/groq";
// import {
//   HumanMessage,
//   AIMessage,
//   SystemMessage,
// } from "@langchain/core/messages";

// export async function POST(request) {
//   try {
//     const { messages } = await request.json();

//     if (!process.env.GROQ_API_KEY) {
//       return Response.json(
//         { error: "API key is not configured." },
//         { status: 500 }
//       );
//     }

//     const model = new ChatGroq({
//       apiKey: process.env.GROQ_API_KEY,
//       model: "openai/gpt-oss-20b",
//       temperature: 0.7,
//     });

//     const systemPrompt = `
//       You are Chatbot, a helpful general-purpose AI chatbot.

//       Your responsibilities:
//       - Answer questions on different topics.
//       - Give clear and accurate answers.
//       - Explain complicated topics in simple language.
//       - Use Markdown formatting wherever useful.
//       - Be friendly, professional and conversational.
//       - If you are unsure about something, admit it.
//     `;

//     const chatHistory = messages.map((message) => {
//       if (message.role === "user") {
//         return new HumanMessage(message.content);
//       }

//       return new AIMessage(message.content);
//     });

//     const response = await model.invoke([
//       new SystemMessage(systemPrompt),
//       ...chatHistory,
//     ]);

//     return Response.json({
//       reply: response.content,
//     });

//   } catch (error) {
//     console.error("Chat API error:", error);

//     return Response.json(
//       {
//         error: error.message || "Something went wrong.",
//       },
//       { status: 500 }
//     );
//   }
// }

// import { ChatGroq } from "@langchain/groq";
// import {
//   HumanMessage,
//   AIMessage,
//   SystemMessage,
// } from "@langchain/core/messages";

// export async function POST(request) {
//   try {
//     const { messages } = await request.json();

//     if (!process.env.GROQ_API_KEY) {
//       return Response.json(
//         { error: "API key is not configured." },
//         { status: 500 }
//       );
//     }

//     const model = new ChatGroq({
//       apiKey: process.env.GROQ_API_KEY,
//       model: "openai/gpt-oss-20b",
//       temperature: 0.7,
//     });

//     const systemPrompt = `
//       You are Chatbot, a helpful general-purpose AI chatbot.

//       Your responsibilities:
//       - Answer questions on different topics.
//       - Give clear and accurate answers.
//       - Explain complicated topics in simple language.
//       - Use Markdown formatting wherever useful.
//       - Be friendly, professional and conversational.
//       - If you are unsure about something, admit it.
//     `;

//     const chatHistory = messages.map((message) => {
//       if (message.role === "user") {
//         return new HumanMessage(message.content);
//       }

//       return new AIMessage(message.content);
//     });

//     const response = await model.invoke([
//       new SystemMessage(systemPrompt),
//       ...chatHistory,
//     ]);

//     return Response.json({
//       reply: response.content,
//     });

//   } catch (error) {
//     console.error("Chat API error:", error);

//     return Response.json(
//       {
//         error: error.message || "Something went wrong.",
//       },
//       { status: 500 }
//     );
//   }
// }

import { ChatGroq } from "@langchain/groq";
import {
  AIMessage,
  HumanMessage,
  SystemMessage,
} from "@langchain/core/messages";

export async function POST(request) {
  try {
    const body = await request.json();
    const messages = body?.messages;

    if (!process.env.GROQ_API_KEY) {
      return Response.json(
        { error: "Chatbot is not configured. Add GROQ_API_KEY to continue." },
        { status: 503 }
      );
    }

    if (!Array.isArray(messages) || messages.length === 0) {
      return Response.json(
        { error: "A message is required." },
        { status: 400 }
      );
    }

    const validMessages = messages
      .slice(-24)
      .filter(
        (message) =>
          (message?.role === "user" || message?.role === "assistant") &&
          typeof message?.content === "string" &&
          message.content.trim()
      )
      .map((message) => ({
        role: message.role,
        content: message.content.trim().slice(0, 8000),
      }));

    if (validMessages.length === 0) {
      return Response.json(
        { error: "A valid message is required." },
        { status: 400 }
      );
    }

    const model = new ChatGroq({
      apiKey: process.env.GROQ_API_KEY,
      model: "openai/gpt-oss-20b",
      temperature: 0.7,
      maxTokens: 1200,
    });

    const systemPrompt = `You are Chatbot, a thoughtful and capable general-purpose assistant.
- Give accurate, clear, and concise answers.
- Adapt the level of detail to the user.
- Use Markdown when it improves readability.
- If information is uncertain or time-sensitive, say so and suggest verification.`;

    const chatHistory = validMessages.map((message) =>
      message.role === "user"
        ? new HumanMessage(message.content)
        : new AIMessage(message.content)
    );

    const response = await model.invoke([
      new SystemMessage(systemPrompt),
      ...chatHistory,
    ]);

    const reply =
      typeof response.content === "string"
        ? response.content
        : Array.isArray(response.content)
          ? response.content
              .filter((item) => typeof item?.text === "string")
              .map((item) => item.text)
              .join("\n")
          : "";

    return Response.json({ reply: reply || "I could not generate a response." });
  } catch (error) {
    console.error("Chat API error:", error);
    return Response.json(
      { error: "Chatbot had trouble responding. Please try again." },
      { status: 500 }
    );
  }
}