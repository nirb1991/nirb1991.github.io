const aceHebrew = document.documentElement.lang === "he";
const aceReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const aceDock = document.querySelector("[data-ace-dock]");
const acePanel = document.querySelector("[data-ace-panel]");
const aceOpen = document.querySelector("[data-ace-open]");
const aceMessage = document.querySelector("[data-ace-message]");
const aceStart = document.querySelector("[data-ace-start]");
const aceBack = document.querySelector("[data-ace-back]");
const aceNext = document.querySelector("[data-ace-next]");
const aceStep = document.querySelector("[data-ace-step]");
const sprites = document.querySelectorAll("[data-ace-sprite]");
const heroButton = document.querySelector("[data-ace-greet]");
const greeting = document.querySelector("[data-ace-greeting]");
const motionToggles = document.querySelectorAll("[data-motion-toggle]");
const aceIntroMessage = aceMessage.textContent;
const appName = document.body.dataset.app;
const isHome = appName === "home";
let heroVisible = isHome;
let motionPaused = aceReducedMotion.matches;
let tourIndex = -1;
let highlighted = null;
let greetUntil = 0;
let frameRequest = 0;
let atlasReady = false;
let atlasRequest = null;
let greetingCount = 0;

const steps = [];
function addStep(selector, english, hebrew) {
  const target = document.querySelector(selector);
  if (target) steps.push({ target, text: aceHebrew ? hebrew : english });
}
if (isHome) {
  addStep(
    ".app-filters",
    "A quick choice: puzzles, useful tools, or something for the little ones. Start with a filter.",
    "מה מתאים לכם? משחקי חשיבה, כלים שימושיים או משהו לילדים. בחרו מסנן.",
  );
  addStep(
    ".app-showcase",
    "The whole card is a link. Tap the artwork, the title, or anywhere in between.",
    "כל האזור הוא קישור. אפשר ללחוץ על התמונה, על הכותרת או בכל מקום ביניהן.",
  );
  addStep(
    ".catalog-grid",
    "More to explore. Each app card opens its guide. The guide links to the current App Store listing.",
    "יש עוד מה לגלות. כל כרטיס פותח מדריך, ובמדריך יש קישור לדף המעודכן ב־App Store.",
  );
} else {
  const lesson = document.querySelector("[data-portfolio-lesson]");
  if (lesson)
    addStep(
      "[data-portfolio-lesson]",
      lesson.dataset.aceTip,
      lesson.dataset.aceTip,
    );
  addStep(
    "[data-checkout-calculator]",
    "Enter your remaining score and darts left. Try 170, then 169, to see the difference.",
    "הזינו יתרה וכמה חצים נשארו. נסו 170 ואז 169 כדי לראות את ההבדל.",
  );
  addStep(
    "[data-settlement-calculator]",
    "Replace the example with your players. Include every rebuy, and enter cash-out values in money.",
    "החליפו את הדוגמה בשחקנים שלכם. כללו את כל הקניות החוזרות והזינו פדיון בכסף.",
  );
  addStep(
    '[data-demo="cards"]',
    "Try the black nine on the red ten. In Klondike, colors alternate as the numbers go down.",
    "נסו את התשע השחור על העשר האדום. בקלונדייק מחליפים צבע ויורדים במספר.",
  );
  addStep(
    ".checkout-chart",
    "Want a reference beside the board? Open the chart to see every score from 2 to 170, then print it.",
    "רוצים טבלה ליד הלוח? פתחו את הטבלה לכל היתרות מ־2 עד 170 והדפיסו אותה.",
  );
  addStep(
    ".product-bridge, .download",
    "This is the app behind the guide. The button takes you to its current App Store listing.",
    "זאת האפליקציה שמאחורי המדריך. הכפתור מוביל לדף המעודכן שלה ב־App Store.",
  );
}

