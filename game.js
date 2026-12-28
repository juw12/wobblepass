(function () {
  'use strict';

  const { World, Vec2, Polygon, Edge } = window.planck;
  const ITEMS = window.WobblepassItems;
  const INK = '#1d2b2a';
  const CM = 0.1; // one centimetre in physics units
  const TABLE_HALF = 15;
  const RIM = 1.1; // small edge that stops things from rolling off
  const GAP = 1.2; // how far above the tower an object is let go
  const EASY_TURNS = 3; // no round objects before this turn
  const FLOOR = 17;
  const STEP = 1 / 120;
  const SITE = 'https://juw12.github.io/wobblepass/';
  const LOCAL = ['127.0.0.1', 'localhost'].includes(location.hostname);
  const COUNTER = 'https://github.com/juw12/wobblepass/releases/download/counters/';

  const $ = (selector) => document.querySelector(selector);
  const canvas = $('#stage');
  const ctx = canvas.getContext('2d');
  const panel = $('#panel');
  const statusLine = $('#status');

  /* ---------- words ---------- */

  const WORDS = {
    en: {
      title: "Pass the tower. Don't drop it.",
      intro: 'Put one object on top, then send the link to a friend. Whoever knocks it over loses.',
      name: 'Your name', start: 'Start a tower', practise: 'Practise alone',
      yourTurn: 'Your turn', take: 'Take my turn',
      last: (who, what) => `${who} added the ${what}.`,
      tower: (n, h) => `${n} ${n === 1 ? 'object' : 'objects'}, ${h} cm`,
      pick: 'Pick one. The next player gets the other.',
      pickSolo: 'Pick one. The other comes back next turn.',
      left: (who) => `left by ${who}`,
      move: 'Drag to move. Buttons turn it.', drop: 'Drop',
      wait: 'Hold your breath...',
      stands: 'It stands!', next: 'Now make it somebody else\'s problem.',
      waiting: 'Waiting for the next player', waitingText: 'Your turn is done. Send the tower if you have not yet.',
      already: 'You already took this turn', alreadyText: 'One try per turn. Send your result on.',
      send: 'Send the tower', copy: 'Copy link', copied: 'Copied', whatsapp: 'WhatsApp',
      here: 'Next player on this phone', who: 'Who is next?',
      fell: (who) => `${who} knocked it over`,
      blame: (what) => `It was the ${what}.`,
      sendResult: 'Send the replay', picture: 'Save picture', again: 'New tower', replay: 'Watch again',
      soloOver: 'Down it goes', best: (n) => `Your best: ${n}`,
      objects: 'objects', height: 'cm high',
      shareTurn: (n, what, h) => `Wobblepass, turn ${n}: I put the ${what} on the tower (${h} cm). Your turn, don't drop it.`,
      shareOver: (who, what, n) => `${who} knocked over our tower with the ${what}, after ${n} ${n === 1 ? 'object' : 'objects'}. Watch it fall:`,
      helpTitle: 'How to play',
      help: ['Pick one of two objects and drop it on the tower.', 'If everything stays on the table, send the link on.', 'In a group chat, the first reply counts.', 'If anything falls off, you lose. Everyone can watch it happen.'],
      privacy: 'The tower and the names travel inside the link. No account. The game only counts how many towers are started, joined and finished.',
      close: 'Got it', support: 'Like it? Buy the maker a coffee', broken: 'This link is incomplete. Ask for it again, or start your own tower.',
      left_: 'Turn left', right_: 'Turn right',
      dealTitle: 'What does the loser do?', dealOwn: 'Or make up your own', dealGo: 'Use this', dealNone: 'Nothing, just play',
      deals: ['buys the coffee', 'sends a voice note, singing', 'changes their profile picture for a day'],
      deal: (what) => `The deal: whoever knocks it over ${what}.`,
      playCat: 'Play Mochi the cat', thinking: 'Mochi is thinking...', catDone: 'Mochi kept it standing', catNext: 'Your turn again, or send it to the others.',
      noReply: 'No reply? Let Mochi play', nudge: 'Remind them',
      won: 'You beat Mochi', lost: 'Mochi wins', againCat: 'Play again',
      shareNudge: (n, h) => `Our tower is still waiting: ${n} ${n === 1 ? 'object' : 'objects'}, ${h} cm. Who dares to go next?`,
    },
    id: {
      title: 'Oper menaranya. Jangan sampai jatuh.',
      intro: 'Taruh satu benda di atas, lalu kirim link ke teman. Siapa yang menjatuhkan, dia kalah.',
      name: 'Nama kamu', start: 'Mulai menara', practise: 'Latihan sendiri',
      yourTurn: 'Giliran kamu', take: 'Ambil giliranku',
      last: (who, what) => `${who} menaruh ${what}.`,
      tower: (n, h) => `${n} benda, ${h} cm`,
      pick: 'Pilih satu. Sisanya buat pemain berikutnya.',
      pickSolo: 'Pilih satu. Sisanya muncul lagi nanti.',
      left: (who) => `sisa dari ${who}`,
      move: 'Geser untuk memindah. Tombol untuk memutar.', drop: 'Jatuhkan',
      wait: 'Tahan napas...',
      stands: 'Masih berdiri!', next: 'Sekarang biar orang lain yang pusing.',
      waiting: 'Menunggu pemain berikutnya', waitingText: 'Giliranmu selesai. Kirim menaranya kalau belum.',
      already: 'Giliran ini sudah kamu ambil', alreadyText: 'Satu giliran, satu kesempatan. Kirim hasilmu.',
      send: 'Kirim menaranya', copy: 'Salin link', copied: 'Tersalin', whatsapp: 'WhatsApp',
      here: 'Pemain berikutnya di HP ini', who: 'Siapa berikutnya?',
      fell: (who) => `${who} menjatuhkannya`,
      blame: (what) => `Gara-gara ${what}.`,
      sendResult: 'Kirim tayangan ulang', picture: 'Simpan gambar', again: 'Menara baru', replay: 'Lihat lagi',
      soloOver: 'Jatuh juga', best: (n) => `Rekor kamu: ${n}`,
      objects: 'benda', height: 'cm tinggi',
      shareTurn: (n, what, h) => `Wobblepass, giliran ${n}: aku menaruh ${what} di menara (${h} cm). Giliran kamu, jangan sampai jatuh.`,
      shareOver: (who, what, n) => `${who} menjatuhkan menara kita gara-gara ${what}, setelah ${n} benda. Lihat jatuhnya:`,
      helpTitle: 'Cara main',
      help: ['Pilih satu dari dua benda, lalu jatuhkan ke menara.', 'Kalau semua tetap di meja, kirim linknya.', 'Di grup chat, balasan pertama yang dihitung.', 'Kalau ada yang jatuh, kamu kalah. Semua orang bisa menontonnya.'],
      privacy: 'Menara dan nama pemain disimpan di dalam link. Tanpa akun. Game ini hanya menghitung berapa menara dimulai, diikuti dan selesai.',
      close: 'Oke', support: 'Suka? Traktir pembuatnya kopi', broken: 'Link ini tidak lengkap. Minta lagi, atau mulai menara sendiri.',
      left_: 'Putar kiri', right_: 'Putar kanan',
      dealTitle: 'Yang kalah harus apa?', dealOwn: 'Atau bikin sendiri', dealGo: 'Pakai ini', dealNone: 'Tidak usah, main saja',
      deals: ['traktir kopi', 'kirim voice note nyanyi', 'ganti foto profil sehari'],
      deal: (what) => `Perjanjiannya: yang menjatuhkan ${what}.`,
      playCat: 'Lawan Mochi si kucing', thinking: 'Mochi lagi mikir...', catDone: 'Mochi berhasil', catNext: 'Giliran kamu lagi, atau kirim ke yang lain.',
      noReply: 'Tidak dibalas? Biar Mochi yang main', nudge: 'Ingatkan mereka',
      won: 'Kamu menang lawan Mochi', lost: 'Mochi menang', againCat: 'Main lagi',
      shareNudge: (n, h) => `Menara kita masih menunggu: ${n} benda, ${h} cm. Siapa berani lanjut?`,
    },
  };

  /* ---------- small storage, safe in private mode ---------- */

  const store = {
    get(key, fallback) {
      try {
        // The second key is from the game's first name, so running towers go on.
        const value = localStorage.getItem(`wobblepass:${key}`) ?? localStorage.getItem(`tumpuk:${key}`);
        return value === null ? fallback : JSON.parse(value);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(`wobblepass:${key}`, JSON.stringify(value));
      } catch { /* nothing can be kept; the game still works */ }
    },
  };

  let lang = store.get('lang', (navigator.language || 'en').startsWith('id') ? 'id' : 'en');
  let soundOn = store.get('sound', true);
  const t = (key, ...args) => {
    const word = WORDS[lang][key];
    return typeof word === 'function' ? word(...args) : word;
  };
  const itemName = (index) => ITEMS[index][lang];

  /* ---------- the game inside the link ---------- */

  // turns: {item, player, x, y, a}; when over, the last turn is the drop that knocked it over.
  function encode(game) {
    const bytes = [2];
    const u16 = (value) => bytes.push((value >> 8) & 255, value & 255);
    u16(game.seed >>> 16);
    u16(game.seed & 65535);
    bytes.push(game.hold === null ? 255 : game.hold, game.over ? 1 : 0, game.names.length);
    game.names.forEach((name) => {
      const text = new TextEncoder().encode(name);
      bytes.push(text.length, ...text);
    });
    const deal = new TextEncoder().encode(game.deal || '');
    bytes.push(deal.length, ...deal);
    bytes.push(game.turns.length);
    game.turns.forEach((turn) => {
      bytes.push(turn.item, turn.player);
      u16(Math.round(turn.x * 100) & 65535);
      u16(Math.round(turn.y * 100) & 65535);
      u16(Math.round(wrap(turn.a) * 10000) & 65535);
    });
    bytes.push(bytes.reduce((sum, value) => (sum * 31 + value) & 255, 7));
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decode(text) {
    try {
      const raw = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
      const bytes = Array.from(raw, (char) => char.charCodeAt(0));
      const check = bytes.pop();
      if (check !== bytes.reduce((sum, value) => (sum * 31 + value) & 255, 7)) return null;
      let at = 0;
      const u8 = () => bytes[at++];
      const u16 = () => (u8() << 8) | u8();
      const i16 = () => (u16() << 16) >> 16;
      const format = u8();
      if (format !== 1 && format !== 2) return null;
      const seed = ((u16() << 16) | u16()) >>> 0;
      const hold = u8();
      const over = u8() === 1;
      const words = () => {
        const size = u8();
        const text = new TextDecoder().decode(new Uint8Array(bytes.slice(at, at + size)));
        at += size;
        return text;
      };
      const names = Array.from({ length: u8() }, words);
      const deal = format === 2 ? words() : '';
      const turns = Array.from({ length: u8() }, () => ({
        item: u8(), player: u8(), x: i16() / 100, y: i16() / 100, a: i16() / 10000,
      }));
      const valid = at === bytes.length && turns.length && (hold === 255 || ITEMS[hold])
        && turns.every((turn) => ITEMS[turn.item] && names[turn.player]);
      return valid ? { seed, hold: hold === 255 ? null : hold, over, names, deal, turns } : null;
    } catch {
      return null;
    }
  }

  function wrap(angle) {
    return Math.atan2(Math.sin(angle), Math.cos(angle));
  }

  function random(seed, index) {
    let value = (seed ^ Math.imul(index + 1, 0x9e3779b1)) >>> 0;
    value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
    value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
    return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
  }

  function choices(current) {
    const count = current.turns.length;
    const recent = current.turns.slice(-4).map((turn) => turn.item);
    const draw = (salt, taken) => {
      const free = ITEMS.map((_, index) => index)
        .filter((index) => !taken.includes(index) && !(count < EASY_TURNS && ITEMS[index].tricky));
      return free[Math.floor(random(current.seed, count * 2 + salt) * free.length)];
    };
    const first = current.hold === null ? draw(0, recent) : current.hold;
    return [first, draw(1, [...recent, first])];
  }

  /* ---------- physics ---------- */

  const SET_DOWN = 3; // fastest fall of a placed object, 30 cm a second
  let world = null;
  let gentle = null;
  let bodies = [];
  let onSettle = null;
  let quiet = 0;
  let simTime = 0;
  let fallen = false;

  function resetWorld() {
    world = new World({ gravity: new Vec2(0, 26), allowSleep: true });
    const table = world.createBody();
    table.createFixture(new Polygon(
      [[-TABLE_HALF, 0], [TABLE_HALF, 0], [TABLE_HALF, 2.4], [-TABLE_HALF, 2.4]]
        .map(([x, y]) => new Vec2(x * CM, y * CM)),
    ), { friction: 1 });
    [-TABLE_HALF, TABLE_HALF - 1].forEach((x) => table.createFixture(new Polygon(
      [[x, -RIM], [x + 1, -RIM], [x + 1, 0], [x, 0]].map(([px, py]) => new Vec2(px * CM, py * CM)),
    ), { friction: 1 }));
    const floor = world.createBody();
    floor.createFixture(new Edge(new Vec2(-40, FLOOR * CM), new Vec2(40, FLOOR * CM)), { friction: 0.8 });
    world.on('post-solve', (contact, impulse) => thud(Math.max(...impulse.normalImpulses)));
    bodies = [];
    gentle = null;
    onSettle = null;
    quiet = 0;
    simTime = 0;
    fallen = false;
  }

  function addBody(turn, awake) {
    const body = world.createBody({
      type: 'dynamic',
      position: new Vec2(turn.x * CM, turn.y * CM),
      angle: turn.a,
      linearDamping: 0.05,
      angularDamping: 2.5,
      awake,
      bullet: awake,
    });
    const item = ITEMS[turn.item];
    item.polys.forEach((points) => body.createFixture(
      new Polygon(points.map(([x, y]) => new Vec2(x * CM, y * CM))),
      { density: item.density, friction: 1, restitution: 0 },
    ));
    if (awake) gentle = body;
    const entry = { body, item: turn.item, player: turn.player };
    bodies.push(entry);
    return entry;
  }

  const poseOf = ({ body, item, player }) => {
    const position = body.getPosition();
    return { item, player, x: position.x / CM, y: position.y / CM, a: body.getAngle() };
  };

  function topOf(pose) {
    const sin = Math.sin(pose.a);
    const cos = Math.cos(pose.a);
    return Math.min(...ITEMS[pose.item].polys.flat().map(([x, y]) => pose.y + x * sin + y * cos));
  }

  function bottomExtent(item, angle) {
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    return Math.max(...ITEMS[item].polys.flat().map(([x, y]) => x * sin + y * cos));
  }

  const towerTop = () => Math.min(0, ...bodies.map(poseOf).filter((pose) => pose.y < 1).map(topOf));
  const heightText = (top) => String(Math.round(-top));

  function advance(seconds) {
    const step = thinking ? 1 / 60 : STEP; // coarser when the cat only imagines a move
    const patience = thinking ? 3 : 7;
    for (let time = 0; time < seconds; time += step) {
      if (gentle && !fallen) {
        // Set down like by a hand, not thrown from the top of the tower.
        const speed = gentle.getLinearVelocity();
        if (speed.y > SET_DOWN) gentle.setLinearVelocity(new Vec2(speed.x, SET_DOWN));
      }
      world.step(step, thinking ? 6 : 10, thinking ? 4 : 10);
      simTime += step;
      if (!onSettle) continue;
      if (!fallen && bodies.some(({ body }) => body.getPosition().y / CM > 1.5)) {
        fallen = true;
        quiet = 0;
        thump();
      }
      const calm = bodies.every(({ body }) => !body.isAwake()
        || (body.getLinearVelocity().length() < 0.03 && Math.abs(body.getAngularVelocity()) < 0.05));
      quiet = calm ? quiet + step : 0;
      const done = fallen ? (quiet > 0.4 || simTime > 3.5) : (quiet > (thinking ? 0.3 : 0.7) || simTime > patience);
      if (done) {
        const finish = onSettle;
        onSettle = null;
        finish(fallen);
        return;
      }
    }
  }

  /* ---------- sound ---------- */

  let audio = null;
  let thinking = false;
  let lastThud = 0;

  function wakeAudio() {
    if (!soundOn) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      audio.resume();
    } catch { /* no sound on this device */ }
  }

  function tone(frequency, length, volume, type) {
    if (!audio || !soundOn || audio.state !== 'running') return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.45, now + length);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + length);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(now + length);
  }

  function thud(impulse) {
    if (thinking) return;
    const now = performance.now();
    if (impulse < 0.6 || now - lastThud < 70) return;
    lastThud = now;
    tone(130 + Math.random() * 70, 0.13, Math.min(0.3, impulse * 0.06), 'triangle');
  }

  function thump() {
    if (thinking) return;
    tone(90, 0.5, 0.35, 'sawtooth');
    if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
  }

  /* ---------- picture ---------- */

  let view = { scale: 8, x: 0, y: 0, top: -30 };
  let held = null; // the object in the player's hand
  let phase = 'home';

  function resize() {
    const ratio = Math.min(3, Math.max(1.5, window.devicePixelRatio || 1));
    canvas.width = Math.round(innerWidth * ratio);
    canvas.height = Math.round(innerHeight * ratio);
    canvas.ratio = ratio;
  }

  function frame() {
    const wide = innerWidth >= 900;
    const panelSpace = wide ? 30 : Math.min(panel.offsetHeight + 8, innerHeight * 0.72);
    const topSpace = 62 + statusLine.offsetHeight + 8;
    const top = towerTop();
    const headroom = held || phase === 'drop' ? 27 : 5;
    const goalTop = Math.min(top - headroom, phase === 'home' ? -26 : -30);
    view.top += (goalTop - view.top) * (view.ready ? 0.12 : 1);
    view.ready = true;
    const room = Math.max(110, innerHeight - topSpace - panelSpace);
    const width = wide ? innerWidth - 400 - innerWidth * 0.05 : innerWidth;
    view.scale = Math.min(width / 40, room / (5 - view.top), 15);
    view.x = width / 2;
    view.y = innerHeight - panelSpace - 5 * view.scale;
  }

  function drawItem(target, pose) {
    target.save();
    target.translate(pose.x, pose.y);
    target.rotate(pose.a);
    target.lineJoin = 'round';
    target.lineCap = 'round';
    ITEMS[pose.item].draw(target);
    target.restore();
  }

  function drawScene(target, poses) {
    target.fillStyle = '#e3a22c';
    target.fillRect(-200, FLOOR, 400, 100);
    target.fillStyle = '#17503f';
    target.fillRect(-11, 2, 2, FLOOR - 2);
    target.fillRect(9, 2, 2, FLOOR - 2);
    target.lineJoin = 'round';
    target.beginPath();
    [[-15, -RIM], [-14, -RIM], [-14, 0], [14, 0], [14, -RIM], [15, -RIM], [15, 2.4], [-15, 2.4]]
      .forEach(([x, y], index) => (index ? target.lineTo(x, y) : target.moveTo(x, y)));
    target.closePath();
    target.fillStyle = '#1f6b5c';
    target.fill();
    target.lineWidth = 0.5;
    target.strokeStyle = INK;
    target.stroke();
    poses.forEach((pose) => drawItem(target, pose));
  }

  function render() {
    frame();
    const ratio = canvas.ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.setTransform(ratio * view.scale, 0, 0, ratio * view.scale, ratio * view.x, ratio * view.y);
    drawScene(ctx, bodies.map(poseOf));
    if (held) {
      held.y = towerTop() - GAP - bottomExtent(held.item, held.a);
      ctx.save();
      ctx.setLineDash([0.8, 1]);
      ctx.lineWidth = 0.25;
      ctx.strokeStyle = '#1d2b2a88';
      ctx.beginPath();
      ctx.moveTo(held.x, held.y);
      ctx.lineTo(held.x, 0);
      ctx.stroke();
      ctx.restore();
      drawItem(ctx, held);
    }
  }

  let before = 0;
  let turning = 0;
  function loop(now) {
    const seconds = Math.min(0.12, (now - before) / 1000 || 0);
    before = now;
    if (held && turning) held.a = wrap(held.a + turning * seconds * 1.9);
    if (phase === 'drop' || phase === 'home') advance(seconds);
    render();
    requestAnimationFrame(loop);
  }

  /* ---------- screens ---------- */

  let game = null;
  let solo = false;
  let cat = false; // a game against the cat, kept on this device
  let me = 0;
  let base = ''; // the link this turn started from
  const CAT = 'Mochi';

  function element(tag, attributes = {}, ...children) {
    const node = document.createElement(tag);
    Object.entries(attributes).forEach(([key, value]) => {
      if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else if (value !== null && value !== false) node.setAttribute(key, value === true ? '' : value);
    });
    node.append(...children.filter((child) => child !== null));
    return node;
  }

  function show(...children) {
    panel.replaceChildren(...children);
  }

  function sheet(...children) {
    show(element('div', { class: 'sheet' }, ...children));
  }

  const button = (className, label, action) => element('button', { class: className, onclick: action }, label);

  let redraw = () => {};
  function screen(draw) {
    redraw = draw;
    draw();
  }

  function build(current, count = current.turns.length) {
    resetWorld();
    current.turns.slice(0, count).forEach((turn) => addBody(turn, false));
    view.ready = false;
  }

  let homeTimers = [];
  function home(message) {
    homeTimers.forEach(clearTimeout);
    game = null;
    held = null;
    solo = false;
    cat = false;
    phase = 'home';
    history.replaceState(null, '', location.pathname + location.search);
    resetWorld();
    view.ready = false;
    [[1, 0, 0], [5, 1, 0], [12, -0.5, 0], [0, 0, 0]].forEach(([item, x, a], index) => {
      homeTimers.push(setTimeout(() => {
        if (phase === 'home') addBody({ item, player: 0, x, y: towerTop() - 9, a }, true);
      }, 200 + index * 750));
    });
    screen(() => {
      statusLine.textContent = '';
      sheet(
        element('h1', {}, t('title')),
        element('p', {}, message || t('intro')),
        nameField(),
        button('main', t('start'), () => {
          const name = readName();
          if (name) makeDeal(name);
        }),
        button('plain wide', t('playCat'), () => {
          solo = true;
          cat = true;
          begin($('#name').value.trim() || store.get('name', '') || '-');
        }),
        button('link', t('practise'), () => {
          solo = true;
          begin(store.get('name', '') || '-');
        }),
      );
    });
  }

  function makeDeal(name) {
    const go = (deal) => begin(name, deal);
    screen(() => {
      statusLine.textContent = '';
      const own = element('input', { id: 'deal', maxlength: 45, enterkeyhint: 'go', autocomplete: 'off' });
      const use = () => (own.value.trim() ? go(own.value.trim()) : own.focus());
      own.addEventListener('keydown', (event) => { if (event.key === 'Enter') use(); });
      sheet(
        element('h2', {}, t('dealTitle')),
        element('div', { class: 'deals' }, ...t('deals').map((deal, index) => button('plain', deal, () => go(`#${index}`)))),
        element('label', {}, t('dealOwn'), element('div', { class: 'own' }, own, button('plain', t('dealGo'), use))),
        button('link', t('dealNone'), () => go('')),
      );
    });
  }

  function nameField(value = store.get('name', '')) {
    const input = element('input', { id: 'name', maxlength: 14, autocomplete: 'nickname', enterkeyhint: 'go', value });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') panel.querySelector('.main').click();
    });
    return element('label', {}, t('name'), input);
  }

  function readName(remember = true) {
    const input = $('#name');
    const name = input.value.trim().slice(0, 14);
    if (!name) {
      input.focus();
      return '';
    }
    if (remember) store.set('name', name);
    return name;
  }

  function begin(name, deal = '') {
    wakeAudio();
    game = {
      seed: crypto.getRandomValues(new Uint32Array(1))[0], hold: null, over: false, names: [name], deal, turns: [],
    };
    me = 0;
    base = '';
    build(game);
    choose();
  }

  function seat(name) {
    const known = game.names.findIndex((other) => other.toLowerCase() === name.toLowerCase());
    if (known >= 0) return known;
    game.names.push(name);
    return game.names.length - 1;
  }

  function thumbnail(index) {
    const small = element('canvas', { width: 300, height: 200 });
    const pen = small.getContext('2d');
    pen.setTransform(10.5, 0, 0, 10.5, 150, 102);
    drawItem(pen, { item: index, x: 0, y: 0, a: 0 });
    return small;
  }

  function choose() {
    phase = 'choose';
    const pair = choices(game);
    const previous = game.turns.at(-1);
    screen(() => {
      statusLine.textContent = game.turns.length ? t('tower', game.turns.length, heightText(towerTop())) : '';
      const leftover = (!solo || cat) && game.hold !== null && previous && t('left', game.names[previous.player]);
      show(
        element('p', { class: 'hint' }, t(solo ? 'pickSolo' : 'pick')),
        element('div', { class: 'picks' }, ...pair.map((item, index) => element(
          'button',
          { 'data-item': item, onclick: () => aim(item, pair[1 - index]) },
          thumbnail(item),
          itemName(item),
          index === 0 && leftover ? element('small', {}, leftover) : null,
        ))),
      );
    });
  }

  const ARROW = (flip) => {
    const holder = document.createElement('span');
    holder.innerHTML = `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;${flip ? 'transform:scaleX(-1)' : ''}"><path d="M4 5v5h5"/><path d="M4.6 10A8 8 0 1 1 5 16"/></svg>`;
    return holder;
  };

  function turnButton(direction) {
    const stop = () => { turning = 0; };
    const node = element('button', {
      class: 'turn',
      'aria-label': t(direction < 0 ? 'left_' : 'right_'),
      onpointerdown: (event) => {
        event.preventDefault();
        turning = direction;
        if (held) held.a = wrap(held.a + direction * 0.05);
      },
      onpointerup: stop, onpointerleave: stop, onpointercancel: stop,
      oncontextmenu: (event) => event.preventDefault(),
      onkeydown: (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          event.stopPropagation();
          held.a = wrap(held.a + direction * 0.13);
        }
      },
    }, ARROW(direction > 0));
    return node;
  }

  function aim(item, other) {
    wakeAudio();
    phase = 'aim';
    held = { item, player: me, x: 0, y: 0, a: 0, other };
    screen(() => {
      statusLine.textContent = game.turns.length ? t('tower', game.turns.length, heightText(towerTop())) : itemName(item);
      show(
        element('p', { class: 'hint' }, t('move')),
        element('div', { class: 'controls' },
          turnButton(-1),
          button('main', t('drop'), release),
          turnButton(1)),
      );
    });
  }

  function catTurn() {
    const mine = game;
    me = seat(CAT);
    phase = 'think';
    screen(() => {
      statusLine.textContent = t('thinking');
      show();
    });
    const pair = choices(game);
    const poses = bodies.map(poseOf);
    const summit = poses.length ? poses.reduce((high, pose) => (topOf(pose) < topOf(high) ? pose : high)).x : 0;
    const plans = pair.flatMap((item, index) => [-7, -3.5, 0, 3.5, 7].flatMap((x) => [0, Math.PI / 2]
      .map((a) => ({ item, x, a, other: pair[1 - index] }))))
      .sort(() => Math.random() - 0.5);
    // Tried first (taken from the end): straight on top of the tower.
    pair.forEach((item, index) => plans.push({ item, x: summit, a: 0, other: pair[1 - index] }));
    let best = null;
    let began = 0;
    let tried = 0;
    const think = () => {
      if (game !== mine || phase !== 'think') return;
      thinking = true;
      began = began || performance.now();
      const until = performance.now() + 40;
      while (plans.length && performance.now() < until) {
        const plan = plans.pop();
        build(game);
        const result = dropNow({ ...plan, player: me, y: towerTop() - GAP - bottomExtent(plan.item, plan.a) });
        // Low is good, a tower that shifted or is still moving is not.
        const shift = Math.max(0, ...poses.map((pose, index) => Math.hypot(
          result.bodies[index].x - pose.x, result.bodies[index].y - pose.y,
        )));
        const tilt = Math.abs(Math.sin(2 * (result.bodies.at(-1).a - plan.a)));
        const slid = Math.abs(result.bodies.at(-1).x - plan.x);
        tried += 1;
        const top = result.fallen ? -1000
          : towerTop() - shift * 6 - tilt * 25 - slid * 3 - (quiet > 0.3 ? 0 : 60) + Math.random() * 3;
        if (!best || top > best.top) best = { ...plan, top };
      }
      build(game);
      view.ready = true;
      thinking = false;
      const spent = performance.now() - began;
      if (plans.length && spent < (best.top > -1000 && tried >= 8 ? 1500 : 4000)) {
        setTimeout(think, 0);
        return;
      }
      // A paw is not a steady hand.
      const nerves = Math.min(1, game.turns.length / 14);
      const shake = () => (Math.random() + Math.random() + Math.random() - 1.5) * nerves;
      phase = 'aim';
      held = {
        item: best.item, player: me, x: best.x + shake() * 1.9, y: 0, a: best.a + shake() * 0.12, other: best.other,
      };
      setTimeout(() => {
        if (game === mine && phase === 'aim') release();
      }, 900);
    };
    setTimeout(think, 350);
  }

  function dropNow(move) {
    bodies.forEach(({ body }) => body.setAwake(true));
    addBody(move, true);
    let result = null;
    onSettle = (dropped) => { result = { fallen: dropped, bodies: bodies.map(poseOf) }; };
    while (!result) advance(0.1);
    return result;
  }

  function release() {
    if (!held) return;
    turning = 0;
    held.y = towerTop() - GAP - bottomExtent(held.item, held.a);
    const { item, player, x, y, a, other } = held;
    // Same rounding as in the link, so the replay is the drop the player made.
    const move = {
      item, player, x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, a: Math.round(a * 10000) / 10000, other,
    };
    held = null;
    if (!solo) remember({ pending: move, names: game.names, from: base });
    fall(move);
  }

  function fall(move) {
    const start = game.turns.slice();
    phase = 'drop';
    simTime = 0;
    quiet = 0;
    fallen = false;
    bodies.forEach(({ body }) => body.setAwake(true));
    addBody(move, true);
    screen(() => {
      statusLine.textContent = t('wait');
      show();
    });
    onSettle = (dropped) => {
      phase = 'rest';
      const { other, ...turn } = move;
      game.turns = dropped ? [...start, turn] : bodies.map(poseOf);
      game.over = dropped;
      game.hold = other;
      if (solo) {
        if (dropped) soloEnd();
        else if (cat && move.player === 0) catTurn();
        else {
          me = 0;
          choose();
        }
        return;
      }
      const hash = encode(game);
      const old = store.get(`g:${game.seed}`, {});
      const byCat = game.names[move.player] === CAT;
      const known = remember({
        pending: null, done: { ...old.done, [base]: hash }, ...(byCat ? {} : { self: move.player }),
      });
      base = hash;
      history.replaceState(null, '', `#${hash}`);
      if (game.turns.length === 1) count('started');
      else if (!known.counted) count('joined');
      remember({ counted: true });
      if (dropped) {
        count('finished');
        ended();
      } else {
        if (byCat) passOn('catDone', 'catNext');
        else passOn('stands', 'next');
      }
    };
  }

  function remember(change) {
    const key = `g:${game.seed}`;
    const old = store.get(key, {});
    store.set(key, { ...old, ...change });
    return old;
  }

  function catEnd() {
    const won = game.names[game.turns.at(-1).player] === CAT;
    screen(() => {
      statusLine.textContent = '';
      sheet(
        element('h2', {}, t(won ? 'won' : 'lost')),
        element('p', {}, `${t('blame', itemName(game.turns.at(-1).item))} ${t('tower', game.turns.length - 1, heightText(standingTop()))}.`),
        button('main', t('againCat'), () => begin(game.names[0])),
        button('plain wide', t('start'), () => home()),
      );
    });
  }

  function soloEnd() {
    if (cat) {
      catEnd();
      return;
    }
    const total = game.turns.length - 1;
    const best = Math.max(total, store.get('best', 0));
    store.set('best', best);
    screen(() => {
      statusLine.textContent = '';
      sheet(
        element('h2', {}, t('soloOver')),
        element('p', {}, `${t('blame', itemName(game.turns.at(-1).item))} ${t('tower', total, heightText(standingTop()))}. ${t('best', best)}.`),
        button('main', t('start'), () => home()),
        button('link', t('practise'), () => { begin(store.get('name', '') || '-'); }),
      );
    });
  }

  const standingTop = () => Math.min(0, ...game.turns.slice(0, game.over ? -1 : undefined).map(topOf));
  const linkOf = () => `${LOCAL ? location.origin + location.pathname : SITE}#${encode(game)}`;

  // A ready-made deal travels as a number, so everyone reads it in their own language.
  const dealLine = () => t('deal', t('deals')[/^#\d$/.test(game.deal) ? Number(game.deal[1]) : -1] || game.deal);

  let nudging = false;
  function shareText() {
    const last = game.turns.at(-1);
    const height = heightText(standingTop());
    let text = t('shareTurn', game.turns.length, itemName(latestItem()), height);
    if (nudging || game.names[last.player] === CAT) text = t('shareNudge', game.turns.length, height);
    if (game.over) text = t('shareOver', game.names[last.player], itemName(last.item), game.turns.length - 1);
    return game.deal ? `${text}\n${dealLine()}` : text;
  }

  // Poses are saved in the order in which the objects were placed.
  const latestItem = () => game.turns.at(-1).item;

  async function send() {
    if (navigator.share) {
      try {
        await navigator.share({ text: `${shareText()}\n${linkOf()}` });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    window.open(whatsapp(), '_blank', 'noopener');
  }

  const whatsapp = () => `https://wa.me/?text=${encodeURIComponent(`${shareText()}\n${linkOf()}`)}`;

  async function copy(event) {
    const target = event.currentTarget;
    const text = `${shareText()}\n${linkOf()}`;
    try {
      await navigator.clipboard.writeText(text);
      target.textContent = t('copied');
    } catch {
      // Inside a frame the clipboard can be closed: the old way still works there.
      const area = element('textarea', { readonly: true, style: 'position:fixed;opacity:0' });
      area.value = text;
      document.body.append(area);
      area.select();
      const copied = document.execCommand('copy');
      area.remove();
      if (copied) target.textContent = t('copied');
      else window.prompt(t('copy'), text);
    }
  }

  const shareRow = () => element('div', { class: 'row' },
    element('a', { class: 'plain', href: whatsapp(), target: '_blank', rel: 'noopener' }, t('whatsapp')),
    button('plain', t('copy'), copy));

  function passOn(title, text) {
    phase = 'rest';
    nudging = title === 'waiting';
    const afterCat = game.names[game.turns.at(-1).player] === CAT;
    const mine = () => {
      me = store.get(`g:${game.seed}`, {}).self || 0;
      choose();
    };
    screen(() => {
      statusLine.textContent = t('tower', game.turns.length, heightText(standingTop()));
      sheet(
        element('h2', {}, t(title)),
        element('p', {}, t(text)),
        afterCat ? button('main', t('take'), mine) : button('main', t(nudging ? 'nudge' : 'send'), send),
        shareRow(),
        afterCat ? null : button('plain wide', t('noReply'), () => { wakeAudio(); catTurn(); }),
        button('link', t('here'), nextHere),
      );
    });
  }

  function nextHere() {
    const others = game.names.filter((name, index) => index !== game.turns.at(-1).player && name !== CAT);
    const take = (name) => {
      me = seat(name);
      choose();
    };
    screen(() => {
      sheet(
        element('h2', {}, t('who')),
        others.length
          ? element('div', { class: 'chips' }, ...others.map((name) => button('', name, () => take(name))))
          : null,
        nameField(''),
        button('main', t('take'), () => {
          const name = readName(false);
          if (name) take(name);
        }),
      );
      if (!others.length) $('#name').focus();
    });
  }

  function invited() {
    const last = game.turns.at(-1);
    phase = 'rest';
    screen(() => {
      statusLine.textContent = t('tower', game.turns.length, heightText(standingTop()));
      sheet(
        element('h2', {}, t('yourTurn')),
        element('p', {}, `${t('last', game.names[last.player], itemName(last.item))} ${game.deal ? dealLine() : t('intro')}`),
        nameField(),
        button('main', t('take'), () => {
          const name = readName();
          if (!name) return;
          wakeAudio();
          me = seat(name);
          choose();
        }),
      );
    });
  }

  function ended() {
    phase = 'rest';
    const last = game.turns.at(-1);
    screen(() => {
      statusLine.textContent = '';
      sheet(
        element('h2', {}, t('fell', game.names[last.player])),
        element('p', {}, `${t('blame', itemName(last.item))} ${game.deal ? dealLine() : ''}`),
        element('div', { class: 'score' },
          element('span', {}, element('b', {}, String(game.turns.length - 1)), t('objects')),
          element('span', {}, element('b', {}, heightText(standingTop())), t('height'))),
        button('main', t('sendResult'), send),
        element('div', { class: 'row' }, button('plain', t('replay'), replay), button('plain', t('picture'), savePicture)),
        element('div', { class: 'row' }, button('plain', t('again'), () => home())),
        element('a', { class: 'link', href: 'https://trakteer.id/juw12', target: '_blank', rel: 'noopener' }, t('support')),
      );
    });
  }

  function replay() {
    wakeAudio();
    const last = game.turns.at(-1);
    build(game, game.turns.length - 1);
    phase = 'watch';
    screen(() => {
      statusLine.textContent = t('last', game.names[last.player], itemName(last.item));
      show();
    });
    const watched = game;
    setTimeout(() => {
      if (game !== watched || phase !== 'watch') return;
      phase = 'drop';
      bodies.forEach(({ body }) => body.setAwake(true));
      addBody(last, true);
      onSettle = ended;
    }, 1100);
  }

  function picture() {
    const card = element('canvas', { width: 1080, height: 1350 });
    const pen = card.getContext('2d');
    const last = game.turns.at(-1);
    const poses = game.turns;
    const top = Math.min(...poses.map(topOf));
    pen.fillStyle = '#f5b83d';
    pen.fillRect(0, 0, 1080, 1350);
    const scale = Math.min(24, 810 / (12 - top));
    pen.setTransform(scale, 0, 0, scale, 540, 1240 - 12 * scale);
    drawScene(pen, poses);
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.fillStyle = '#e3a22c';
    pen.fillRect(0, 1240, 1080, 110);
    pen.fillStyle = INK;
    pen.textAlign = 'center';
    let size = 82;
    const headline = t('fell', game.names[last.player]);
    do {
      pen.font = `800 ${size}px Bricolage, sans-serif`;
      size -= 3;
    } while (pen.measureText(headline).width > 960);
    pen.fillText(headline, 540, 150);
    pen.font = '600 44px Bricolage, sans-serif';
    pen.fillText(`${t('blame', itemName(last.item))} ${t('tower', game.turns.length - 1, heightText(standingTop()))}.`, 540, 225);
    if (game.deal) {
      let small = 38;
      do {
        pen.font = `600 ${small}px Bricolage, sans-serif`;
        small -= 2;
      } while (pen.measureText(dealLine()).width > 980);
      pen.fillText(dealLine(), 540, 290);
    }
    pen.font = '700 34px Bricolage, sans-serif';
    pen.fillText('juw12.github.io/wobblepass', 540, 1318);
    return card;
  }

  function savePicture() {
    picture().toBlob(async (blob) => {
      const file = new File([blob], 'wobblepass.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          return;
        } catch (error) {
          if (error.name === 'AbortError') return;
        }
      }
      const link = element('a', { href: URL.createObjectURL(blob), download: 'wobblepass.png' });
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    });
  }

  function showHelp() {
    if (phase === 'drop' || phase === 'watch') return;
    const back = redraw;
    const closeHelp = () => screen(back);
    statusLine.textContent = '';
    sheet(
      element('h2', {}, t('helpTitle')),
      element('ol', {}, ...t('help').map((line) => element('li', {}, line))),
      element('p', { class: 'small' }, t('privacy')),
      button('main', t('close'), closeHelp),
    );
  }

  /* ---------- counting: three numbers, no person ---------- */

  function count(name) {
    if (LOCAL || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
    fetch(`${COUNTER}${name}.txt`, { mode: 'no-cors', cache: 'no-store' }).catch(() => {});
  }

  /* ---------- opening a link ---------- */

  function open() {
    homeTimers.forEach(clearTimeout);
    held = null;
    solo = false;
    cat = false;
    turning = 0;
    const hash = location.hash.slice(1);
    if (!hash) {
      home();
      return;
    }
    const incoming = decode(hash);
    if (!incoming) {
      home(t('broken'));
      return;
    }
    game = incoming;
    const known = store.get(`g:${game.seed}`, {});
    const done = known.done || {};
    base = hash;
    const taken = Boolean(done[hash]);
    while (done[base] && done[base] !== base) base = done[base];
    if (taken) {
      game = decode(base) || incoming;
      history.replaceState(null, '', `#${base}`);
    }
    if (game.over) {
      replay();
      return;
    }
    build(game);
    if (taken) {
      passOn('already', 'alreadyText');
    } else if (known.pending && known.from === hash) {
      // The page was closed in the middle of the drop: the same drop is played out.
      game.names = known.names;
      me = known.pending.player;
      fall(known.pending);
    } else if (Object.values(done).includes(hash)) {
      passOn('waiting', 'waitingText');
    } else {
      invited();
    }
  }

  /* ---------- input ---------- */

  let drag = null;
  canvas.addEventListener('pointerdown', (event) => {
    if (!held) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, from: event.clientX, x: held.x };
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!drag || !held || event.pointerId !== drag.id) return;
    held.x = Math.max(-18, Math.min(18, drag.x + (event.clientX - drag.from) / view.scale));
  });
  ['pointerup', 'pointercancel'].forEach((name) => canvas.addEventListener(name, () => { drag = null; }));
  canvas.addEventListener('wheel', (event) => {
    if (held) held.a = wrap(held.a + event.deltaY * 0.002);
  }, { passive: true });
  addEventListener('keydown', (event) => {
    if (!held || event.target.tagName === 'INPUT') return;
    const move = { ArrowLeft: -0.4, ArrowRight: 0.4 }[event.key];
    const turn = { ArrowUp: -0.06, ArrowDown: 0.06, q: -0.06, e: 0.06 }[event.key];
    if (move) held.x = Math.max(-18, Math.min(18, held.x + move));
    if (turn) held.a = wrap(held.a + turn);
    if (event.key === ' ' && event.target.tagName !== 'BUTTON') {
      event.preventDefault();
      release();
    }
  });

  function drawTools() {
    document.documentElement.lang = lang;
    $('#lang').textContent = lang === 'en' ? 'ID' : 'EN';
    $('#sound').innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.500V5.500L7.500 9.500z" fill="currentColor"/>${soundOn ? '<path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`;
    $('#sound').setAttribute('aria-pressed', String(soundOn));
  }

  $('#home').addEventListener('click', () => { if (phase !== 'drop') home(); });
  $('#help').addEventListener('click', showHelp);
  $('#lang').addEventListener('click', () => {
    lang = lang === 'en' ? 'id' : 'en';
    store.set('lang', lang);
    drawTools();
    redraw();
  });
  $('#sound').addEventListener('click', () => {
    soundOn = !soundOn;
    store.set('sound', soundOn);
    if (soundOn) wakeAudio();
    drawTools();
  });
  addEventListener('resize', resize);
  addEventListener('hashchange', open);

  window.wobblepass = {
    encode, decode, choices, build, advance, addBody, towerTop, poseOf, bottomExtent,
    state: () => ({ game, phase, held, bodies: bodies.map(poseOf), view }),
    picture,
    wake: () => bodies.forEach(({ body }) => body.setAwake(true)),
    dropNow,
  };

  resize();
  drawTools();
  open();
  requestAnimationFrame(loop);
  if ('serviceWorker' in navigator && location.hostname.endsWith('github.io')) navigator.serviceWorker.register('sw.js');
})();
