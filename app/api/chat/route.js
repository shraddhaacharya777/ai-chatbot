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
//       You are Nova AI, a helpful general-purpose AI chatbot.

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
//       You are Nova AI, a helpful general-purpose AI chatbot.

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
  HumanMessage,
  AIMessage,
  SystemMessage,
} from "@langchain/core/messages";

export async function POST(request) {
  try {
    const { messages } = await request.json();

    if (!process.env.GROQ_API_KEY) {
      return Response.json(
        { error: "API key is not configured." },
        { status: 500 }
      );
    }

    const model = new ChatGroq({
      apiKey: process.env.GROQ_API_KEY,
      model: "openai/gpt-oss-20b",
      temperature: 0.7,
    });

    const systemPrompt = `
      You are Nova AI, a helpful general-purpose AI chatbot.

      Your responsibilities:
      - Answer questions on different topics.
      - Give clear and accurate answers.
      - Explain complicated topics in simple language.
      - Use Markdown formatting wherever useful.
      - Be friendly, professional and conversational.
      - If you are unsure about something, admit it.
    `;

    const chatHistory = messages.map((message) => {
      if (message.role === "user") {
        return new HumanMessage(message.content);
      }

      return new AIMessage(message.content);
    });

    const response = await model.invoke([
      new SystemMessage(systemPrompt),
      ...chatHistory,
    ]);

    return Response.json({
      reply: response.content,
    });

  } catch (error) {
    console.error("Chat API error:", error);

    return Response.json(
      {
        error: error.message || "Something went wrong.",
      },
      { status: 500 }
    );
  }
}