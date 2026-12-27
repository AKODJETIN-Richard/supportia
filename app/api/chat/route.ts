import { knowledge } from "@/lib/knowledge";

export async function POST(req: Request) {
  const { question } = await req.json();

  if (!question) {
    return Response.json({ error: "Question manquante" }, { status: 400 });
  }

  const words = question
    .toLowerCase()
    .split(/[^a-zàâäéèêëîïôöùûüç0-9]+/)
    .filter((w: string) => w.length > 3);

  const scored = knowledge.map((section) => {
    const text = (section.title + " " + section.content).toLowerCase();
    let score = 0;
    for (const word of words) {
      score += text.split(word).length - 1;
    }
    return { section, score };
  });

  const best = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .filter((item) => item.score > 0);

  console.log(
    `Question: ${question} | sections: ${best.map((b) => b.section.title + "(" + b.score + ")").join(", ") || "aucune"}`
  );

  if (best.length === 0) {
    return Response.json({
      answer:
        "Je n'ai pas cette information. Je vous transfère à un conseiller humain : appelez le 01 97 00 00 00, du lundi au samedi de 8h à 20h.",
      sources: [],
    });
  }

  const context = best
    .map((item) => `[${item.section.title}]\n${item.section.content}`)
    .join("\n\n");

  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        max_completion_tokens: 500,
        messages: [
          {
            role: "system",
            content:
              "Tu es l'assistant du service client de NovaShop, une boutique au Bénin. Réponds uniquement à partir des informations fournies. Si la réponse n'y est pas, dis que tu n'as pas cette information et propose d'appeler le 01 97 00 00 00. N'invente jamais de prix, de délai ou de règle. Réponds en français, poliment et brièvement, comme un conseiller client.",
          },
          {
            role: "user",
            content: `Informations NovaShop :\n${context}\n\nQuestion du client : ${question}`,
          },
        ],
      }),
    }
  );

  if (!response.ok) {
    console.error("Groq:", response.status, await response.text());
    return Response.json({ error: "Erreur IA" }, { status: 500 });
  }

  const data = await response.json();
  return Response.json({
    answer: data.choices[0].message.content,
    sources: best.map((item) => item.section.title),
  });
}