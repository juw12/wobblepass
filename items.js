/* The objects. Units are centimetres, y points down, as on the canvas.
   polys = collision shapes (convex), draw = the picture. */
(function () {
  'use strict';

  const INK = '#1d2b2a';

  function oval(cx, cy, rx, ry, count = 12) {
    const points = [];
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + Math.PI / count;
      points.push([cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)]);
    }
    return points;
  }

  function box(x, y, width, height) {
    return [[x, y], [x + width, y], [x + width, y + height], [x, y + height]];
  }

  function paint(ctx, fill, line = 0.5) {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (line) {
      ctx.lineWidth = line;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  }

  function shape(ctx, points, fill, line) {
    ctx.beginPath();
    points.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    paint(ctx, fill, line);
  }

  function ellipse(ctx, x, y, rx, ry, fill, line, turn = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
    paint(ctx, fill, line);
  }

  function rounded(ctx, x, y, width, height, radius, fill, line) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    paint(ctx, fill, line);
  }

  function stroke(ctx, d, width = 0.5, color = INK) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke(new Path2D(d));
  }

  function pathFill(ctx, d, fill, line = 0.5) {
    const path = new Path2D(d);
    ctx.fillStyle = fill;
    ctx.fill(path);
    if (line) {
      ctx.lineWidth = line;
      ctx.strokeStyle = INK;
      ctx.stroke(path);
    }
  }

  const ITEMS = [
    {
      en: 'teapot', id: 'teko', density: 1,
      polys: [
        [[-5, -5], [5, -5], [8, -1], [7.5, 3], [5, 5.5], [-5, 5.5], [-7.5, 3], [-8, -1]],
        [[-1.6, -7.6], [1.6, -7.6], [4, -5], [-4, -5]],
        [[7, 1.5], [12, -4.6], [13, -4], [7.6, 3]],
        box(-11.4, -3, 4, 5),
      ],
      draw(ctx) {
        stroke(ctx, 'M-7 -3 C-13 -5 -13 4 -6.6 2.8', 1.9);
        stroke(ctx, 'M-7 -3 C-13 -5 -13 4 -6.6 2.8', 0.9, '#d8432b');
        pathFill(ctx, 'M6.5 2.8 C10 2 10 -4 12 -4.9 L13.2 -4 C12 -1 11 4 6 4.6 Z', '#d8432b');
        pathFill(ctx, 'M-5 5.5 C-10 3 -9 -5 -4 -5 L4 -5 C9 -5 10 3 5 5.5 Z', '#e6573a');
        pathFill(ctx, 'M-4.4 -5 C-3 -6.8 3 -6.8 4.4 -5 Z', '#d8432b');
        ellipse(ctx, 0, -7, 1.1, 0.9, '#f8e6b8');
        [-4, 0, 4].forEach((x) => ellipse(ctx, x, 0.6, 1.1, 1.1, '#f8e6b8', 0));
      },
    },
    {
      en: 'book', id: 'buku', density: 1.1,
      polys: [box(-10, -2.2, 20, 4.4)],
      draw(ctx) {
        rounded(ctx, -10, -2.2, 20, 4.4, 0.7, '#2f6f8f');
        rounded(ctx, -8.6, -1.3, 18.4, 2.6, 0.2, '#fff3d4', 0.35);
        stroke(ctx, 'M-8 -.4H9.4M-8 .5H9.4', 0.18, '#b7a67f');
      },
    },
    {
      en: 'mug', id: 'cangkir', density: 1,
      polys: [box(-4.5, -5, 9, 10), box(4.5, -2.8, 3.2, 5.2)],
      draw(ctx) {
        stroke(ctx, 'M4 -2.4 C8.6 -3 8.6 3 4 2.2', 1.7);
        stroke(ctx, 'M4 -2.4 C8.6 -3 8.6 3 4 2.2', 0.75, '#fff3d4');
        rounded(ctx, -4.5, -5, 9, 10, [0.4, 0.4, 1.8, 1.8], '#fff3d4');
        ctx.fillStyle = '#2d8a78';
        ctx.fillRect(-4.2, -0.8, 8.4, 2.4);
      },
    },
    {
      en: 'fish', tricky: true, id: 'ikan', density: 1,
      polys: [
        [[-11, 0], [-7, -3.4], [-1, -4.4], [4, -3], [7, -0.6], [7, 0.6], [4, 3], [-1, 4.4], [-7, 3.4]],
        [[6, 0], [11.5, -4.2], [11.5, 4.2]],
      ],
      draw(ctx) {
        pathFill(ctx, 'M5.5 0 L11.8 -4.4 C10.6 -1.5 10.6 1.5 11.8 4.4 Z', '#2f8fa3');
        pathFill(ctx, 'M-11.2 0 C-7 -6 3 -6 7.6 0 C3 6 -7 6 -11.2 0 Z', '#4db0bd');
        stroke(ctx, 'M-5.4 -3.6 C-3.8 -1 -3.8 1 -5.4 3.6', 0.4);
        stroke(ctx, 'M-1.6 -1.6q1.4 1.6 0 3.2M1.4 -1.6q1.4 1.6 0 3.2', 0.35);
        ellipse(ctx, -7.4, -0.9, 0.95, 0.95, '#fff', 0.3);
        ellipse(ctx, -7.4, -0.9, 0.4, 0.4, INK, 0);
      },
    },
    {
      en: 'cactus', tricky: true, id: 'kaktus', density: 0.9,
      polys: [
        [[-5, 1.5], [5, 1.5], [3.8, 8], [-3.8, 8]],
        [[-2.6, 1.5], [-2.6, -6.5], [-1.2, -8.4], [1.2, -8.4], [2.6, -6.5], [2.6, 1.5]],
        box(2.6, -5.2, 3.6, 5),
      ],
      draw(ctx) {
        stroke(ctx, 'M1 -1.6 H4.8 V-4', 3);
        stroke(ctx, 'M1 -1.6 H4.8 V-4', 2.1, '#3f9a63');
        ellipse(ctx, 4.8, -4.7, 0.9, 0.7, '#f3a08c', 0.35);
        rounded(ctx, -2.6, -8.4, 5.2, 11, 2.6, '#3f9a63');
        stroke(ctx, 'M-.9 -6v1M.9 -4v1M-.9 -2v1M.9 0v1', 0.35, '#f8e6b8');
        shape(ctx, [[-4.4, 3], [4.4, 3], [3.6, 8], [-3.6, 8]], '#c96a3b');
        rounded(ctx, -5, 1.4, 10, 2, 0.4, '#dc7d49');
      },
    },
    {
      en: 'loaf of bread', id: 'roti', density: 0.7,
      polys: [[[-9, 4.5], [-9.4, -1.4], [-7.4, -4.2], [-3, -5], [3, -5], [7.4, -4.2], [9.4, -1.4], [9, 4.5]]],
      draw(ctx) {
        pathFill(ctx, 'M-8.8 4.5 L-8.8 0 C-11.5 -3 -7 -6 0 -5 C7 -6 11.5 -3 8.8 0 L8.8 4.5 Z', '#d99044');
        stroke(ctx, 'M-5 -3.8l1.6 3M-.8 -3.8l1.6 3M3.4 -3.8l1.6 3', 0.8, '#fbe3b0');
      },
    },
    {
      en: 'watermelon', id: 'semangka', density: 1,
      polys: [[[-10, -4], [10, -4], [9, 0], [6.4, 3.6], [2.4, 5.6], [-2.4, 5.6], [-6.4, 3.6], [-9, 0]]],
      draw(ctx) {
        pathFill(ctx, 'M-10 -4 H10 C9.6 9 -9.6 9 -10 -4 Z', '#2f8155');
        pathFill(ctx, 'M-8.7 -4 H8.7 C8.2 7 -8.2 7 -8.7 -4 Z', '#f8e6b8', 0);
        pathFill(ctx, 'M-7.9 -4 H7.9 C7.4 5.8 -7.4 5.8 -7.9 -4 Z', '#e8553f', 0);
        stroke(ctx, 'M-10 -4 H10', 0.5);
        [[-4, -1.6], [0, -1.8], [4, -1.6], [-2, 1], [2, 1]].forEach(([x, y]) =>
          ellipse(ctx, x, y, 0.35, 0.65, INK, 0));
      },
    },
    {
      en: 'cheese', tricky: true, id: 'keju', density: 1,
      polys: [[[-8, 4], [8, 4], [8, -4.6], [6, -4.6]]],
      draw(ctx) {
        shape(ctx, [[-8, 4], [8, 4], [8, -4.6], [6, -4.6]], '#ffd45e');
        ellipse(ctx, 4.6, -0.6, 1.4, 1.4, '#e9ad2f', 0.35);
        ellipse(ctx, 0.4, 1.9, 1, 1, '#e9ad2f', 0.35);
        ellipse(ctx, 6.1, 2.5, 0.7, 0.7, '#e9ad2f', 0.35);
      },
    },
    {
      en: 'chair', tricky: true, id: 'kursi', density: 0.8,
      polys: [
        box(-6, 0, 12, 1.8), box(-6, -10, 1.8, 10),
        box(-6, 1.8, 1.8, 7.2), box(4.2, 1.8, 1.8, 7.2),
      ],
      draw(ctx) {
        rounded(ctx, -6, 1, 1.8, 8, 0.3, '#a65f35');
        rounded(ctx, 4.2, 1, 1.8, 8, 0.3, '#a65f35');
        rounded(ctx, -6, -10, 1.8, 11, 0.5, '#a65f35');
        rounded(ctx, -6, 0, 12, 1.8, 0.4, '#c47a48');
      },
    },
    {
      en: 'brick', id: 'bata', density: 1.7,
      polys: [box(-9, -3.4, 18, 6.8)],
      draw(ctx) {
        rounded(ctx, -9, -3.4, 18, 6.8, 0.5, '#b84a34');
        [-5, 0, 5].forEach((x) => ellipse(ctx, x, 0, 1.4, 1.4, '#7d2c20', 0.4));
      },
    },
    {
      en: 'egg', tricky: true, id: 'telur', density: 1,
      polys: [oval(0, 0, 3.5, 4.4)],
      draw(ctx) {
        pathFill(ctx, 'M0 -4.5 C2.6 -4.5 3.7 -1 3.6 1 C3.4 5.6 -3.4 5.6 -3.6 1 C-3.7 -1 -2.6 -4.5 0 -4.5 Z', '#f6cfa4');
        stroke(ctx, 'M-1.9 -1.4 q.4 -1.4 1.2 -1.8', 0.5, '#fff5e2');
      },
    },
    {
      en: 'milk carton', id: 'susu kotak', density: 1,
      polys: [box(-4, -4, 8, 12), [[-4, -4], [4, -4], [1.4, -7.4], [-1.4, -7.4]], box(-1.4, -8.8, 2.8, 1.6)],
      draw(ctx) {
        shape(ctx, [[-4, -4], [4, -4], [1.4, -7.4], [-1.4, -7.4]], '#cfe4e4');
        rounded(ctx, -1.4, -8.8, 2.8, 1.6, 0.2, '#fff');
        rounded(ctx, -4, -4, 8, 12, 0.3, '#fff');
        pathFill(ctx, 'M-3.75 2 C-1.5 .2 1.5 3.6 3.75 1.6 V7.75 H-3.75 Z', '#2f8fa3', 0);
      },
    },
    {
      en: 'sleeping cat', id: 'kucing tidur', density: 1,
      polys: [
        [[-9, 4.6], [-10, 1], [-8.4, -2.6], [-3, -3], [3, -4.6], [7.6, -3], [9.6, 1], [9, 4.6]],
        [[-9, -1.8], [-8.6, -5.2], [-6.4, -2.9]], [[-5.2, -2.9], [-3.2, -5.2], [-2.6, -2]],
      ],
      draw(ctx) {
        pathFill(ctx, 'M-4 4.6 C-6 -7 9.8 -7.6 9.8 2 C9.8 4 9 4.6 8 4.6 Z', '#e8943f');
        stroke(ctx, 'M3 -4.3v2.4M5.8 -3.6l-.4 2.2M.2 -3.8l.4 2', 0.7, '#b8611f');
        pathFill(ctx, 'M-9.4 -1 L-8.7 -5.4 L-6.3 -3.2 H-5 L-3 -5.4 L-2.3 -1 C-1.4 6 -10.4 6 -9.4 -1 Z', '#f2a552');
        stroke(ctx, 'M-8 .3 q.8 .8 1.6 0M-5.2 .3 q.8 .8 1.6 0', 0.4);
        ellipse(ctx, -5.8, 1.6, 0.45, 0.3, '#c5452e', 0);
        stroke(ctx, 'M9 3.6 C6 5 2 4.4 0 3.4', 1.8);
        stroke(ctx, 'M9 3.6 C6 5 2 4.4 0 3.4', 0.9, '#f2a552');
      },
    },
    {
      en: 'bowl', id: 'mangkuk', density: 1,
      polys: [
        [[-4, 4], [4, 4], [5.6, 2], [-5.6, 2]],
        [[-8.5, -4], [-7, -4], [-3.6, 2], [-5.6, 2]],
        [[7, -4], [8.5, -4], [5.6, 2], [3.6, 2]],
      ],
      draw(ctx) {
        pathFill(ctx, 'M-8.5 -4 H8.5 C8.2 1 6 3 4 3.2 V4 H-4 V3.2 C-6 3 -8.2 1 -8.5 -4 Z', '#fff');
        stroke(ctx, 'M-6.6 -1.4 l1.6 1.3 1.6 -1.3 1.7 1.3 1.7 -1.3 1.7 1.3 1.6 -1.3 1.6 1.3 1.6 -1.3', 0.6, '#d8432b');
      },
    },
    {
      en: 'rubber duck', tricky: true, id: 'bebek karet', density: 0.8,
      polys: [
        [[-6, 5], [-7.4, 1.4], [-3, 0], [5, 0], [8, -1.6], [6.6, 3.6], [5, 5]],
        oval(-3, -3, 3.6, 3.4, 10),
        [[-8.4, -2.4], [-6, -3.4], [-6, -1.4]],
      ],
      draw(ctx) {
        pathFill(ctx, 'M-8.6 -2.3 L-6 -3.6 V-1.3 Z', '#e8743a');
        pathFill(ctx, 'M-6 5 C-9 3 -7.6 .6 -5 -.4 C-8 -3 -6 -6.6 -3 -6.5 C.6 -6.4 1.6 -2.6 -.4 0 C3 .8 6 .4 8.2 -1.8 C8.6 2 7 5 5 5 Z', '#ffd034');
        ellipse(ctx, -4.2, -3.6, 0.5, 0.6, INK, 0);
        stroke(ctx, 'M0 2 C2 3.8 4 3.2 5 1.6', 0.45);
      },
    },
    {
      en: 'cracker tin', id: 'kaleng kerupuk', density: 0.8,
      polys: [box(-6, -5.6, 12, 13), box(-4.6, -7.6, 9.2, 2)],
      draw(ctx) {
        rounded(ctx, -4.6, -7.6, 9.2, 2.6, 0.5, '#d8432b');
        rounded(ctx, -6, -5.6, 12, 13, 0.6, '#3d8fb0');
        rounded(ctx, -4.4, -3.6, 8.8, 9, 0.4, '#dff0ea', 0.4);
        ellipse(ctx, -1.6, 3.2, 2, 1.5, '#fff3d4', 0.35);
        ellipse(ctx, 1.9, 3, 2, 1.6, '#fbd9a0', 0.35);
        ellipse(ctx, 0.2, 0.8, 2, 1.5, '#fff3d4', 0.35);
      },
    },
    {
      en: 'pizza box', id: 'kotak pizza', density: 0.7,
      polys: [box(-10, -1.8, 20, 3.6)],
      draw(ctx) {
        rounded(ctx, -10, -1.8, 20, 3.6, 0.3, '#f8e6b8');
        stroke(ctx, 'M-10 -.3H10', 0.35);
        rounded(ctx, -2, -0.9, 4, 1.7, 0.4, '#d8432b', 0.3);
      },
    },
    {
      en: 'pineapple', id: 'nanas', density: 1, tricky: true,
      polys: [oval(0, 3, 4.6, 5.6, 10), [[-3, -9], [3, -9], [1.8, -2], [-1.8, -2]]],
      draw(ctx) {
        pathFill(ctx, 'M-1.8 -1.6 C-3 -4 -5 -6 -3.6 -8.8 L-1.4 -6 L0 -9.6 L1.4 -6 L3.6 -8.8 C5 -6 3 -4 1.8 -1.6 Z', '#3f9a63');
        ellipse(ctx, 0, 3, 4.6, 5.6, '#f2b430');
        stroke(ctx, 'M-3.6 0L2 7.8M-1 -2L4.2 5M3.6 0L-2 7.8M1 -2L-4.2 5', 0.35, '#a9671c');
      },
    },
    {
      en: 'traffic cone', id: 'kerucut lalu lintas', density: 0.9, tricky: true,
      polys: [box(-6.5, 5, 13, 2), [[-4.4, 5], [4.4, 5], [1.1, -8], [-1.1, -8]]],
      draw(ctx) {
        shape(ctx, [[-4.4, 5.4], [4.4, 5.4], [1.1, -8], [-1.1, -8]], '#ec6a2c');
        shape(ctx, [[-3.1, 0.2], [3.1, 0.2], [2.2, -3.4], [-2.2, -3.4]], '#fff', 0.35);
        rounded(ctx, -6.5, 5, 13, 2, 0.5, '#c9501b');
      },
    },
    {
      en: 'skateboard', id: 'skateboard', density: 0.9, tricky: true,
      polys: [box(-9, -2, 18, 1.4), [[-11.6, -3.6], [-11, -4.2], [-8.6, -2], [-9, -0.6]], [[11.6, -3.6], [11, -4.2], [8.6, -2], [9, -0.6]], oval(-5.6, 1, 1.6, 1.6, 10), oval(5.6, 1, 1.6, 1.6, 10)],
      draw(ctx) {
        stroke(ctx, 'M-11 -3.6 L-8.4 -1.3 H8.4 L11 -3.6', 1.9);
        stroke(ctx, 'M-11 -3.6 L-8.4 -1.3 H8.4 L11 -3.6', 1, '#d8432b');
        [-5.6, 5.6].forEach((x) => {
          ellipse(ctx, x, 1, 1.6, 1.6, '#fff3d4');
          ellipse(ctx, x, 1, 0.45, 0.45, INK, 0);
        });
      },
    },
    {
      en: 'radio', id: 'radio', density: 1,
      polys: [box(-8.5, -4.6, 17, 10)],
      draw(ctx) {
        rounded(ctx, -8.5, -4.6, 17, 10, 1.3, '#2d8a78');
        ellipse(ctx, -3.7, 0.7, 3.2, 3.2, '#fff3d4');
        ellipse(ctx, -3.7, 0.7, 1.2, 1.2, INK, 0);
        rounded(ctx, 1.2, -2.6, 5.6, 2.4, 0.3, '#fff3d4', 0.35);
        stroke(ctx, 'M3.200 -2.500v2.200', 0.4, '#d8432b');
        ellipse(ctx, 2.6, 2.7, 0.9, 0.9, '#ffd45e', 0.35);
        ellipse(ctx, 5.6, 2.7, 0.9, 0.9, '#ffd45e', 0.35);
      },
    },
    {
      en: 'suitcase', id: 'koper', density: 0.9,
      polys: [box(-9, -5, 18, 12), box(-2.8, -6.8, 5.6, 1.8)],
      draw(ctx) {
        stroke(ctx, 'M-2.2 -4.800V-6.200H2.200V-4.800', 1.3);
        rounded(ctx, -9, -5, 18, 12, 1.2, '#b9713c');
        ctx.fillStyle = '#7d4522';
        ctx.fillRect(-6.6, -4.75, 1.7, 11.5);
        ctx.fillRect(4.9, -4.75, 1.7, 11.5);
        rounded(ctx, -1.6, -1, 3.2, 2, 0.3, '#ffd45e', 0.35);
      },
    },
    {
      en: 'banana', id: 'pisang', density: 1, tricky: true,
      polys: [[[-9.6, -3], [-8, -3.6], [-3.6, 0], [-4.4, 3.2], [-7.6, 0.8]], [[-4.4, 3.2], [-3.6, 0], [3.6, 0], [4.4, 3.2], [0, 4.2]], [[9.6, -3], [8, -3.6], [3.6, 0], [4.4, 3.2], [7.6, 0.8]]],
      draw(ctx) {
        pathFill(ctx, 'M-9.8 -3 L-8 -3.8 C-4.6 1.4 4.6 1.4 8 -3.8 L9.8 -3 C7 6.6 -7 6.6 -9.8 -3 Z', '#ffd034');
        stroke(ctx, 'M-7.6 -.4 C-4 3.400 4 3.400 7.600 -.4', 0.35, '#b98a14');
        ellipse(ctx, -8.9, -3.4, 0.9, 0.5, INK, 0, -0.4);
      },
    },
    {
      en: 'burger', id: 'burger', density: 1,
      polys: [[[-7, 0], [-6, -3.4], [-3, -5.2], [3, -5.2], [6, -3.4], [7, 0], [7, 4.2], [6, 5], [-6, 5], [-7, 4.2]]],
      draw(ctx) {
        rounded(ctx, -6.6, 1.8, 13.2, 3.2, [0.4, 0.4, 1.4, 1.4], '#dc9440');
        rounded(ctx, -7, 0.1, 14, 2.3, 1, '#6e3520');
        stroke(ctx, 'M-6.800 0 q1.700 1.700 3.400 0 t3.400 0 t3.400 0 t3.400 0', 1, '#5aa845');
        pathFill(ctx, 'M-7 -.4 C-7 -7 7 -7 7 -.4 Z', '#e5a04b');
        [[-3, -3], [0, -4], [3, -3], [1.4, -2]].forEach(([x, y]) => ellipse(ctx, x, y, 0.5, 0.3, '#fff3d4', 0));
      },
    },
    {
      en: 'present', id: 'kado', density: 0.9,
      polys: [box(-5.6, -4, 11.2, 10), [[-2.6, -6.4], [2.6, -6.4], [1.4, -4], [-1.4, -4]]],
      draw(ctx) {
        ellipse(ctx, -1.7, -5.2, 1.7, 1, '#d8432b', 0.45, 0.5);
        ellipse(ctx, 1.7, -5.2, 1.7, 1, '#d8432b', 0.45, -0.5);
        rounded(ctx, -5.6, -4, 11.2, 10, 0.4, '#cfe4e4');
        ctx.fillStyle = '#d8432b';
        ctx.fillRect(-1, -3.75, 2, 9.5);
        ctx.fillRect(-5.35, 0, 10.7, 2);
      },
    },
    {
      en: 'flip-flop', id: 'sandal jepit', density: 0.8,
      polys: [box(-9.5, 0.4, 19, 2.2), [[-5, 0.4], [-2, -2.6], [1, -2.6], [5, 0.4]]],
      draw(ctx) {
        stroke(ctx, 'M-5 .6 C-2 -3.600 1 -3.600 5 .6', 1.6);
        stroke(ctx, 'M-5 .6 C-2 -3.600 1 -3.600 5 .6', 0.8, '#d8432b');
        rounded(ctx, -9.5, 0.4, 19, 2.2, 1, '#2f8fa3');
        stroke(ctx, 'M-8.600 1.200H8.600', 0.45, '#fff3d4');
      },
    },
    {
      en: 'doughnut', id: 'donat', density: 1, tricky: true,
      polys: [oval(0, 0, 5.4, 5.4)],
      draw(ctx) {
        ellipse(ctx, 0, 0, 5.4, 5.4, '#dc9440');
        ellipse(ctx, 0, 0, 4.4, 4.4, '#f08a7a', 0);
        ellipse(ctx, 0, 0, 1.7, 1.7, '#f5b83d');
        [[-3, -1], [-1, -3], [2, -2.400], [3, 0.800], [0.600, 3], [-2.400, 2]].forEach(([x, y], index) =>
          ellipse(ctx, x, y, 0.65, 0.25, index % 2 ? '#fff' : '#1f6b5c', 0, index));
      },
    },
    {
      en: 'camera', id: 'kamera', density: 1.1,
      polys: [box(-7, -3.4, 14, 8.6), box(-3, -5.2, 6, 1.8)],
      draw(ctx) {
        rounded(ctx, -3, -5.2, 6, 2.6, 0.5, '#4a5a59');
        rounded(ctx, -7, -3.4, 14, 8.6, 0.9, '#4a5a59');
        ctx.fillStyle = '#c47a48';
        ctx.fillRect(-6.75, -0.6, 13.5, 4);
        ellipse(ctx, 0, 0.9, 3.2, 3.2, '#fff3d4');
        ellipse(ctx, 0, 0.9, 1.9, 1.9, '#2f6f8f', 0.4);
        ellipse(ctx, 5, -2, 0.6, 0.6, '#d8432b', 0.3);
      },
    },
  ];

  window.WobblepassItems = ITEMS;
})();
