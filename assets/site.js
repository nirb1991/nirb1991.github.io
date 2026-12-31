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
    .querySelectorAll(
      ".app-showcase, .catalog-card, .article section, .download",
    )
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
