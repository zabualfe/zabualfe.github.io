/* Renders the portfolio from data.js and runs the page:
   - the letter wave on the name card and the SAY HELLO card
   - the intro (only the name card shows until you scroll; the nav then slides in)
   - expandable rows, section fade-ins and the mobile menu.
   Deep links: #<row id> opens that row. */

(() => {
  const D = PORTFOLIO;
  const body = document.body;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /* ---------- Rendering ---------- */

  const toggleIcon = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h10"/><path class="v" d="M7 2v10"/></svg>';

  function rowHTML(item) {
    const hasDetails = Boolean(item.bullets?.length || item.courses?.length);
    const logo = item.glyph
      ? `<span class="row__logo row__logo--glyph" aria-hidden="true">${esc(item.glyph)}</span>`
      : `<span class="row__logo"><img src="${esc(item.logo)}" alt="" width="48" height="48" loading="lazy" /></span>`;

    let details = "";
    if (hasDetails) {
      let inner = "";
      if (item.bullets?.length) inner += `<ul class="bullets">${item.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`;
      if (item.courses?.length) {
        inner += `<p class="courses__label">Coursework</p><div class="courses">${item.courses.map((c) => `<span>${esc(c)}</span>`).join("")}</div>`;
      }
      if (item.link) inner += `<a class="row__link" href="${esc(item.link)}" target="_blank" rel="noopener">View on GitHub <span aria-hidden="true">↗</span></a>`;
      details = `<div class="row__details" id="${item.id}-details" inert><div><div class="row__body">${inner}</div></div></div>`;
    }

    const toggle = hasDetails
      ? `<button class="row__toggle" type="button" aria-expanded="false" aria-controls="${item.id}-details" aria-label="Details: ${esc(item.title)}">${toggleIcon}</button>`
      : "<span></span>";

    return `<article class="row${hasDetails ? " row--toggle" : ""}" id="${esc(item.id)}">
      <div class="row__top">
        <span class="row__dates">${esc(item.dates)}</span>
        ${logo}
        <div class="row__head"><h3 class="row__title">${esc(item.title)}</h3><p class="row__org">${esc(item.org)}</p></div>
        <p class="row__summary">${esc(item.summary)}</p>
        ${toggle}
      </div>
      ${details}
    </article>`;
  }

  const stackHTML = (groups) =>
    groups
      .map(
        (g) => `<div class="stack__group">
          <p class="stack__label">${esc(g.group)}</p>
          <ul class="chips">${g.items
            .map(([name, icon]) => `<li class="chip"><span class="chip__icon" style="--icon:url('project-assets/tech/${icon}.svg')" aria-hidden="true"></span>${esc(name)}</li>`)
            .join("")}</ul>
        </div>`
      )
      .join("");

  const talksHTML = (talks) =>
    talks
      .map(
        (t) => `<a class="talk" href="https://www.youtube.com/watch?v=${esc(t.youtube)}" target="_blank" rel="noopener">
          <span class="talk__thumb">
            <img src="https://i.ytimg.com/vi/${esc(t.youtube)}/hqdefault.jpg" alt="" loading="lazy" />
            <span class="talk__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg></span>
          </span>
          <span class="talk__event">${esc(t.event)}</span>
          <h3 class="talk__title">${esc(t.title)}</h3>
        </a>`
      )
      .join("");

  const lists = {
    experience: () => D.experience.map(rowHTML).join(""),
    education: () => D.education.map(rowHTML).join(""),
    projects: () => D.projects.map(rowHTML).join(""),
    tech: () => stackHTML(D.tech),
    talks: () => talksHTML(D.talks),
  };
  document.querySelectorAll("[data-list]").forEach((el) => (el.innerHTML = lists[el.dataset.list]()));

  /* ---------- Email ----------
     The address is never written whole in the page source, so simple scrapers
     miss it; it's assembled here and dropped into every [data-mail] link. */

  const address = ["moc.liamg", "eflaubaz"].map((p) => [...p].reverse().join("")).reverse().join("@");
  document.querySelectorAll("[data-mail]").forEach((a) => {
    a.href = `mailto:${address}`;
    if (a.hasAttribute("data-mail-text")) a.textContent = address;
  });

  /* ---------- Expandable rows ---------- */

  function setOpen(row, open) {
    const btn = row.querySelector(".row__toggle");
    const details = row.querySelector(".row__details");
    if (!btn || !details) return;
    row.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    details.inert = !open;
  }

  document.addEventListener("click", (e) => {
    const top = e.target.closest(".row--toggle .row__top");
    if (!top || e.target.closest("a")) return;
    const row = top.parentElement;
    setOpen(row, !row.classList.contains("is-open"));
  });

  /* ---------- Letter wave ----------
     Each letter is stretched to share its row's width. On play, a swell runs
     through the letters one at a time (top row left to right, bottom row right
     to left); neighbours give back half the extra width and the far edge of the
     row floats, so the block never re-justifies. Then every letter settles. */

  const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * u));
  const canvas = document.createElement("canvas").getContext("2d");

  function makeWave(el, cfg) {
    const words = el.dataset.rows.split(" ");
    el.innerHTML = words
      .map((w) => `<div class="wave__row" aria-hidden="true">${[...w].map((c) => `<span class="wave__l">${c}</span>`).join("")}</div>`)
      .join("");
    const rows = [...el.querySelectorAll(".wave__row")].map((node, i) => ({ node, word: words[i], spans: [...node.children] }));
    const nTop = rows[0].spans.length;
    const total = rows.reduce((a, r) => a + r.spans.length, 0);
    const PASS = (total - 1) * cfg.stagger + cfg.pulse;
    let L = null;

    const pulse = (u, w, boost) => {
      if (u <= 0 || u >= cfg.pulse) return w;
      const peak = w * (1 + boost);
      if (u < cfg.peak) return w + (peak - w) * ease(u / cfg.peak);
      return peak + (w - peak) * ease((u - cfg.peak) / (cfg.pulse - cfg.peak));
    };

    // Letter boxes for a row at time t (seconds into the pass; < 0 = at rest)
    function frame(row, rest, t, gap) {
      const n = rest.length;
      const order = (i) => (row.index === 0 ? i : nTop + (n - 1 - i));
      let w = rest.map((r, i) => pulse(t - order(i) * cfg.stagger, r, cfg.boost[row.index]));
      const s0 = rest.reduce((a, b) => a + b, 0);
      const sum = w.reduce((a, b) => a + b, 0);
      const d = sum - s0;
      w = w.map((v) => v - (0.5 * d * v) / sum);
      let x = 0;
      w.forEach((v, i) => (x -= (v - rest[i]) * (1 - (i + 0.5) / n)));
      return w.map((v) => {
        const box = { x, w: v };
        x += v + gap;
        return box;
      });
    }

    function layout() {
      const card = el.closest(".card");
      const cw = card.clientWidth;
      const narrow = cw < 640;
      let blockW = cfg.block(cw, narrow);
      let H = blockW * (narrow ? cfg.hNarrow : cfg.h);
      const maxH = cfg.maxHeight ? card.clientHeight * cfg.maxHeight : Infinity;
      if (H * 2.07 > maxH) {
        const k = maxH / (H * 2.07);
        H *= k;
        blockW *= k;
      }

      canvas.font = `900 100px Anybody`;
      const mH = canvas.measureText("H");
      const capR = mH.actualBoundingBoxAscent / 100;
      const ascR = mH.fontBoundingBoxAscent / 100;
      const fontSize = H / capR;
      canvas.font = `900 ${fontSize}px Anybody`;
      const gap = 0.04 * H;
      const lineGap = 0.067 * H;

      const metrics = rows.map((row, index) => {
        row.index = index;
        return row.spans.map((s) => {
          const m = canvas.measureText(s.textContent);
          return { left: m.actualBoundingBoxLeft, ink: m.actualBoundingBoxLeft + m.actualBoundingBoxRight };
        });
      });

      const restFor = (restW) =>
        metrics.map((ms) => {
          const nat = ms.map((m) => m.ink);
          const sn = nat.reduce((a, b) => a + b, 0);
          return nat.map((v) => (v * (restW - gap * (ms.length - 1))) / sn);
        });

      // Shrink the resting width until every swell stays inside the block
      let restW = blockW * 0.95;
      for (let k = 0; k < 30; k++) {
        const slack = (blockW - restW) / 2;
        const rests = restFor(restW);
        let ok = true;
        for (let t = 0; t <= PASS && ok; t += 1 / 30) {
          rows.forEach((row, i) => {
            const f = frame(row, rests[i], t, gap);
            const last = f[f.length - 1];
            if (f[0].x < -slack - 0.5 || last.x + last.w > restW + slack + 0.5) ok = false;
          });
        }
        if (ok) break;
        restW -= blockW * 0.02;
      }

      el.style.width = `${blockW}px`;
      rows.forEach((row, i) => {
        row.node.style.height = `${H}px`;
        row.node.style.marginTop = i ? `${lineGap}px` : "0";
        row.spans.forEach((s) => {
          s.style.fontSize = `${fontSize}px`;
          s.style.top = `${-(ascR * fontSize - H)}px`;
        });
      });
      L = { rests: restFor(restW), metrics, gap, offset: (blockW - restW) / 2 };
    }

    function render(t) {
      if (!L) return;
      rows.forEach((row, ri) => {
        const boxes = frame(row, L.rests[ri], t, L.gap);
        row.spans.forEach((s, i) => {
          const m = L.metrics[ri][i];
          const sx = boxes[i].w / m.ink;
          const tx = L.offset + boxes[i].x + m.left * sx;
          s.style.transform = `translateX(${tx.toFixed(2)}px) scaleX(${sx.toFixed(4)})`;
        });
      });
    }

    function play() {
      return new Promise((resolve) => {
        if (reduceMotion) {
          render(-1);
          return resolve();
        }
        const start = performance.now();
        const step = (now) => {
          const t = (now - start) / 1000;
          if (t >= PASS) {
            render(-1);
            return resolve();
          }
          render(t);
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }

    return {
      ready() {
        layout();
        render(-1);
        el.classList.add("is-ready");
      },
      relayout() {
        layout();
        render(-1);
      },
      play,
      // Play pass after pass, resting between them; pauses while the card is off screen
      loop(restMs, onFirstPass) {
        if (reduceMotion) return onFirstPass?.();
        let visible = false;
        let wake = null;
        new IntersectionObserver(([e]) => {
          visible = e.isIntersecting;
          if (visible && wake) wake();
        }, { threshold: 0.35 }).observe(el.closest(".card"));
        const whenVisible = () => (visible ? Promise.resolve() : new Promise((r) => (wake = r)));
        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
        (async () => {
          for (let pass = 0; ; pass++) {
            await whenVisible();
            await play();
            if (pass === 0) onFirstPass?.();
            await sleep(restMs);
          }
        })();
      },
    };
  }

  // Timings match the Figma motion the user signed off on
  const nameWave = makeWave(document.getElementById("nameWave"), {
    stagger: 0.075, pulse: 0.75, peak: 0.3, boost: [0.4, 0.65],
    block: (cw, narrow) => (narrow ? cw * 0.8 : Math.min(cw * 0.6, 980)),
    h: 0.2, hNarrow: 0.29, maxHeight: 0.6,
  });
  const helloWave = makeWave(document.getElementById("helloWave"), {
    stagger: 0.11, pulse: 1.0, peak: 0.38, boost: [0.45, 0.6],
    block: (cw, narrow) => (narrow ? cw - 40 : Math.min(cw * 0.46, 640)),
    h: 0.213, hNarrow: 0.2,
  });

  /* ---------- Intro, nav and reveals ---------- */

  const deepLink = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;

  function updateNav() {
    const show = window.scrollY > window.innerHeight * 0.35 || body.classList.contains("menu-open");
    body.classList.toggle("nav-in", show);
  }
  addEventListener("scroll", updateNav, { passive: true });
  updateNav();

  /* ---------- Current section in the nav ---------- */

  const marker = document.querySelector(".nav__marker");
  const navLinks = [...document.querySelectorAll(".nav__links a, .menu > a")];
  const spySections = [...new Set(navLinks.map((a) => a.hash))].map((h) => document.querySelector(h)).filter(Boolean);
  let currentId = null;

  function placeMarker() {
    const link = document.querySelector(`.nav__links a[href="#${currentId}"]`);
    marker.classList.toggle("is-on", Boolean(link));
    if (!link) return;
    const right = link.parentElement.clientWidth - link.offsetLeft - link.offsetWidth;
    marker.style.clipPath = `inset(0 ${right}px 0 ${link.offsetLeft}px)`;
  }

  function updateSpy() {
    const line = window.innerHeight * 0.4;
    let id = null;
    for (const sec of spySections) if (sec.getBoundingClientRect().top <= line) id = sec.id;
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) id = spySections.at(-1).id;
    if (id === currentId) return;
    currentId = id;
    navLinks.forEach((a) => (a.hash === `#${id}` ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current")));
    placeMarker();
  }
  addEventListener("scroll", updateSpy, { passive: true });
  addEventListener("resize", placeMarker);
  document.fonts.ready.then(() => {
    updateSpy();
    placeMarker();
  });

  const revealTargets = document.querySelectorAll(".section__head, .rows, .stack, .talks, .contact");
  revealTargets.forEach((n) => n.classList.add("reveal"));
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      }),
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );
  revealTargets.forEach((n) => io.observe(n));

  const fontsReady = Promise.race([
    Promise.all([document.fonts.load("900 100px Anybody"), document.fonts.ready]),
    new Promise((r) => setTimeout(r, 2500)),
  ]);

  fontsReady.then(() => {
    nameWave.ready();
    helloWave.ready();

    if (deepLink) {
      const row = deepLink.closest(".row");
      if (row) setOpen(row, true);
      deepLink.scrollIntoView();
      body.classList.add("cue-in");
    }
    setTimeout(() => nameWave.loop(1200, () => body.classList.add("cue-in")), deepLink ? 0 : 350);
    helloWave.loop(1400);
  });

  let resizeTimer;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      nameWave.relayout();
      helloWave.relayout();
      }, 150);
  });

  /* ---------- Mobile menu ---------- */

  const menuBtn = document.querySelector(".nav__menu");
  const menu = document.getElementById("menu");
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    body.classList.toggle("menu-open", open);
    updateNav();
  }
  menuBtn.addEventListener("click", () => setMenu(menu.hidden));
  menu.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
  addEventListener("keydown", (e) => e.key === "Escape" && !menu.hidden && setMenu(false));
})();
