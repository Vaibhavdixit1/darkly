// Runs in the page's own world. Docs and Sheets paint photos onto canvases, which the
// page filter inverts along with the text. Pre-flipping photos as they are painted makes
// them come out in true colors; text and small icons are left alone.
(() => {
  const root = document.documentElement;
  const proto = CanvasRenderingContext2D.prototype;
  const { drawImage, clearRect, fillRect } = proto;
  const MIN_PHOTO_CSS_PX = 32;
  const MAX_TRACKED = 200;
  const painted = new Map();
  let restoreFilter = currentFilter();

  function currentFilter() {
    const classes = root.classList;
    if (classes.contains("darkly-off") || classes.contains("darkly-raw-media") || classes.contains("darkly-native-dark")) {
      return "none";
    }
    const restore = root.style.getPropertyValue("--darkly-restore") || "1.25";
    return `invert(1) contrast(${restore}) hue-rotate(180deg)`;
  }

  function isPhoto(source) {
    return source instanceof HTMLImageElement || (typeof ImageBitmap !== "undefined" && source instanceof ImageBitmap);
  }

  function destination(source, args) {
    if (args.length >= 8) return args.slice(4, 8);
    if (args.length >= 4) return args.slice(0, 4);
    return [args[0], args[1], source.naturalWidth || source.width, source.naturalHeight || source.height];
  }

  function deviceRect(ctx, x, y, w, h) {
    const t = ctx.getTransform();
    const xs = [x, x + w].flatMap((px) => [y, y + h].map((py) => t.a * px + t.c * py + t.e));
    const ys = [x, x + w].flatMap((px) => [y, y + h].map((py) => t.b * px + t.d * py + t.f));
    return { left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys) };
  }

  function overlaps(a, b) {
    return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  }

  function paint(ctx, source, args, baseFilter) {
    if (restoreFilter === "none") return drawImage.call(ctx, source, ...args);
    const previous = ctx.filter;
    ctx.filter = baseFilter === "none" ? restoreFilter : `${baseFilter} ${restoreFilter}`;
    try {
      return drawImage.call(ctx, source, ...args);
    } finally {
      ctx.filter = previous;
    }
  }

  function remember(ctx, op) {
    const ops = painted.get(ctx) || [];
    ops.push(op);
    if (ops.length > MAX_TRACKED) ops.shift();
    painted.set(ctx, ops);
  }

  function forget(ctx, x, y, w, h) {
    const ops = painted.get(ctx);
    if (!ops) return;
    const cleared = deviceRect(ctx, x, y, w, h);
    painted.set(ctx, ops.filter((op) => !overlaps(op.rect, cleared)));
  }

  // Photos already on screen are repainted when dark mode is switched, since Docs won't.
  function repaint() {
    for (const [ctx, ops] of painted) {
      if (!ctx.canvas.isConnected) {
        painted.delete(ctx);
        continue;
      }
      for (const op of ops) {
        ctx.save();
        ctx.setTransform(op.transform);
        ctx.globalAlpha = op.alpha;
        ctx.globalCompositeOperation = "source-over";
        paint(ctx, op.source, op.args, op.baseFilter);
        ctx.restore();
      }
    }
  }

  proto.drawImage = function (source, ...args) {
    if (!isPhoto(source)) return drawImage.call(this, source, ...args);
    const rect = deviceRect(this, ...destination(source, args));
    const smallest = Math.min(rect.right - rect.left, rect.bottom - rect.top) / (devicePixelRatio || 1);
    if (smallest < MIN_PHOTO_CSS_PX) return drawImage.call(this, source, ...args);

    remember(this, { source, args, rect, transform: this.getTransform(), alpha: this.globalAlpha, baseFilter: this.filter });
    return paint(this, source, args, this.filter);
  };

  proto.clearRect = function (x, y, w, h) {
    forget(this, x, y, w, h);
    return clearRect.call(this, x, y, w, h);
  };

  proto.fillRect = function (x, y, w, h) {
    forget(this, x, y, w, h);
    return fillRect.call(this, x, y, w, h);
  };

  for (const prop of ["width", "height"]) {
    const descriptor = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, prop);
    Object.defineProperty(HTMLCanvasElement.prototype, prop, {
      ...descriptor,
      set(value) {
        for (const ctx of painted.keys()) if (ctx.canvas === this) painted.delete(ctx);
        descriptor.set.call(this, value);
      }
    });
  }

  new MutationObserver(() => {
    const next = currentFilter();
    if (next === restoreFilter) return;
    restoreFilter = next;
    repaint();
  }).observe(root, { attributes: true, attributeFilter: ["class", "style"] });
})();
