import { NextResponse } from "next/server";

/**
 * AI plain-English rewrite — Amazon Bedrock, behind an env flag.
 *
 * Deliberately OFF unless `NEXT_PUBLIC_BEDROCK_ENABLED=1` is set at build time
 * (organizers had not cleared separately-billed services when this shipped).
 * The deterministic jargon pass in the UI is the shipped demo; this route is
 * the enhancement that lands when/cost-permits. Nothing patient-identifying
 * is ever persisted: the letter arrives, is rewritten, and is returned —
 * no writes to any store.
 */

const MODEL_ID = process.env.BEDROCK_MODEL_ID || "amazon.nova-micro-v1:0";
const REGION = process.env.BEDROCK_REGION || "eu-west-2";

const SYSTEM = `You rewrite hospital discharge letters into plain English for the patient's family carer.
Rules:
- Rephrase only. Never add facts, doses, dates or instructions that are not in the letter.
- Keep every quantity, dose, drug name and date EXACTLY as written. Drug names stay; you may add the plain-English class in brackets, e.g. "warfarin (a blood thinner)".
- Short sentences. Everyday words. Address the carer as "you"/"they" for the patient.
- Do not give medical advice. Do not interpret results. If the letter says to contact someone, keep that instruction.
- Preserve the structure: what happened, what changed, tablets, next appointments, warning signs.
- Output plain text only, no markdown, no commentary.`;

interface BedrockBody {
  letter?: string;
}

export async function POST(req: Request) {
  const enabled = process.env.NEXT_PUBLIC_BEDROCK_ENABLED === "1";
  if (!enabled) {
    return NextResponse.json(
      {
        enabled: false,
        reason: "Bedrock route is flag-disabled. The rule-based jargon pass in the UI is the active rewrite.",
      },
      { status: 424 }
    );
  }

  let body: BedrockBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const letter = (body.letter || "").trim();
  if (letter.length < 80 || letter.length > 20000) {
    return NextResponse.json(
      { error: "letter must be between 80 and 20000 characters" },
      { status: 400 }
    );
  }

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
          system: [{ text: SYSTEM }],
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
      parsed?.output?.message?.content?.[0]?.text ??
      parsed?.results?.[0]?.outputText ??
      "";
    if (!text) throw new Error("empty model response");

    return NextResponse.json({
      enabled: true,
      model: MODEL_ID,
      rewrite: text,
      note: "Measured with the same readability meter as the rule-based pass. Not medical advice.",
    });
  } catch (err) {
    return NextResponse.json(
      {
        enabled: true,
        error: "bedrock call failed",
        detail: String(err instanceof Error ? err.message : err),
        help: "Check BEDROCK_MODEL_ID / BEDROCK_REGION env vars and the hosting role's bedrock:InvokeModel permission.",
      },
      { status: 502 }
    );
  }
}
