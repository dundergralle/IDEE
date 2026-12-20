import { getStore } from "@netlify/blobs";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export default async (req) => {
  const store = getStore({ name: "ideas", consistency: "strong" });
  const all = (await store.get("all", { type: "json" })) || [];

  if (req.method === "GET") {
    return json(all.sort((a, b) => b.t - a.t));
  }

  if (req.method === "POST") {
    const body = await req.json().catch(() => null);
    const text = String(body?.text || "").trim().slice(0, 5000);
    if (!text) return json({ error: "tom idé" }, 400);
    const idea = {
      id: String(body.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 7)),
      text,
      t: Number(body.t) || Date.now(),
    };
    all.push(idea);
    await store.setJSON("all", all);
    return json(idea, 201);
  }

  if (req.method === "DELETE") {
    const id = new URL(req.url).searchParams.get("id");
    await store.setJSON("all", all.filter((i) => i.id !== id));
    return json({ ok: true });
  }

  return json({ error: "metod stöds inte" }, 405);
};

export const config = { path: "/api/ideas" };
