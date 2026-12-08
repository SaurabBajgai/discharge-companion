import { NextResponse } from "next/server";

/**
 * Full plain-English rewrite with Amazon Bedrock. Off by default.
 *
 * It is on only when NEXT_PUBLIC_BEDROCK_ENABLED=1 at build time. The letter
 * comes in, the model rewrites it in memory, and the route sends it back. The
 * route writes nothing to any store and logs no letter text.
 */

const MODEL_ID = process.env.BEDROCK_MODEL_ID || "amazon.nova-micro-v1:0";
const REGION = process.env.BEDROCK_REGION || "eu-west-2";

function system(locale: "uk" | "us"): string {
  const where =
    locale === "us"
      ? "Use US spelling and US words (pill, primary care doctor, 911)."
      : "Use UK spelling and UK words (tablet, GP, 999).";
  return `You rewrite hospital discharge letters into plain English for the patient's family carer.
Rules:
- Rephrase only. Never add facts, doses, dates or instructions that are not in the letter.
- Keep every number, dose, medicine name and date exactly as written. You may add the type of medicine in brackets, for example "warfarin (a blood thinner)".
- Use short sentences and everyday words. Speak to the carer as "you". Call the patient "they".
- Do not give medical advice. Do not explain test results. If the letter says to contact someone, keep that instruction.
- Keep the order: what happened, what changed, medicines, next appointments, warning signs.
- Do not use dashes as punctuation.
- ${where}
- Output plain text only. No markdown. No comments of your own.`;
}

interface Body {
  letter?: string;
  locale?: string;
}

export async function POST(req: Request) {
  if (process.env.NEXT_PUBLIC_BEDROCK_ENABLED !== "1") {
    return NextResponse.json(
      {
        enabled: false,
        reason: "The AI rewrite is off. The rules pass on the page still works.",
      },
      { status: 424 }
    );
  }

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "the request is not valid JSON" }, { status: 400 });
  }

  const letter = (body.letter || "").trim();
  if (letter.length < 80 || letter.length > 20000) {
    return NextResponse.json(
      { error: "the letter must have 80 to 20000 characters" },
      { status: 400 }
    );
  }
  const locale = body.locale === "us" ? "us" : "uk";

  try {
    const { BedrockRuntimeClient, InvokeModelCommand } = await import(
      "@aws-sdk/client-bedrock-runtime"
    );
    const client = new BedrockRuntimeClient({ region: REGION });
    const res = await client.send(
      new InvokeModelCommand({
        modelId: MODEL_ID,
        contentType: "application/json",
        accept: "application/json",
        body: JSON.stringify({
          inferenceConfig: { temperature: 0.2, maxTokens: 2000 },
          system: [{ text: system(locale) }],
          messages: [
            {
              role: "user",
              content: [{ text: `Rewrite this discharge letter for the family carer:\n\n${letter}` }],
            },
          ],
        }),
      })
    );

    const parsed = JSON.parse(new TextDecoder().decode(res.body));
    const text =
      parsed?.output?.message?.content?.[0]?.text ?? parsed?.results?.[0]?.outputText ?? "";
    if (!text) throw new Error("empty model response");

    return NextResponse.json({ enabled: true, model: MODEL_ID, rewrite: text });
  } catch (err) {
    // Log the error type only. The message can hold request content.
    console.error("bedrock rewrite failed:", err instanceof Error ? err.name : "unknown");
    return NextResponse.json(
      { enabled: true, error: "the AI service did not answer. Try again later." },
      { status: 502 }
    );
  }
}
