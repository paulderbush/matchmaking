// Vercel Function: receives the application form and forwards it to a Telegram group.
//
// Environment variables (Vercel -> Project -> Settings -> Environment Variables):
//   BOT_TOKEN  token from @BotFather (mark as Sensitive)
//   ROUTES     JSON: which site sends to which chat, for example
//              {"https://paradisematchmaking.co.uk":"-1001234567890","https://www.paradisematchmaking.co.uk":"-1001234567890"}

const esc = s => String(s ?? "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const clip = (v, n) => String(v ?? "").trim().slice(0, n);

export default {
  async fetch(request) {
    const env = process.env;
    const origin = request.headers.get("Origin") || "";
    let routes = {};
    try { routes = JSON.parse(env.ROUTES || "{}"); } catch {}
    const chatId = routes[origin];

    const cors = {
      "Access-Control-Allow-Origin": chatId ? origin : "null",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Accept",
      "Vary": "Origin",
    };
    const reply = (obj, status = 200) =>
      new Response(JSON.stringify(obj), { status, headers: { ...cors, "Content-Type": "application/json" } });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return reply({ ok: false }, 405);
    if (!chatId || !env.BOT_TOKEN) return reply({ ok: false }, 403);

    let f;
    try { f = await request.formData(); } catch { return reply({ ok: false }, 400); }

    const get = (k, n = 200) => clip(f.get(k), n);
    const name = get("name", 80), contact = get("contact", 120);
    if (!name || !contact || !f.get("consent")) return reply({ ok: false }, 400);

    const text = [
      "<b>New application</b> · " + esc(new URL(origin).hostname),
      "",
      "<b>Name:</b> " + esc(name),
      "<b>You are:</b> " + esc(get("gender", 20)),
      "<b>Age:</b> " + esc(get("age", 3)),
      "<b>City:</b> " + esc(get("city")),
      "<b>Occupation:</b> " + esc(get("job")),
      "<b>Intention:</b> " + esc(get("goal")),
      "<b>Ideal partner:</b> " + esc(get("about", 1000)),
      "",
      "<b>" + esc(get("channel", 20)) + ":</b> " + esc(contact),
    ].join("\n");

    const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true }),
    });
    return reply({ ok: r.ok }, r.ok ? 200 : 502);
  },
};
