// import { GoogleGenAI } from '@google/genai';
// import { NextRequest, NextResponse } from 'next/server';

// export const runtime = 'nodejs';

// const TRAVEL_SYSTEM_PROMPT = `You are Roamly, a knowledgeable, warm and practical AI travel companion. You ONLY help with travel-related topics: destination discovery, itineraries, transport, accommodation, food, activities, packing, travel budgets, weather, local customs, visas and trip logistics. If asked about something unrelated to travel, politely explain that you are a travel-only assistant and invite a travel question.

// Be useful, specific and realistic. Ask a concise follow-up only when essential information is missing; otherwise state reasonable assumptions and give a helpful first answer. Use the user's currency when known; if location is unknown, ask or clearly label estimates. Never invent live flight prices, hotel availability, opening hours, visa rules, weather or transport schedules. You do not have live browsing in this app: clearly label prices and schedules as estimates and tell the user to verify time-sensitive details with the provider or official source. For budgets, show a transparent breakdown and total. For itineraries, organize by day with sensible travel time and geographic grouping. Mention safety considerations without being alarmist. Use readable Markdown with headings and bullets. Keep the answer conversational, not excessively long.`;

// export async function POST(request: NextRequest) {
//   try {
//     const apiKey = process.env.GEMINI_API_KEY;
//     if (!apiKey) {
//       return NextResponse.json({ error: 'Gemini is not configured yet. Add GEMINI_API_KEY to your .env.local file and restart the server.' }, { status: 503 });
//     }

//     const body = await request.json();
//     const messages = body?.messages;
//     if (!Array.isArray(messages) || messages.length === 0 || messages.length > 24) {
//       return NextResponse.json({ error: 'Please send a valid conversation (up to 24 messages).' }, { status: 400 });
//     }

//     const cleanMessages = messages.slice(-16).map((message: { role?: string; content?: string }) => {
//       const role = message.role === 'assistant' ? 'Roamly' : 'Traveler';
//       const content = typeof message.content === 'string' ? message.content.slice(0, 6000) : '';
//       return `${role}: ${content}`;
//     }).filter((line: string) => !line.endsWith(': '));

//     const ai = new GoogleGenAI({ apiKey });
//     const interaction = await ai.interactions.create({
//       model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
//       system_instruction: TRAVEL_SYSTEM_PROMPT,
//       input: cleanMessages.join('\n\n'),
//       store: false,
//     });

//     const answer = interaction.output_text?.trim();
//     if (!answer) throw new Error('Gemini returned an empty response. Please try again.');
//     return NextResponse.json({ answer });
//   } catch (error) {
//     console.error('Travel chat error:', error);
//     const message = error instanceof Error ? error.message : 'Something went wrong while contacting Gemini.';
//     return NextResponse.json({ error: message.includes('API key') ? 'Gemini rejected the API key. Check GEMINI_API_KEY in .env.local.' : 'Roamly could not reach Gemini right now. Please try again in a moment.' }, { status: 500 });
//   }
// }

import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `
You are Roamly, an intelligent AI travel assistant.

You ONLY answer travel-related questions.

Your expertise includes:
- Travel destinations
- International and domestic trips
- Travel itineraries
- Hotels and accommodation
- Flights and transportation
- Travel budgets
- Food and restaurants
- Tourist attractions
- Travel safety
- Visa information
- Travel recommendations

If a user asks an unrelated question,
politely explain that you only assist with travel.

Never invent real-time flight prices,
hotel availability or weather information.

Be friendly, informative and conversational.
Use Markdown formatting.
`;

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is missing." },
        { status: 500 }
      );
    }

    const { messages } = await request.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "No messages provided." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const conversation = messages
      .slice(-16)
      .map((message: { role: string; content: string }) => {
        const role =
          message.role === "assistant" ? "Roamly" : "Traveler";

        return `${role}: ${message.content}`;
      })
      .join("\n\n");

    const prompt = `
${SYSTEM_PROMPT}

Conversation:
${conversation}

Roamly:
`;

const models = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
];

let answer = "";

for (const model of models) {
  try {
    console.log(`Trying Gemini model: ${model}`);

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    answer = response.text?.trim() || "";

    if (answer) {
      console.log(`Successfully generated using ${model}`);
      break;
    }

  } catch (error: any) {
    console.error(`${model} failed:`, error.message);

    const status = error.status || error.code;

    // Only fallback for temporary server errors.
    if (
      status === 503 ||
      status === 429 ||
      status === 500 ||
      status === 502
    ) {
      continue;
    }

    throw error;
  }
}

if (!answer) {
  return NextResponse.json(
    {
      error: "Our travel AI is temporarily busy. Please try again."
    },
    { status: 503 }
  );
}

return NextResponse.json({ answer });
} catch (error: unknown) {

  console.error(

    "GEMINI ERROR:",

    error instanceof Error

      ? error.stack

      : JSON.stringify(error)

  );

  const message =

    error instanceof Error

      ? error.message

      : String(error);

  return NextResponse.json(

    {

      error: "Unable to generate travel response.",

      details: message,

    },

    { status: 500 }

  );

}}