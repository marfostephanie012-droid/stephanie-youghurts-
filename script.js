/* Shared JavaScript for all pages */

/* 1. Saved theme (dark / light) – remembered with localStorage */
(function themeToggle() {
  const body = document.body;
  const btn = document.getElementById("theme-toggle");

  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) { /* storage blocked */ }
  if (saved === "dark") body.classList.add("dark");

  function updateLabel() {
    if (!btn) return;
    const isDark = body.classList.contains("dark");
    btn.textContent = isDark ? "☀️ Light" : "🌙 Dark";
    btn.setAttribute("aria-pressed", String(isDark));
  }
  updateLabel();

  if (btn) {
    btn.addEventListener("click", function () {
      body.classList.toggle("dark");
      try {
        localStorage.setItem("theme", body.classList.contains("dark") ? "dark" : "light");
      } catch (e) { /* ignore */ }
      updateLabel();
    });
  }
})();

/* 2. Mobile menu toggle */
(function menuToggle() {
  const toggle = document.getElementById("menu-toggle");
  const menu = document.getElementById("nav-menu");
  if (!toggle || !menu) return;

  toggle.addEventListener("click", function () {
    const open = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "✕ Close" : "☰ Menu";
  });
})();

/* 3. Product filter + simple order basket (products page) */
(function productFilter() {
  const buttons = document.querySelectorAll(".filter-btn");
  const items = document.querySelectorAll(".product");
  if (!buttons.length) return;

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const type = btn.dataset.filter;

      buttons.forEach(function (b) {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");

      items.forEach(function (item) {
        const show = type === "all" || item.dataset.type === type;
        item.classList.toggle("hidden", !show);
      });
    });
  });

  // Basket counter
  const countEl = document.getElementById("cart-count");
  const totalEl = document.getElementById("cart-total");
  let count = 0;
  let total = 0;

  document.querySelectorAll(".add-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      count += 1;
      total += Number(btn.dataset.price);
      countEl.textContent = count;
      totalEl.textContent = total.toFixed(2);
    });
  });
})();

/* 4. Order form validation (contact page) */
(function formValidation() {
  const form = document.getElementById("order-form");
  if (!form) return;

  const rules = {
    name: function (v) { return v.trim().length >= 2 ? "" : "Please enter your name (at least 2 letters)."; },
    phone: function (v) {
      return /^[0-9+\s-]{9,15}$/.test(v.trim()) ? "" : "Enter a valid phone number (9–15 digits).";
    },
    email: function (v) {
      return v.trim() === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
        ? "" : "That email address doesn't look right.";
    },
    flavour: function (v) { return v ? "" : "Please choose a yoghurt."; },
    quantity: function (v) {
      const n = Number(v);
      return Number.isInteger(n) && n >= 1 && n <= 50 ? "" : "Enter a quantity from 1 to 50.";
    }
  };

  function check(field) {
    const rule = rules[field.name];
    if (!rule) return true;
    const message = rule(field.value);
    const errorEl = document.getElementById(field.id + "-error");
    errorEl.textContent = message;
    field.classList.toggle("invalid", message !== "");
    field.setAttribute("aria-invalid", message !== "" ? "true" : "false");
    return message === "";
  }

  form.querySelectorAll("input, select").forEach(function (field) {
    field.addEventListener("blur", function () { check(field); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    let allValid = true;
    let firstBad = null;

    form.querySelectorAll("input, select").forEach(function (field) {
      if (!check(field)) {
        allValid = false;
        if (!firstBad) firstBad = field;
      }
    });

    const result = document.getElementById("form-result");
    if (!allValid) {
      result.className = "";
      result.textContent = "";
      firstBad.focus();
      return;
    }

    const name = form.elements["name"].value.trim();
    result.className = "success";
    result.textContent = "Thank you, " + name + "! Stephanie has received your order request and will contact you shortly to confirm.";
    form.reset();
  });
})();
