const hebrew = document.documentElement.lang === "he";
const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const languageMenus = document.querySelectorAll(".language");

// Native details keeps language navigation available without JavaScript.
document.addEventListener("click", (event) => {
  languageMenus.forEach((menu) => {
    if (!menu.contains(event.target)) menu.open = false;
  });
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  languageMenus.forEach((menu) => {
    if (!menu.open) return;
    menu.open = false;
    menu.querySelector("summary").focus();
  });
});

if ("IntersectionObserver" in window && !reducedMotion) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08 },
  );
  document
    .querySelectorAll(".app-showcase, .article section, .download")
    .forEach((element) => {
      element.classList.add("reveal");
      observer.observe(element);
    });
  document.documentElement.classList.add("js");
}

const progress = document.querySelector(".reading-progress");
let scrollScheduled = false;
function updateProgress() {
  const distance = document.documentElement.scrollHeight - window.innerHeight;
  const fraction =
    distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
  progress.style.transform = `scaleX(${fraction})`;
  scrollScheduled = false;
}
window.addEventListener(
  "scroll",
  () => {
    if (scrollScheduled) return;
    scrollScheduled = true;
    window.requestAnimationFrame(updateProgress);
  },
  { passive: true },
);
updateProgress();

const darts = document.querySelector('[data-demo="darts"]');
if (darts) {
  const visits = [85, 60, 45];
  let step = 0;
  let remaining = 501;
  const score = darts.querySelector("[data-darts-score]");
  const status = darts.querySelector("[data-darts-status]");
  const next = darts.querySelector("[data-darts-next]");
  next.addEventListener("click", () => {
    const before = remaining;
    const visit = visits[step];
    remaining -= visit;
    step += 1;
    score.textContent = remaining;
    status.textContent = `${before} − ${visit} = ${remaining}. ${hebrew ? "היתרה לתור הבא." : "Ready for your next visit."}`;
    next.disabled = step === visits.length;
    next.textContent = next.disabled
      ? hebrew
        ? "הדוגמה הושלמה"
        : "Example complete"
      : `${hebrew ? "מזינים" : "Score"} ${visits[step]} ↗`;
  });
  darts.querySelector("[data-darts-reset]").addEventListener("click", () => {
    step = 0;
    remaining = 501;
    score.textContent = remaining;
    status.textContent = hebrew
      ? "מתחילים מ־501. התור הראשון שווה 85."
      : "Start at 501. Your first visit scores 85.";
    next.disabled = false;
    next.textContent = hebrew ? "מזינים 85 ↗" : "Score 85 ↗";
  });
}

const cards = document.querySelector('[data-demo="cards"]');
if (cards) {
  cards.querySelectorAll("[data-card-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const correct = button.dataset.cardChoice === "correct";
      cards.querySelectorAll("[data-card-choice]").forEach((choice) => {
        choice.classList.remove("correct", "wrong");
        choice.setAttribute("aria-pressed", "false");
      });
      button.setAttribute("aria-pressed", "true");
      button.classList.add(correct ? "correct" : "wrong");
      cards.querySelector("[data-card-status]").textContent = correct
        ? hebrew
          ? "נכון! תשע שחור על עשר אדום."
          : "Exactly. A black nine goes on a red ten."
        : hebrew
          ? "נסו את התשע השחור. בקלונדייק מחליפים צבע."
          : "Try the black nine. Klondike alternates red and black.";
    });
  });
}

const bank = document.querySelector('[data-demo="bank"]');
if (bank) {
  const slider = bank.querySelector("[data-bank-slider]");
  slider.addEventListener("input", () => {
    const alice = Number(slider.value);
    const caseyPays = alice - 110;
    bank.querySelector("[data-bank-value]").textContent = `$${alice}`;
    bank.querySelector("[data-bank-casey] b").textContent = `$${caseyPays}`;
    slider.setAttribute("aria-valuetext", `$${alice}`);
  });
}
