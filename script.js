/* ===== FITACK Studio — interactions ===== */

(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  /* ---------- Year ---------- */
  const yr = $("#yr");
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Sticky nav state ---------- */
  const nav = $("#nav");
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = $("#burger");
  const menu = $("#mobileMenu");
  if (burger && menu) {
    const close = () => {
      menu.classList.remove("is-open");
      menu.hidden = true;
      burger.setAttribute("aria-expanded", "false");
    };
    const open = () => {
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.add("is-open"));
      burger.setAttribute("aria-expanded", "true");
    };
    burger.addEventListener("click", () => {
      burger.getAttribute("aria-expanded") === "true" ? close() : open();
    });
    $$("a", menu).forEach((a) => a.addEventListener("click", close));
  }

  /* ---------- Smooth anchor scroll with offset ---------- */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      const offset = 80;
      const top = t.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });

      // Plan pre-fill: when "Join Now" buttons jump to the form, preselect goal
      const prefill = a.dataset.prefill;
      if (prefill) {
        setTimeout(() => {
          const goalSel = document.querySelector('select[name="goal"]');
          if (goalSel) {
            // map plan name to closest fitness goal option
            const planMessage = document.querySelector('textarea[name="message"]');
            if (planMessage && !planMessage.value) {
              planMessage.value = `I'd like to enquire about the ${prefill} plan.`;
            }
          }
        }, 400);
      }
    });
  });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = Math.min(i * 30, 240) + "ms";
    io.observe(el);
  });

  /* ---------- Counters ---------- */
  const counters = $$("[data-count]");
  const cio = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || "";
        const dur = 1400;
        const start = performance.now();
        const step = (now) => {
          const t = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          const v = Math.floor(target * eased);
          el.textContent = v + (t === 1 ? suffix : "");
          if (t < 1) requestAnimationFrame(step);
          else el.textContent = target + suffix;
        };
        requestAnimationFrame(step);
        cio.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((c) => cio.observe(c));

  /* ---------- Card hover spotlight ---------- */
  $$(".card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* ---------- FAQ: close siblings when one opens ---------- */
  $$(".faq__item").forEach((item) => {
    item.addEventListener("toggle", () => {
      if (item.open) {
        $$(".faq__item").forEach((other) => {
          if (other !== item) other.open = false;
        });
      }
    });
  });

  /* ---------- Enquiry Form ---------- */
  const form = $("#enqForm");
  if (form) {
    const success = $("#formSuccess");

    // clear red border on input
    $$("input, select, textarea", form).forEach((field) => {
      field.addEventListener("input", () => {
        field.style.borderColor = "";
      });
      field.addEventListener("change", () => {
        field.style.borderColor = "";
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      const required = ["name", "phone", "email", "goal", "branch"];
      let firstInvalid = null;
      let valid = true;

      required.forEach((k) => {
        const field = form.querySelector(`[name="${k}"]`);
        if (!field) return;
        const value = (data[k] || "").toString().trim();
        let bad = !value;
        if (!bad && k === "email") {
          bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        }
        if (!bad && k === "phone") {
          bad = value.replace(/\D/g, "").length < 7;
        }
        if (bad) {
          field.style.borderColor = "var(--red)";
          field.style.boxShadow = "0 0 0 3px rgba(255,26,43,.14)";
          if (!firstInvalid) firstInvalid = field;
          valid = false;
        }
      });

      if (!valid) {
        firstInvalid && firstInvalid.focus();
        return;
      }

      const lines = [
        "Hi FITACK, I'd like to enquire about training.",
        "",
        `Name: ${data.name}`,
        `Phone: ${data.phone}`,
        `Email: ${data.email}`,
        `Goal: ${data.goal}`,
        `Preferred Branch: ${data.branch}`,
      ];
      if (data.message && data.message.trim()) {
        lines.push(`Message: ${data.message.trim()}`);
      }

      const text = encodeURIComponent(lines.join("\n"));
      const waUrl = `https://wa.me/916380745149?text=${text}`;

      // show success state
      if (success) {
        success.hidden = false;
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      // open WhatsApp in a new tab
      window.open(waUrl, "_blank", "noopener");

      // reset fields but keep success visible
      form.reset();
    });
  }
})();
