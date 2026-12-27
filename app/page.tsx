"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";

type Message = {
  role: "client" | "assistant";
  text: string;
  sources?: string[];
};

const suggestions = [
  "Quels sont les frais de livraison à Cotonou ?",
  "Puis-je payer par Mobile Money ?",
  "Comment retourner un produit ?",
  "La garantie couvre les écrans cassés ?",
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Bonjour et bienvenue chez **NovaShop**. Posez-moi votre question sur la livraison, le paiement, les retours ou la garantie.",
    },
  ]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);

  async function ask(text: string) {
    const q = text.trim();
    if (!q || loading) return;

    setMessages((prev) => [...prev, { role: "client", text: q }]);
    setQuestion("");
    setLoading(true);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: q }),
    });
    const data = await res.json();

    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        text: data.answer ?? data.error ?? "Erreur inconnue",
        sources: data.sources ?? [],
      },
    ]);
    setLoading(false);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col p-6">
      <h1 className="text-3xl font-bold">SupportIA</h1>
      <p className="mt-1 text-gray-600">
        Assistant du service client NovaShop. Il répond uniquement à partir
        des informations officielles de la boutique.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => ask(s)}
            className="rounded-full border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100"
          >
            {s}
          </button>
        ))}
      </div>

      <div className="mt-6 flex-1 space-y-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={
              m.role === "client"
                ? "ml-auto w-fit max-w-[85%] rounded-2xl bg-black px-4 py-3 text-white"
                : "mr-auto w-fit max-w-[85%] rounded-2xl bg-gray-100 px-4 py-3"
            }
          >
            <ReactMarkdown>{m.text}</ReactMarkdown>
            {m.sources && m.sources.length > 0 && (
              <p className="mt-2 text-xs text-gray-500">
                Sources : {m.sources.join(", ")}
              </p>
            )}
          </div>
        ))}
        {loading && <p className="text-gray-500">L'assistant réfléchit...</p>}
      </div>

      <form
        className="mt-6 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          ask(question);
        }}
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Posez votre question..."
          className="flex-1 rounded-xl border border-gray-300 px-4 py-3"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-black px-5 py-3 font-semibold text-white disabled:opacity-50"
        >
          Envoyer
        </button>
      </form>
    </main>
  );
}