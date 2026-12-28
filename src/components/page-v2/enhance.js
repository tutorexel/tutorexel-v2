/**
 * Behaviour for the redesigned pages: tabs, sample questions, picker, plan builder, lesson walkthrough,
 * phone carousels and folds, countdown, clocks, city filter and the lead form.
 * Works on the server-rendered HTML of PageV2 and undoes its page-level changes when the visitor leaves.
 * @param {HTMLElement} root
 * @param {{ submit: (values: Record<string, string>) => Promise<{ ok: boolean, error?: string, link?: string }>, onWhatsApp: () => void }} opts
 * @returns {() => void}
 */
export function enhance(root, opts) {
  const ac = new AbortController();
  const { signal } = ac;
  const undo = [];
  const html = document.documentElement;
  const body = document.body;
  const $ = (s, r = root) => Array.from(r.querySelectorAll(s));
  const one = (s, r = root) => r.querySelector(s);
  const on = (el, type, fn, o) => el && el.addEventListener(type, fn, { ...o, signal });
  const phone = window.matchMedia("(max-width:760px)");
  const motion = !window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    if (tag === "button") n.type = "button";
    return n;
  };
  const every = (ms, fn) => {
    fn();
    const t = setInterval(fn, ms);
    undo.push(() => clearInterval(t));
  };
  const observe = (fn, o) => {
    const io = new IntersectionObserver(fn, o);
    undo.push(() => io.disconnect());
    return io;
  };

  if (motion) html.classList.add("lx");
  undo.push(() => {
    html.classList.remove("lx");
    html.style.removeProperty("--hdr");
    body.classList.remove("nx-hdr-up");
  });

  /* ---------- header height, section tabs, header that slides away on phones ---------- */
  const header = document.querySelector("header.navbar");
  const hdr = () => (header ? header.getBoundingClientRect().height : 70);
  html.style.setProperty("--hdr", `${hdr()}px`);
  const tabs = $(".nx-tabs a");
  const targets = tabs.map((a) => document.getElementById(a.getAttribute("href").slice(1)));
  let current = -1;
  const spy = () => {
    if (phone.matches || !tabs.length) return;
    const line = hdr() + 80;
    let cur = 0;
    targets.forEach((t, i) => {
      if (t && t.getBoundingClientRect().top <= line) cur = i;
    });
    if (cur === current) return;
    current = cur;
    tabs.forEach((a, i) => a.classList.toggle("on", i === cur));
  };
  let lastY = window.scrollY;
  on(
    window,
    "scroll",
    () => {
      const y = window.scrollY;
      const d = y - lastY;
      if (!phone.matches || y < 140) body.classList.remove("nx-hdr-up");
      else if (d > 6) body.classList.add("nx-hdr-up");
      else if (d < -6) body.classList.remove("nx-hdr-up");
      if (Math.abs(d) > 6) lastY = y;
      requestAnimationFrame(spy);
    },
    { passive: true }
  );
  spy();

  /* ---------- year tabs and sample questions ---------- */
  $(".ytabs").forEach((list) => {
    const t = $(".ytab", list);
    t.forEach((b) =>
      on(b, "click", () =>
        t.forEach((o) => {
          o.setAttribute("aria-selected", String(o === b));
          const p = document.getElementById(o.getAttribute("aria-controls"));
          if (p) p.hidden = o !== b;
        })
      )
    );
  });
  $(".qcard").forEach((card) => {
    const opts2 = $(".qopt", card);
    opts2.forEach((b) =>
      on(b, "click", () => {
        opts2.forEach((o) => {
          o.disabled = true;
          if (o.dataset.ok === "1") Object.assign(o.style, { borderColor: "#1E8E5A", background: "#E4F5EC" });
        });
        if (b.dataset.ok !== "1") Object.assign(b.style, { borderColor: "#C93A3A", background: "#FCE6E4" });
        const why = one(".q-why", card);
        if (why) why.hidden = false;
      })
    );
  });
  $(".nx-qz-q").forEach((q) => {
    const o = $(".nx-qz-o", q);
    o.forEach((b) =>
      on(b, "click", () => {
        o.forEach((x) => {
          x.classList.remove("no");
          x.classList.toggle("ok", x.dataset.ok === "1");
        });
        const right = b.dataset.ok === "1";
        if (!right) b.classList.add("no");
        const fb = one(".nx-qz-fb", q);
        fb.hidden = false;
        fb.textContent = right ? "Correct. Nice work." : "Not quite. The right answer is highlighted.";
      })
    );
  });

  /* ---------- curriculum: subject and term tabs, tap-to-open terms on phones ---------- */
  const cur = one("#curriculum");
  const blocks = cur ? $(".nx-cterm", cur) : [];
  if (blocks.length) {
    const toggle = one(".detail-curriculum__toggle", cur);
    const subj = toggle ? [] : $("button", one(".detail-curriculum__tabs", cur));
    const terms = $("button", one(".nx-term-tabs", cur));
    const line = one(".detail-curriculum__tabs-line-active", cur);
    const key = (b) => `${b.dataset.s}-${b.dataset.t}`;
    const open = {};
    let S = Math.max(0, subj.findIndex((b) => b.classList.contains("detail-curriculum__tab--active")));
    let T = 0;
    const render = () => {
      blocks.forEach((b) => {
        const mine = +b.dataset.s === S;
        const h = one(".nx-cterm-h", b);
        const o = phone.matches ? !!open[key(b)] : true;
        b.style.display = mine && (phone.matches || +b.dataset.t === T) ? "block" : "none";
        b.classList.toggle("open", o);
        h.setAttribute("aria-expanded", String(o));
      });
      subj.forEach((b, i) => b.classList.toggle("detail-curriculum__tab--active", i === S));
      terms.forEach((b, i) => b.classList.toggle("detail-curriculum__tab--active", i === T));
      if (line && !phone.matches && terms[T]) {
        line.style.left = `${terms[T].offsetLeft}px`;
        line.style.width = `${terms[T].offsetWidth}px`;
      }
    };
    blocks.forEach((b) => {
      if (b.dataset.t === "0") open[key(b)] = true;
      on(one(".nx-cterm-h", b), "click", () => {
        open[key(b)] = !open[key(b)];
        render();
      });
    });
    subj.forEach((b, i) => on(b, "click", () => { S = i; render(); }));
    terms.forEach((b, i) => on(b, "click", () => { T = i; render(); }));
    if (toggle && cur.dataset.base) {
      const names = ["english", "maths", "science"];
      $("button", toggle).forEach((b, i) =>
        on(b, "click", () => {
          if (!b.classList.contains("detail-curriculum__toggle-btn--active")) window.location.href = cur.dataset.base + names[i];
        })
      );
    }
    on(phone, "change", render);
    render();
  }

  /* ---------- lead form: quick picker, then a real submission ---------- */
  const box = document.getElementById("nx-form");
  const form = box && one("form", box);
  if (form) {
    $(".nx-pick").forEach((a) =>
      on(a, "click", (e) => {
        e.preventDefault();
        ["year", "subject", "goal"].forEach((k) => {
          const f = form.elements.namedItem(k);
          if (a.dataset[k] && f) {
            f.value = a.dataset[k];
            f.classList.add("nx-filled");
          }
        });
        $(".nx-pick", a.parentNode).forEach((x) => x.classList.toggle("on", x === a));
        let note = one(".nx-prefill", form);
        if (!note) {
          note = el("p", "nx-prefill");
          form.prepend(note);
        }
        const picked = ["year", "subject", "goal"].map((k) => form.elements.namedItem(k)?.value).filter(Boolean);
        note.textContent = `Selected: ${picked.join(" · ")}. Just add your name and number.`;
        (window.matchMedia("(max-width:900px)").matches ? form : box).scrollIntoView({ behavior: motion ? "smooth" : "auto", block: "start" });
        setTimeout(() => one('input[name="parentName"]', form)?.focus({ preventScroll: true }), 650);
      })
    );
    on(form, "submit", async (e) => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(form).entries());
      const btn = one('button[type="submit"]', form);
      const msg = one(".nx-sent", form);
      const label = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Sending...";
      const { ok, error, link } = await opts.submit({ ...v, topic: v.subject || form.dataset.topic || "" });
      btn.textContent = ok ? "Request sent" : label;
      btn.disabled = ok;
      msg.hidden = false;
      msg.classList.toggle("nx-sent--err", !ok);
      if (!ok) {
        msg.textContent = `${error} You can also message us on WhatsApp.`;
        return;
      }
      form.reset();
      msg.textContent = "Thank you. We have your details and will reply within 24 hours. ";
      if (link) {
        const a = el("a", "", "Take the free assessment test now");
        Object.assign(a, { href: link, target: "_blank", rel: "noopener noreferrer" });
        msg.append(a);
      }
    });
  }
  $('a[href*="wa.me/"]').forEach((a) => on(a, "click", () => opts.onWhatsApp()));

  /* ---------- plan builder (AU prices: 1, 2 or 3 subjects) ---------- */
  $(".lx-plan").forEach((p) => {
    const price = [0, 92, 184, 248.4];
    const amt = one(".lx-amt", p);
    const btns = $(".lx-subs button", p);
    const pressed = (b) => b.getAttribute("aria-pressed") === "true";
    btns.forEach((b) =>
      on(b, "click", () => {
        if (pressed(b) && btns.filter(pressed).length === 1) return;
        b.setAttribute("aria-pressed", String(!pressed(b)));
        const n = btns.filter(pressed).length;
        amt.textContent = `A$${price[n] % 1 ? price[n].toFixed(2) : price[n]}`;
        one(".lx-les", p).textContent = `${n * 4} a month`;
        one(".lx-per", p).textContent = n === 3 ? "A$20.70" : "A$23";
        one(".lx-save", p).hidden = n !== 3;
      })
    );
  });

  /* ---------- one-hour lesson walkthrough ---------- */
  $(".lx-studio").forEach((s) => {
    const steps = $(".lx-st", s);
    const scenes = $(".lx-sc", s);
    const pause = one(".lx-pause", s);
    const cap = one(".lx-cap", s);
    let manual = !motion;
    const go = (n) => {
      steps.forEach((x, k) => x.setAttribute("aria-pressed", String(k === n)));
      scenes.forEach((x, k) => {
        x.classList.toggle("on", k === n);
        x.setAttribute("aria-hidden", String(k !== n));
      });
      cap.replaceChildren(el("b", "", one("em", steps[n]).textContent), ` ${one(".lx-tx>span", steps[n]).textContent}`);
    };
    const stop = (v) => {
      manual = v;
      s.classList.toggle("play", !v);
      pause.textContent = v ? "Play" : "Pause";
      pause.setAttribute("aria-pressed", String(v));
    };
    steps.forEach((x, k) => {
      on(x, "click", () => { go(k); stop(true); });
      on(one(".lx-pr", x), "animationend", () => { if (!manual) go((k + 1) % steps.length); });
    });
    on(pause, "click", () => stop(!manual));
    go(0);
    if (!motion) return;
    s.classList.add("hold");
    observe(
      ([e]) => {
        if (!manual) s.classList.add("play");
        s.classList.toggle("hold", !e.isIntersecting);
      },
      { threshold: 0.35 }
    ).observe(s);
  });

  /* ---------- countdown, city clocks and city filter ---------- */
  $(".lx-count").forEach((c) => {
    const [y, m, d] = c.dataset.date.split("-").map(Number);
    const now = new Date();
    const days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    if (days > 0) {
      one("b", c).textContent = String(days);
      c.hidden = false;
    }
  });
  const clocks = $("[data-tz]");
  if (clocks.length)
    every(30000, () =>
      clocks.forEach((c) => {
        c.textContent = new Intl.DateTimeFormat("en-AU", { hour: "numeric", minute: "2-digit", timeZone: c.dataset.tz }).format(new Date());
      })
    );
  const cities = $("#cities a.city");
  if (cities.length) {
    const q = one("#cq");
    const status = one("#cStatus");
    const empty = one("#cEmpty");
    let area = "all";
    const apply = () => {
      const t = (q?.value || "").trim().toLowerCase();
      let n = 0;
      cities.forEach((c) => {
        c.hidden = !((area === "all" || c.dataset.area === area) && (!t || c.dataset.name.includes(t)));
        if (!c.hidden) n++;
      });
      if (status) status.textContent = `${n} ${n === 1 ? "city" : "cities"}`;
      if (empty) empty.hidden = n > 0;
    };
    $(".atab").forEach((b) =>
      on(b, "click", () => {
        $(".atab").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        area = b.dataset.a;
        apply();
      })
    );
    on(q, "input", apply);
  }

  /* ---------- text block above the footer ---------- */
  const seo = one(".nx-seo");
  const more = seo && one(".nx-seo-btn", seo);
  on(more, "click", () => {
    const o = seo.dataset.open !== "true";
    seo.dataset.open = String(o);
    more.setAttribute("aria-expanded", String(o));
    more.firstElementChild.textContent = o ? "Read less" : "Read more";
    if (!o && seo.getBoundingClientRect().top < 0) seo.scrollIntoView({ block: "start", behavior: "instant" });
  });

  /* ---------- phones: swipe rows with dots, folds for long blocks ---------- */
  $(".doms,.nx-usps,.nx-years,.nx-posts,.nx-cities,.rels,.exams,.subjs,.nx-steps,.tiles4").forEach((g) => {
    const n = g.children.length;
    if (n < 3) return;
    g.classList.add("lx-swipe");
    const dots = el("div", "lx-dots");
    dots.setAttribute("aria-hidden", "true");
    for (let i = 0; i < n; i++) dots.append(el("i", i ? "" : "on"));
    g.after(dots);
    on(
      g,
      "scroll",
      () => {
        const m = g.scrollWidth - g.clientWidth;
        const k = m > 0 ? Math.round((g.scrollLeft / m) * (n - 1)) : 0;
        Array.from(dots.children).forEach((x, i) => { x.className = i === k ? "on" : ""; });
      },
      { passive: true }
    );
  });
  const reveal = (after, label, fn) => {
    const b = el("button", "lx-more", label);
    on(b, "click", () => { fn(); b.remove(); });
    after.after(b);
  };
  if (phone.matches) {
    const table = one(".nx-table-wrap");
    if (table && table.offsetHeight > 580) {
      table.classList.add("lx-fold");
      table.style.setProperty("--fh", "420px");
      reveal(table, "See the full comparison", () => table.classList.remove("lx-fold"));
    }
    $(".faqs,.nx-fq-list").forEach((l) => {
      const q = $("details", l);
      if (q.length < 8) return;
      q.slice(6).forEach((x) => { x.hidden = true; });
      reveal(l, `Show ${q.length - 6} more questions`, () => q.forEach((x) => { x.hidden = false; }));
    });
    /* only one toggle open at a time: the open term wins over the open question */
    if (blocks.length) $("details[open]").forEach((x) => { x.open = false; });
  }
  const guide = one(".nx-guide article");
  if (guide) {
    const b = el("button", "nx-gmore", "Read the full guide");
    on(b, "click", () => { guide.classList.add("open"); b.remove(); });
    guide.parentNode.append(b);
  }

  /* ---------- soft fade for blocks that are still below the screen ---------- */
  if (motion) {
    const vh = window.innerHeight;
    const low = (e) => e.getBoundingClientRect().top > vh * 0.95;
    const io = observe(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          const t = e.target;
          io.unobserve(t);
          if (t.dataset.fill !== undefined) {
            setTimeout(() => t.style.setProperty("--v", t.dataset.fill), 250);
            return;
          }
          t.classList.add("in");
          setTimeout(() => {
            t.removeAttribute("data-rv");
            t.classList.remove("in");
            t.style.removeProperty("--rd");
          }, 1500);
        }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    $(
      ".dom,.nx-usp,.nx-year,.nx-post,.nx-cityl,.rel,.exam,.subj,.nx-step,.tile4,.city,.nx-ylink,.detail-explore__card,.nx-qa-box,.nx-report,.nx-plan,.nx-cstrip-in,.nx-form,.nx-wk,.ypanel,.faq,.nx-fq,.lx-stage,.nx-qz-q,.nx-proof-stats li,.detail-outcomes__item,.levels>*,.nx-table-wrap"
    ).forEach((e) => {
      if (!low(e) || (e.closest(".lx-swipe") && phone.matches)) return;
      const k = Array.from(e.parentNode.children).indexOf(e) % 4;
      e.setAttribute("data-rv", "");
      if (k > 0) e.style.setProperty("--rd", `${k * 0.08}s`);
      io.observe(e);
    });
    $(".nx-rp-bars i").forEach((e) => {
      if (!low(e)) return;
      e.dataset.fill = e.style.getPropertyValue("--v");
      e.style.setProperty("--v", "0%");
      io.observe(e);
    });
  }

  return () => {
    ac.abort();
    undo.forEach((f) => f());
  };
}
