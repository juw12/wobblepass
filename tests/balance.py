
import sys, time
from playwright.sync_api import sync_playwright
JS = """([seeds, noise]) => {
  const T = window.wobblepass, out = [];
  let r = 12345; const rnd = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648;
  const gauss = () => (rnd()+rnd()+rnd()+rnd()-2)*1.7;
  let longest = 0;
  for (let s = 1; s <= seeds; s++) {
    let g = {seed: s*104729, hold: null, over: false, names: ['Andi'], turns: []};
    while (g.turns.length < 25) {
      const pair = T.choices(g);
      let best = null;
      for (const [n, item] of pair.entries()) for (const a of [0, Math.PI/2, Math.PI]) for (const x of [-7,-3.5,0,3.5,7]) {
        T.build(g);
        const m = {item, player:0, x, a, y: T.towerTop()-1.2-T.bottomExtent(item,a)};
        const z = T.dropNow(m);
        if (z.fallen) continue;
        const top = T.towerTop() + rnd()*3;
        if (!best || top > best.top) best = {top, m, other: pair[1-n]};
      }
      if (!best) break;
      T.build(g);
      const m = best.m; m.x += gauss()*noise; m.a += gauss()*noise*0.08;
      m.y = T.towerTop()-1.2-T.bottomExtent(m.item,m.a);
      const z = T.dropNow(m);
      if (z.fallen) break;
      g.turns = z.bodies; g.hold = best.other;
      const code = T.encode(g); longest = Math.max(longest, code.length);
      g = T.decode(code);
    }
    out.push(g.turns.length);
  }
  return [out, longest];
}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.goto("http://127.0.0.1:8791/")
    pg.wait_for_timeout(500)
    for noise in (0.6, 1.5):
        t = time.time()
        out, longest = pg.evaluate(JS, [12, noise])
        print("noise", noise, sorted(out), "longest link code", longest, round(time.time()-t), "s", flush=True)
    b.close()
