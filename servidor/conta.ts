import { createClient } from "npm:@supabase/supabase-js@2";
const adm = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const cab = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, apikey, content-type", "content-type": "application/json" };
const diz = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: cab });
const hash = async (t: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const DOM = "@aluno.saladofiscal.app";
const acha = async (u: string) => (await adm.auth.admin.listUsers({ perPage: 200 })).data.users.find((x) => x.email === u + DOM);
Deno.serve(async (r) => {
  if (r.method === "OPTIONS") return new Response(null, { headers: cab });
  try {
    const b = await r.json();
    if (b.acao === "convite") {
      const { data } = await adm.auth.getUser((r.headers.get("authorization") ?? "").replace("Bearer ", ""));
      if (!data.user?.app_metadata?.dono) return diz({ erro: "Só o dono da sala gera convites." }, 403);
      const usuario = b.usuario ? String(b.usuario) : null;
      if (b.usuario === "") return diz({ erro: "Digite o usuário do colega." }, 400);
      if (usuario && !(await acha(usuario))) return diz({ erro: "Esse usuário não existe." }, 404);
      const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
      const codigo = [...crypto.getRandomValues(new Uint8Array(10))].map((n) => abc[n % abc.length]).join("");
      const { error } = await adm.from("convites").insert({ hash: await hash(codigo), usuario, expira: new Date(Date.now() + 7 * 864e5).toISOString() });
      if (error) throw error;
      return diz({ codigo });
    }
    if (b.acao === "criar") {
      const usuario = String(b.usuario ?? "").toLowerCase(), senha = String(b.senha ?? ""), nome = String(b.nome ?? "").slice(0, 40);
      if (!/^[a-z0-9._-]{3,30}$/.test(usuario) || senha.length < 8 || senha.length > 72) return diz({ erro: "Confira o usuário e a senha." }, 400);
      const h = await hash(String(b.codigo ?? "").toUpperCase());
      // Marca o convite como usado antes de criar, para que ele não sirva duas vezes.
      const { data: c } = await adm.from("convites").update({ usado: new Date().toISOString() }).eq("hash", h).is("usado", null).gt("expira", new Date().toISOString()).select().maybeSingle();
      if (!c) return diz({ erro: "Código inválido, vencido ou já usado." }, 403);
      const solta = () => adm.from("convites").update({ usado: null }).eq("hash", h);
      if (c.usuario) {
        const u = c.usuario === usuario ? await acha(usuario) : null;
        const e = u ? (await adm.auth.admin.updateUserById(u.id, { password: senha })).error : true;
        if (e) { await solta(); return diz({ erro: "Esse código é de outro usuário, ou a senha não foi aceita." }, 400); }
        return diz({ ok: true });
      }
      const { error } = await adm.auth.admin.createUser({ email: usuario + DOM, password: senha, email_confirm: true, user_metadata: { nome }, app_metadata: { dono: c.dono } });
      if (error) { await solta(); return diz({ erro: /already|exist/i.test(error.message) ? "Esse usuário já existe. Escolha outro." : "Não consegui criar a conta. Tente outra senha." }, 400); }
      return diz({ ok: true });
    }
    return diz({ erro: "Pedido inválido." }, 400);
  } catch (e) { console.error(e); return diz({ erro: "Erro no servidor." }, 500); }
});
