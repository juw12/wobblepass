
from playwright.sync_api import sync_playwright
BASE = "http://127.0.0.1:8791/"
errs = []
ok = lambda label, value: print(("PASS " if value else "FAIL ") + label, flush=True)
def phone(b, locale="en-US", w=390, h=844):
    c = b.new_context(viewport={"width":w,"height":h}, device_scale_factor=2, has_touch=True, is_mobile=True, locale=locale, accept_downloads=True)
    pg = c.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    return pg
state = lambda pg: pg.evaluate("window.wobblepass.state()")
def drag(pg, cm):
    s = state(pg)["view"]["scale"]
    pg.mouse.move(195, 300); pg.mouse.down(); pg.mouse.move(195 + cm*s, 300, steps=5); pg.mouse.up()
def safe(pg):
    code = pg.evaluate("window.wobblepass.state().game.turns.length ? window.wobblepass.encode(window.wobblepass.state().game) : null")
    if not code: return 0, 0
    if "brain" not in globals():
        globals()["brain"] = pg.context.browser.new_page(); brain.goto(BASE + "#x"); brain.wait_for_timeout(300)
    return brain.evaluate("""(code) => { const T = window.wobblepass; const g = T.decode(code); let best = [0, 0], low = -1e9;
      for (const [n, item] of T.choices(g).entries()) for (const x of [-7,-3.5,0,3.5,7]) { T.build(g);
        const z = T.dropNow({item, player:0, x, a:0, y:T.towerTop()-1.2-T.bottomExtent(item,0)});
        if (!z.fallen && T.towerTop() > low) { low = T.towerTop(); best = [x, n]; } } return best; }""", code)
def drop(pg, cm=None, pick=0):
    if cm is None: cm, pick = safe(pg)
    pg.click(f".picks button >> nth={pick}")
    pg.wait_for_timeout(250)
    if cm: drag(pg, cm)
    x = state(pg)["held"]["x"]
    pg.click(".controls .main")
    pg.wait_for_selector(".sheet, .picks", timeout=15000)
    pg.wait_for_timeout(200)
    return x
with sync_playwright() as p:
    b = p.chromium.launch()
    for n in range(5):
        k = phone(b, "id-ID", 320, 568); k.goto(BASE)
        if n == 0: k.wait_for_timeout(3500); k.screenshot(path="11small.png")
        k.click("text=Lawan Mochi"); slow = 0
        import time
        while True:
            t0 = time.time(); before = state(k); k.wait_for_selector(".sheet, .picks", timeout=60000)
            print("  turns", len(state(k)["game"]["turns"]), "cat+settle", round(time.time()-t0, 1), "s", flush=True)
            if k.locator(".sheet").count(): break
            x, pick = safe(k); k.click(f".picks button >> nth={pick}"); k.wait_for_timeout(150)
            s = state(k)["view"]["scale"]; k.mouse.move(160, 200); k.mouse.down(); k.mouse.move(160 + x*s, 200, steps=4); k.mouse.up()
            k.click(".controls .main"); k.wait_for_timeout(700)
        print(len(state(k)["game"]["turns"]) - 1, k.inner_text(".sheet h2"), flush=True)
    d = phone(b, "en-US"); d.goto(BASE); d.fill("#name","Rio"); d.click("text=Start a tower"); d.click("text=buys the coffee"); drop(d)
    i = phone(b, "id-ID"); i.goto(d.url); i.wait_for_timeout(400); ok("deal is translated", "traktir kopi" in i.inner_text("#panel")); print(errs)
