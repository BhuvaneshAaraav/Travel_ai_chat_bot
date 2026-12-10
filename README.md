# Roamly — AI Travel Companion

A polished, responsive, travel-only AI chat application powered by Google's Gemini API.

## Features

- Travel-focused assistant persona (redirects non-travel questions)
- Multi-turn conversations using Gemini
- Conversation history saved in the browser with localStorage
- Starter prompts for trip planning, budget travel, destination discovery and weekend escapes
- Responsive desktop and mobile sidebar
- Markdown-formatted AI answers
- Gemini API key kept on the server (never exposed to the browser)
- Stateless Gemini Interactions API calls (`store: false`); the app sends the recent chat transcript on each turn

## Requirements

- Node.js 22 or later
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

## Run locally

1. Extract the ZIP and open the `travelmate-ai` folder in your editor.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create your local environment file:

   ```bash
   cp .env.example .env.local
   ```

4. Open `.env.local` and replace the placeholder with your Gemini API key:

   ```env
   GEMINI_API_KEY=your_real_key_here
   GEMINI_MODEL=gemini-3.8-flash
   ```

5. Start the app:

   ```bash
   npm run dev
   ```

6. Visit http://localhost:3000

## Gemini integration

The server route is `app/api/chat/route.ts`. It uses the official `@google/genai` JavaScript SDK and Gemini Interactions API. The default model is `gemini-3.8-flash`; override it with `GEMINI_MODEL` if a different model is enabled for your Google AI Studio project.

The API key must stay in `.env.local` (or your hosting provider's server environment variables). Never put it in a `NEXT_PUBLIC_` variable or commit `.env.local` to Git.

## Important limitation

This first version generates travel guidance with Gemini but does not yet connect to live flight inventory, hotel booking systems, maps or live weather. It explicitly instructs the assistant not to invent live availability, prices or forecasts. Those integrations can be added as separate server-side tools in a later phase.
