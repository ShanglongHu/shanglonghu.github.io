(() => {
  "use strict";

  const root = document.documentElement;
  const THEME_KEY = "shl_theme";
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  /* ---------- Responsive education placement ---------- */

  const education = document.getElementById("education");
  const educationSidebar = document.querySelector(".sidebar");
  const introduction = document.querySelector("#about > .intro");
  const singleColumnQuery = window.matchMedia("(orientation: portrait), (max-width: 720px)");
  if (education && educationSidebar && introduction) {
    const placeEducation = () => {
      if (singleColumnQuery.matches) introduction.after(education);
      else educationSidebar.append(education);
    };
    placeEducation();
    if (singleColumnQuery.addEventListener) singleColumnQuery.addEventListener("change", placeEducation);
    else singleColumnQuery.addListener(placeEducation);
  }

  /* ---------- Theme toggle ---------- */

  const effectiveTheme = () =>
    root.getAttribute("data-theme") || (darkQuery.matches ? "dark" : "light");

  const toggle = document.querySelector(".theme-toggle");
  const syncToggleLabel = () => {
    if (!toggle) return;
    const next = effectiveTheme() === "dark" ? "light" : "dark";
    toggle.setAttribute("aria-label", `Switch to ${next} theme`);
    toggle.setAttribute("title", `Switch to ${next} theme`);
  };

  if (toggle) {
    toggle.addEventListener("click", () => {
      const next = effectiveTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* storage unavailable */ }
      syncToggleLabel();
    });
    darkQuery.addEventListener?.("change", syncToggleLabel);
    syncToggleLabel();
  }

  /* ---------- Top bar border once the page scrolls ---------- */

  const topbar = document.querySelector(".topbar");
  const backToTop = document.querySelector(".back-to-top");
  const onScroll = () => {
    topbar?.classList.toggle("is-scrolled", window.scrollY > 8);
    if (backToTop) backToTop.hidden = window.scrollY <= 0;
  };
  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0 });
    onScroll();
  });
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Highlight the section being read ---------- */

  const navLinks = [...document.querySelectorAll(".topnav a[href^='#']")];
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const setActive = (id) => {
    navLinks.forEach((link) => {
      const active = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };

  if (sections.length) {
    const updateActive = () => {
      const marker = window.innerHeight * 0.35;
      let current = sections[0].id;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= marker) current = section.id;
      }
      // At the very bottom, the last section is the one being read.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = sections[sections.length - 1].id;
      }
      setActive(current);
    };
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { updateActive(); ticking = false; });
    }, { passive: true });
    window.addEventListener("resize", updateActive);
    updateActive();
  }

  /* ---------- Clipboard ---------- */

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      let copied = false;
      try { copied = document.execCommand("copy"); } catch (err) { /* clipboard unavailable */ }
      area.remove();
      return copied;
    }
  };

  const emailToast = document.querySelector(".email-toast");
  let emailToastTimer;
  let emailToastClearTimer;
  document.querySelectorAll(".copy-email").forEach((link) => {
    link.addEventListener("click", async (event) => {
      event.preventDefault();
      const email = link.getAttribute("href").slice("mailto:".length);
      const copied = await copyText(email);
      clearTimeout(emailToastTimer);
      clearTimeout(emailToastClearTimer);
      emailToast.textContent = copied ? "Email copied to clipboard" : `Could not copy. Email: ${email}`;
      emailToast.classList.add("is-visible");
      emailToastTimer = setTimeout(() => {
        emailToast.classList.remove("is-visible");
        emailToastClearTimer = setTimeout(() => { emailToast.textContent = ""; }, 250);
      }, 3000);
    });
  });

  /* ---------- Copy BibTeX ---------- */

  document.querySelectorAll(".copy-btn").forEach((button) => {
    button.addEventListener("click", async () => {
      const target = document.getElementById(button.dataset.copyTarget || "");
      if (!target) return;
      const ok = await copyText(target.textContent.trim());
      button.textContent = ok ? "Copied ✓" : "Press Ctrl+C";
      setTimeout(() => { button.textContent = "Copy"; }, 1800);
    });
  });
})();