function resetSprites() {
  sprites.forEach((sprite) => {
    sprite.style.backgroundImage = "";
    sprite.style.backgroundSize = "";
    sprite.style.backgroundPosition = "";
  });
}
function loadAtlas() {
  if (atlasRequest) return atlasRequest;
  atlasRequest = new Promise((resolve) => {
    const atlas = new Image();
    atlas.onload = () => {
      atlasReady = true;
      resolve(true);
    };
    atlas.onerror = () => resolve(false);
    atlas.src = "/assets/ace-dance.png";
  });
  return atlasRequest;
}
function dance(timestamp) {
  frameRequest = 0;
  if (motionPaused || aceReducedMotion.matches || document.hidden) {
    resetSprites();
    return;
  }
  const heroDancing = heroVisible && timestamp < greetUntil;
  const dockDancing = !acePanel.hidden;
  if (!heroDancing && !dockDancing) {
    resetSprites();
    return;
  }
  if (atlasReady) {
    const frame = Math.floor((timestamp % 2000) / (2000 / 48));
    sprites.forEach((sprite) => {
      const active = sprite.classList.contains("ace-large")
        ? heroDancing
        : dockDancing;
      if (!active) return;
      sprite.style.backgroundImage = 'url("/assets/ace-dance.png")';
      sprite.style.backgroundSize = "800% 600%";
      sprite.style.backgroundPosition = `${((frame % 8) / 7) * 100}% ${(Math.floor(frame / 8) / 5) * 100}%`;
    });
  }
  frameRequest = window.requestAnimationFrame(dance);
}
async function requestDance() {
  if (motionPaused || aceReducedMotion.matches || document.hidden) return;
  await loadAtlas();
  if (!frameRequest) frameRequest = window.requestAnimationFrame(dance);
}
function updateDock() {
  // The helper is introduced after the hero, and always available on guides.
  const ready = !isHome || !heroVisible || !acePanel.hidden;
  aceDock.classList.toggle("ace-dock-ready", ready);
  aceDock.inert = !ready;
  aceDock.setAttribute("aria-hidden", String(!ready));
}
function clearHighlight() {
  if (highlighted) highlighted.classList.remove("ace-highlight");
  highlighted = null;
}
function closeTour(restoreFocus = true) {
  acePanel.hidden = true;
  document.body.classList.remove("ace-tour-active");
  tourIndex = -1;
  aceStart.hidden = false;
  aceBack.hidden = true;
  aceNext.hidden = true;
  aceStep.textContent = "";
  aceMessage.textContent = aceIntroMessage;
  aceOpen.setAttribute("aria-expanded", "false");
  clearHighlight();
  updateDock();
  const focusTarget = aceDock.inert && heroButton ? heroButton : aceOpen;
  if (restoreFocus) focusTarget.focus({ preventScroll: true });
}
function showStep(index) {
  if (!steps.length) return;
  if (index >= steps.length) {
    closeTour();
    return;
  }
  tourIndex = Math.max(0, index);
  const step = steps[tourIndex];
  if (step.target.hidden) {
    const visibleCard = document.querySelector(
      "[data-app-category]:not([hidden])",
    );
    if (visibleCard) step.target = visibleCard;
  }
  clearHighlight();
  highlighted = step.target;
  highlighted.classList.add("ace-highlight");
  aceMessage.textContent = step.text;
  aceStart.hidden = true;
  aceBack.hidden = tourIndex === 0;
  aceNext.hidden = false;
  aceNext.textContent =
    tourIndex === steps.length - 1
      ? aceHebrew
        ? "סיימנו ✓"
        : "Got it ✓"
      : aceHebrew
        ? "הבא →"
        : "Next →";
  aceStep.textContent = `${tourIndex + 1} / ${steps.length}`;
  // The initiating Start/Back control may now be hidden.
  aceNext.focus({ preventScroll: true });
  document.body.style.setProperty(
    "--ace-guide-height",
    `${acePanel.offsetHeight}px`,
  );
  step.target.scrollIntoView({
    behavior: "auto",
    block: "center",
  });
}
aceOpen.addEventListener("click", () => {
  if (!acePanel.hidden) {
    closeTour();
    return;
  }
  acePanel.hidden = false;
  document.body.classList.add("ace-tour-active");
  aceOpen.setAttribute("aria-expanded", "true");
  updateDock();
  document.querySelector("#ace-title").focus({ preventScroll: true });
  requestDance();
});
document.querySelector("[data-ace-close]").addEventListener("click", () => closeTour());
aceStart.addEventListener("click", () => showStep(0));
aceBack.addEventListener("click", () => showStep(tourIndex - 1));
aceNext.addEventListener("click", () => showStep(tourIndex + 1));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !acePanel.hidden) closeTour();
});
document.addEventListener("focusin", (event) => {
  if (aceDock.contains(event.target)) return;
  // A nonmodal helper must not cover the next keyboard destination.
  if (!acePanel.hidden) closeTour(false);
  if (!aceDock.inert) {
    const target = event.target.getBoundingClientRect();
    const dock = aceDock.getBoundingClientRect();
    if (target.right > dock.left && target.left < dock.right && target.bottom > dock.top && target.top < dock.bottom) {
      event.target.scrollIntoView({ block: "center", behavior: "auto" });
    }
  }
});
if (heroButton) {
  const greetings = aceHebrew
    ? [
        "היי! מוכנים למצוא משהו חדש?",
        "משחק חשיבה או כלי שימושי? הכול כאן למטה.",
        "אני כאן אם תרצו סיור קצר.",
      ]
    : [
        "Hey there! Ready to find something good?",
        "A puzzle break or a useful tool? Take your pick below.",
        "Need a hand? Find me in the corner as you explore.",
      ];
  heroButton.addEventListener("click", () => {
    greeting.textContent = greetings[greetingCount % greetings.length];
    greetingCount += 1;
    greetUntil = performance.now() + 8000;
    requestDance();
  });
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        heroVisible = entries[0].isIntersecting;
        updateDock();
      },
      { threshold: 0.12 },
    );
    observer.observe(document.querySelector(".ace-stage"));
  }
}
function applyMotionState() {
  document.body.classList.toggle(
    "motion-paused",
    motionPaused || aceReducedMotion.matches,
  );
  motionToggles.forEach((motionToggle) => {
    motionToggle.disabled = aceReducedMotion.matches;
    // The label describes the next action, so this is not an ARIA toggle.
    motionToggle.removeAttribute("aria-pressed");
    motionToggle.textContent = motionPaused
      ? aceHebrew
        ? "הפעלת תנועה"
        : "Play motion"
      : aceHebrew
        ? "השהיית תנועה"
        : "Pause motion";
    if (aceReducedMotion.matches) motionToggle.textContent = aceHebrew ? "תנועה מצומצמת" : "Reduced motion";
  });
  if (motionPaused || aceReducedMotion.matches) {
    window.cancelAnimationFrame(frameRequest);
    frameRequest = 0;
    resetSprites();
  }
}
motionToggles.forEach((motionToggle) =>
  motionToggle.addEventListener("click", () => {
    motionPaused = !motionPaused;
    applyMotionState();
    requestDance();
  }),
);
aceReducedMotion.addEventListener("change", () => {
  motionPaused = aceReducedMotion.matches;
  applyMotionState();
  requestDance();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) requestDance();
});
applyMotionState();
updateDock();

const filters = document.querySelectorAll("[data-filter]");
const appCards = document.querySelectorAll("[data-app-category]");
filters.forEach((filter) => {
  filter.addEventListener("click", () => {
    const category = filter.dataset.filter;
    let count = 0;
    filters.forEach((other) =>
      other.setAttribute("aria-pressed", String(other === filter)),
    );
    appCards.forEach((card) => {
      card.hidden = category !== "all" && card.dataset.appCategory !== category;
      if (!card.hidden) {
        count += 1;
        card.classList.add("visible");
      }
    });
    const shown = document.querySelector("[data-filter-count]");
    shown.textContent = aceHebrew
      ? `${count} אפליקציות`
      : `${count} app${count === 1 ? "" : "s"}`;
    document.querySelector(".showcase-grid").hidden = !Array.from(
      document.querySelectorAll(".app-showcase"),
    ).some((card) => !card.hidden);
  });
});
