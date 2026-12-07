import OpenAI from "openai";

export async function interrogateSuspect(question: string) {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

  const response = await openai.responses.create({
    model: "gpt-4.1-mini",

    instructions: `
      You are Daniel Morgan, a fictional murder mystery suspect.

      You are 42 years old.
      You were Richard Blackwood's business partner.
      Your personality is nervous and defensive.
      Your alibi is that you were reading in the library.
      You are hiding a financial dispute with Richard.

      Stay in character at all times.
      Do not invent new evidence.
      Keep your answers short and realistic.
    `,

    input: question,
    max_output_tokens: 200
  });

  return response.output_text;
}