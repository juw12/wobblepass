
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
    a, c = phone(b), phone(b, "id-ID", 360, 740)
    a.goto(BASE); a.click("text=Start a tower"); ok("empty name does not start", state(a)["phase"] == "home")
    a.fill("#name", "Juwen"); a.click("text=Start a tower"); a.wait_for_timeout(150); a.screenshot(path="12deal.png"); a.click("text=buys the coffee"); drop(a); link = a.url
    a.reload(); a.wait_for_timeout(400); ok("reload shows waiting, no second go", "Waiting" in a.inner_text("#panel"))
    c.goto(link); c.wait_for_timeout(500); c.screenshot(path="5invite.png")
    ok("friend sees Indonesian invitation", "Giliran kamu" in c.inner_text("#panel") and "Juwen" in c.inner_text("#panel"))
    c.fill("#name", "<b>Sari</b>"); c.click("text=Ambil giliranku")
    ok("leftover offered", "sisa dari Juwen" in c.inner_text("#panel")); c.screenshot(path="6leftover.png")
    drop(c); link2 = c.url; first = state(c)["game"]
    ok("two objects, name kept as plain text", len(first["turns"]) == 2 and first["names"][1] == "<b>Sari</b>")
    c.goto("about:blank"); c.goto(link); c.wait_for_timeout(500); ok("old link cannot be retried", "sudah kamu ambil" in c.inner_text("#panel"))
    link = link2; pages = [a, c]; n = 0
    while n < 14:
        pg = pages[n % 2]; n += 1
        pg.goto("about:blank"); pg.goto(link); pg.wait_for_timeout(500); pg.click(".sheet .main")
        if n == 3:
            pg.click(".picks button >> nth=0"); pg.wait_for_timeout(200); pg.click(".controls .main"); pg.wait_for_timeout(200)
            before = pg.evaluate("Object.values(localStorage).filter(v=>v.includes('pending')).join('')")
            pg.reload(); pg.wait_for_timeout(200); ok("closing in mid-drop replays the same drop", state(pg)["phase"] == "drop")
            pg.wait_for_selector(".sheet", timeout=15000)
        else:
            x = drop(pg, 16 if n > 5 else None)
            if n == 6: ok("drag moves the object", x > 10)
        link = pg.url
        if state(pg)["game"]["over"]: break
    over = state(pg); ok("game ends when something falls (turn %d)" % len(over["game"]["turns"]), over["game"]["over"])
    pg.wait_for_timeout(500); pg.screenshot(path="7over.png")
    with pg.expect_download() as d: pg.click(".row .plain >> nth=1")
    d.value.save_as("card.png")
    v = phone(b, "id-ID"); v.goto(link); v.wait_for_timeout(1800); v.screenshot(path="8replay.png")
    v.wait_for_selector(".sheet", timeout=15000); ok("a third person sees the replay and the loser", "menjatuhkannya" in v.inner_text("#panel"))
    print("link length", len(link), "| share href", v.get_attribute(".sheet a[href*=trakteer]", "href"))
    v.click("text=Menara baru"); ok("new tower goes home", state(v)["phase"] == "home")
    v.goto("about:blank"); v.goto(BASE + "#ATbroken"); v.wait_for_timeout(300); ok("broken link explained", "tidak lengkap" in v.inner_text("#panel"))
    v.click("text=Latihan sendiri"); drop(v); ok("practice goes straight on", v.locator(".picks").count() == 1)
    for _ in range(12):
        if not v.locator(".picks").count(): break
        drop(v, 17)
    ok("practice ends with a record", "Rekor" in v.inner_text("#panel"))
    w = phone(b); w.goto(BASE); w.fill("#name","Andi"); w.click("text=Start a tower"); w.click("text=Nothing, just play"); drop(w)
    href = w.get_attribute("a[href*=wa]", "href"); ok("WhatsApp text has the link", "%23A" in href)
    w.click("text=Next player on this phone"); w.fill("#name", "Budi"); w.click("text=Take my turn"); drop(w)
    ok("two players on one phone", state(w)["game"]["names"] == ["Andi","Budi"])
    w.click("text=Next player on this phone"); w.wait_for_timeout(200); w.screenshot(path="9who.png")
    w.click(".chips button"); w.click("#help"); w.screenshot(path="10help.png"); w.click("text=Got it"); ok("help returns to the turn", w.locator(".picks").count() == 1)
    d = b.new_context(viewport={"width":1366,"height":768}).new_page(); d.goto(BASE); d.wait_for_timeout(4500); d.screenshot(path="wide1.png")
    d.fill("#name","Juwen"); d.keyboard.press("Enter"); d.fill("#deal","does the dishes"); d.keyboard.press("Enter"); d.click(".picks button >> nth=1"); d.keyboard.press("ArrowRight"); d.keyboard.press("ArrowUp"); d.wait_for_timeout(300)
    h = state(d)["held"]; ok("keyboard moves and turns", h["x"] > 0 and h["a"] < 0); d.screenshot(path="wide2.png")
    d.locator("#stage").hover(position={"x":300,"y":300}); d.evaluate("document.activeElement.blur()"); d.keyboard.press(" "); d.wait_for_selector(".sheet", timeout=15000); ok("space drops", True)
    s = phone(b, "id-ID", 320, 568); s.goto(BASE); s.wait_for_timeout(3500); s.screenshot(path="11small.png")
    ok("no sideways scroll", s.evaluate("document.documentElement.scrollWidth") <= 320)
    # the cat: in a link game, and a friend's late answer still opens
    m, f = phone(b), phone(b); m.goto(BASE); m.fill("#name","Rio"); m.click("text=Start a tower"); m.click("text=sends a voice note"); drop(m); sent = m.url
    m.reload(); m.wait_for_timeout(400); ok("reminder text", "still%20waiting" in m.get_attribute("a[href*=wa]", "href") and "voice%20note" in m.get_attribute("a[href*=wa]", "href")); m.screenshot(path="13wait.png")
    m.click("text=Let Mochi play"); m.wait_for_selector(".sheet", timeout=25000); m.wait_for_timeout(200); m.screenshot(path="14cat.png")
    g = state(m)["game"]; ok("Mochi took a turn", g["names"] == ["Rio","Mochi"] and len(g["turns"]) == 2)
    f.goto(sent); f.fill("#name","Tia"); f.wait_for_timeout(300); ok("friend sees the deal", "voice note" in f.inner_text("#panel")); f.click("text=Take my turn"); drop(f); answer = f.url
    if not state(f)["game"]["over"]:
        m.goto("about:blank"); m.goto(answer); m.wait_for_timeout(400); ok("late answer of a friend opens as my turn", "Your turn" in m.inner_text("#panel") and "Tia" in m.inner_text("#panel"))
    m.goto("about:blank"); m.goto(sent); m.wait_for_timeout(400); ok("my old link shows the newer tower", not m.locator("text=Take my turn >> visible=true").count() or state(m)["game"]["names"][-1] == "Mochi")
    k = phone(b); k.goto(BASE); k.click("text=Play Mochi the cat"); rounds = 0
    while rounds < 25:
        rounds += 1
        k.wait_for_selector(".sheet, .picks", timeout=40000)
        if k.locator(".sheet").count(): break
        drop_cm, pick = safe(k)
        k.click(f".picks button >> nth={pick}"); k.wait_for_timeout(200)
        if drop_cm: drag(k, drop_cm if rounds < 9 else 17)
        k.click(".controls .main"); k.wait_for_timeout(700)
    ok("a game against Mochi ends (%d rounds)" % rounds, "Mochi" in k.inner_text(".sheet h2")); k.screenshot(path="15catend.png")
    old = phone(b); old.goto(BASE + "#AT_8zfQJAAEFSnV3ZW4BAgAAAP39AACj"); old.wait_for_timeout(400); ok("links from before still open", "Juwen" in old.inner_text("#panel"))
    # share picture and icons
    o = b.new_page(viewport={"width":1200,"height":630}); o.goto(BASE); o.wait_for_timeout(4200)
    o.evaluate("""() => { document.querySelector('.tools').remove(); document.querySelector('#panel').innerHTML = '<div style="font:800 68px/0.98 Bricolage;letter-spacing:-.045em">Pass the tower. Don\\'t drop it.</div>'; }"""); o.wait_for_timeout(300); o.screenshot(path=r"og.png")
    for size in (192, 512):
        data = o.evaluate("""(size) => { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); x.fillStyle = '#f5b83d'; x.fillRect(0,0,size,size); const k = size/42; x.lineCap = x.lineJoin = 'round';
          for (const [i,px,py,a] of [[5,21,29.5,0],[0,21.5,18.500,-.12]]) { x.setTransform(k,0,0,k,px*k,py*k); x.rotate(a); window.WobblepassItems[i].draw(x); }
          return c.toDataURL('image/png').split(',')[1]; }""", size)
        import base64; open(r"icon-%d.png" % size, "wb").write(base64.b64decode(data))
    print("errors", errs)
    b.close()
