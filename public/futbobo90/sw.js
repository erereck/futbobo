// Molde do sw.js (vite.config.ts preenche a versão e a lista de arquivos na hora de publicar).
// Com internet a página vem sempre da rede, então atualização nunca fica presa; sem internet sai tudo do cache DESTA versão,
// página e arquivos juntos. A versão nova espera a aba antiga fechar: nunca troca as peças no meio de uma partida.
const NAME = "futbobo90-e22566738050";
const FILES = ["assets/grain-D4f6zRCb.png","assets/index-CeAFvxAE.js","assets/index-DqY3t1yf.css","assets/worker-Cq63d7Aq.js","crests/ajax.png","crests/alemanha.png","crests/argentina.png","crests/arsenal.png","crests/athletico.png","crests/atletico-madrid.png","crests/atletico-mg.png","crests/atletico-nacional.png","crests/australia.png","crests/bahia.png","crests/barcelona.png","crests/bayern.png","crests/belgica.png","crests/benfica.png","crests/boca-juniors.png","crests/botafogo.png","crests/bragantino.png","crests/brasil.png","crests/camaroes.png","crests/ceara.png","crests/celtic.png","crests/chapecoense.png","crests/chelsea.png","crests/chile.png","crests/colo-colo.png","crests/colombia.png","crests/coreia-do-sul.png","crests/corinthians.png","crests/coritiba.png","crests/costa-do-marfim.png","crests/croacia.png","crests/cruzeiro.png","crests/dinamarca.png","crests/dortmund.png","crests/equador.png","crests/espanha.png","crests/eua.png","crests/flamengo.png","crests/fluminense.png","crests/fortaleza.png","crests/franca.png","crests/gana.png","crests/goias.png","crests/gremio.png","crests/holanda.png","crests/inglaterra.png","crests/inter.png","crests/internacional.png","crests/italia.png","crests/japao.png","crests/juventus.png","crests/liverpool.png","crests/man-city.png","crests/man-utd.png","crests/marrocos.png","crests/mexico.png","crests/milan.png","crests/mirassol.png","crests/nacional-uru.png","crests/napoli.png","crests/nigeria.png","crests/noruega.png","crests/palmeiras.png","crests/paraguai.png","crests/paysandu.png","crests/penarol.png","crests/peru.png","crests/ponte-preta.png","crests/porto.png","crests/portugal.png","crests/portuguesa.png","crests/psg.png","crests/real-madrid.png","crests/remo.png","crests/river-plate.png","crests/roma.png","crests/santa-cruz.png","crests/santos.png","crests/sao-paulo.png","crests/senegal.png","crests/sport.png","crests/sporting.png","crests/suecia.png","crests/tottenham.png","crests/turquia.png","crests/uruguai.png","crests/vasco.png","crests/vitoria.png","fonts/barlow-condensed-600.woff2","fonts/barlow-condensed-700.woff2","fonts/barlow-condensed-800.woff2","fonts/barlow-condensed-900.woff2","fonts/bricolage-grotesque-latin.woff2","fonts/instrument-sans-latin.woff2","fonts/manrope-latin.woff2","icon-180.png","icon-192.png","icon-512.png","icon-head.svg","icon-maskable-512.png","icon-maskable.svg","icon.svg","index.html","manifest.webmanifest"];
self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const box = await caches.open(NAME); const old = await caches.keys();
    // Arquivo com código no nome não muda nunca: reaproveita o da versão anterior em vez de baixar de novo.
    const get = async (f) => { if (/-[\w-]{8}\.\w+$/.test(f) && f.startsWith("assets/")) for (const k of old) { if (!k.startsWith("futbobo90-") || k === NAME) continue; const hit = await (await caches.open(k)).match(f); if (hit) return box.put(f, hit); } const r = await fetch(f, { cache: "no-cache" }); if (!r.ok) throw new Error(f); return box.put(f, r); };
    // De seis em seis: não entope a conexão de quem já está jogando.
    const list = [...FILES]; await Promise.all(Array.from({ length: 6 }, async () => { for (let f = list.shift(); f !== undefined; f = list.shift()) await get(f); }));
  })());
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith("futbobo90-") && k !== NAME) await caches.delete(k); await self.clients.claim(); })());
});
self.addEventListener("fetch", (e) => {
  const r = e.request; const u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const box = () => caches.open(NAME);
  // "no-cache": pergunta ao servidor se mudou. Sem isso o navegador devolvia a página guardada por dez minutos, apontando para arquivo que a versão nova já tirou do ar.
  const net = () => fetch(u.href, { cache: "no-cache", redirect: "manual" });
  if (r.mode === "navigate") {
    e.respondWith((async () => {
      const stored = async () => (await box()).match("index.html");
      const wait = new Promise((res) => setTimeout(res, 3500, null));
      try { const got = await Promise.race([net(), wait]); if (got && got.ok) return got; } catch { /* sem rede */ }
      return (await stored()) ?? net();
    })());
    return;
  }
  e.respondWith((async () => (await (await box()).match(r, { ignoreSearch: true, ignoreVary: true })) ?? fetch(r))());
});
