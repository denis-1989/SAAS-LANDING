/* Clean, simple vanilla JS */

function $(sel, root = document) {
  return root.querySelector(sel);
}

function $all(sel, root = document) {
  return Array.from(root.querySelectorAll(sel));
}

// Hamburger menu
(function initMenu() {
  const toggle = $(".nav-toggle");
  const menu = $("#nav-menu");
  if (!toggle || !menu) return;

  function setOpen(open) {
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  toggle.addEventListener("click", () => {
    const isOpen = document.body.classList.contains("menu-open");
    setOpen(!isOpen);
  });

  // Close on link click (mobile)
  menu.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (a) setOpen(false);
  });

  // Close on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
})();

// Simple scroll-reveal animations
(function initReveal() {
  const els = $all("[data-reveal]");
  if (!els.length) return;

  // If IntersectionObserver isn't supported, just show everything.
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { root: null, threshold: 0.14 }
  );

  els.forEach((el) => io.observe(el));
})();

// Pricing calculator
(function initCalculator() {
  const users = $("#users");
  const storage = $("#storage");
  const automations = $("#automations");
  const sso = $("#sso");
  const support = $("#support");
  const billing = $("#billing");

  // If this page doesn't have the calculator section, do nothing.
  if (!users || !storage || !automations) return;

  const usersOut = $("#usersOut");
  const storageOut = $("#storageOut");
  const automationsOut = $("#automationsOut");
  const priceEl = $("#price");
  const periodEl = $("#period");
  const periodLabel = $("#periodLabel");
  const breakdown = $("#breakdown");
  const equivalent = $("#equivalent");

  const baseLine = $("#baseLine");
  const usersLine = $("#usersLine");
  const storageLine = $("#storageLine");
  const autoLine = $("#autoLine");
  const addonsLine = $("#addonsLine");
  const totalLine = $("#totalLine");

  function money(n) {
    return `$${Math.round(n)}`;
  }

  function money2(n) {
    return `$${(Math.round(n * 100) / 100).toFixed(2)}`;
  }

  function formatK(n) {
    return `${n}k`;
  }

  function calc() {
    const u = Number(users.value);
    const gb = Number(storage.value);
    const kRuns = Number(automations.value); // already in "k"
    const yearly = billing ? billing.checked : false;

    // Simple, readable pricing rules (tweak as needed)
    const base = 39;
    const perUser = 2.0; // $ per user
    const storageIncluded = 50; // GB
    const storagePer50 = 4; // $ per 50GB over included
    const runsIncludedK = 2; // 2k included
    const runPer5K = 3; // $ per 5k over included
    const yearlyDiscount = 0.2; // 20%

    const usersCost = u * perUser;
    const storageOver = Math.max(0, gb - storageIncluded);
    const storageCost = Math.ceil(storageOver / 50) * storagePer50;
    const runsOver = Math.max(0, kRuns - runsIncludedK);
    const autoCost = Math.ceil(runsOver / 5) * runPer5K;

    const addons = (sso && sso.checked ? 49 : 0) + (support && support.checked ? 79 : 0);
    const monthlyTotal = base + usersCost + storageCost + autoCost + addons;
    const yearlyTotal = monthlyTotal * 12 * (1 - yearlyDiscount);
    const effectiveMonthly = yearlyTotal / 12;

    if (usersOut) usersOut.value = String(u);
    if (storageOut) storageOut.value = String(gb);
    if (automationsOut) automationsOut.value = formatK(kRuns);

    if (periodEl) periodEl.textContent = yearly ? "/yr" : "/mo";
    if (periodLabel) periodLabel.textContent = yearly ? "Estimated yearly" : "Estimated monthly";

    if (priceEl) priceEl.textContent = String(Math.round(yearly ? yearlyTotal : monthlyTotal));
    if (breakdown)
      breakdown.textContent = `Based on ${u} users, ${gb}GB storage, ${formatK(kRuns)} runs.`;

    if (equivalent) {
      equivalent.textContent = yearly
        ? `Equivalent to ${money2(effectiveMonthly)}/mo billed annually (save 20%).`
        : `Pay yearly and save 20%: ${money2(effectiveMonthly)}/mo billed annually.`;
    }

    if (yearly) {
      if (baseLine) baseLine.textContent = money(base * 12 * (1 - yearlyDiscount));
      if (usersLine) usersLine.textContent = money(usersCost * 12 * (1 - yearlyDiscount));
      if (storageLine) storageLine.textContent = money(storageCost * 12 * (1 - yearlyDiscount));
      if (autoLine) autoLine.textContent = money(autoCost * 12 * (1 - yearlyDiscount));
      if (addonsLine) addonsLine.textContent = money(addons * 12 * (1 - yearlyDiscount));
      if (totalLine) totalLine.textContent = money(yearlyTotal);
    } else {
      if (baseLine) baseLine.textContent = money(base);
      if (usersLine) usersLine.textContent = money(usersCost);
      if (storageLine) storageLine.textContent = money(storageCost);
      if (autoLine) autoLine.textContent = money(autoCost);
      if (addonsLine) addonsLine.textContent = money(addons);
      if (totalLine) totalLine.textContent = money(monthlyTotal);
    }
  }

  ["input", "change"].forEach((evt) => {
    users.addEventListener(evt, calc);
    storage.addEventListener(evt, calc);
    automations.addEventListener(evt, calc);
    if (sso) sso.addEventListener(evt, calc);
    if (support) support.addEventListener(evt, calc);
    if (billing) billing.addEventListener(evt, calc);
  });

  calc();
})();

// Small polish: footer year
(function initYear() {
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();

