export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname;

    // مین ڈومین
    if (host === "likestays.co" || host === "www.likestays.co") {
      return new Response("Likestays - Main Site", {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    // سب ڈومین پہچانیں
    const subdomain = host.replace(".likestays.co", "");
    const row = await env.DB.prepare(
      "SELECT id, name FROM hosts WHERE subdomain = ?"
    ).bind(subdomain).first();

    if (!row) {
      return new Response("Host not found", { status: 404 });
    }

    return new Response(`Welcome to ${row.name}`, {
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  },
};
