import {
  parseAmount,
  settlePlayers,
  findCheckout,
} from "./calculator-core.mjs";

const hebrew = document.documentElement.lang === "he";
const bank = document.querySelector("[data-settlement-calculator]");
if (bank) {
  const rows = bank.querySelector("[data-players]");
  const results = bank.querySelector("[data-settlement-output]");
  const message = bank.querySelector("[data-settlement-message]");
  const add = bank.querySelector("[data-add-player]");
  const copy = bank.querySelector("[data-copy-settlement]");
  let rowId = 0;
  let copyText = "";
  const currency = bank.querySelector("[data-currency]");
  function money(cents) {
    return new Intl.NumberFormat(hebrew ? "he-IL" : "en-US", {
      style: "currency",
      currency: currency.value,
    }).format(cents / 100);
  }
  function invalidate() {
    results.replaceChildren();
    message.textContent = "";
    copy.hidden = true;
    copyText = "";
    copy.textContent = hebrew ? "העתקת התוצאה" : "Copy result";
    bank.querySelectorAll('[aria-invalid]').forEach((input) => input.removeAttribute('aria-invalid'));
  }
  function updateRowControls() {
    add.disabled = rows.children.length >= 20;
    rows.querySelectorAll("[data-remove-player]").forEach((button) => {
      button.disabled = rows.children.length <= 2;
    });
  }
  function addPlayer(name = "", buyIn = "", cashOut = "") {
    const id = ++rowId;
    const row = document.createElement("div");
    row.className = "player-row";
    row.innerHTML = `
      <label for="player-${id}">${hebrew ? "שם שחקן" : "Player name"} ${id}<input id="player-${id}" aria-describedby="settlement-message" data-player-name maxlength="60" required></label>
      <label for="buyin-${id}">${hebrew ? "סך הכניסות" : "Total buy-ins"} ${id}<input id="buyin-${id}" aria-describedby="settlement-message" data-buy-in inputmode="decimal" placeholder="0.00" required></label>
      <label for="cashout-${id}">${hebrew ? "פדיון סופי" : "Final cash-out"} ${id}<input id="cashout-${id}" aria-describedby="settlement-message" data-cash-out inputmode="decimal" placeholder="0.00" required></label>
      <button type="button" class="remove-player" data-remove-player aria-label="${hebrew ? "הסרת שחקן" : "Remove player"} ${id}">×</button>`;
    row.querySelector("[data-player-name]").value = name;
    row.querySelector("[data-buy-in]").value = buyIn;
    row.querySelector("[data-cash-out]").value = cashOut;
    row.querySelector("[data-remove-player]").addEventListener("click", () => {
      const next = row.nextElementSibling || row.previousElementSibling;
      row.remove();
      invalidate();
      updateRowControls();
      (next?.querySelector('input') || add).focus();
    });
    rows.append(row);
    updateRowControls();
    return row;
  }
  [
    [hebrew ? "דני" : "Alice", "100", "160"],
    [hebrew ? "יוסי" : "Ben", "100", "90"],
    [hebrew ? "נועה" : "Casey", "100", "50"],
  ].forEach((values) => addPlayer(...values));
  bank.addEventListener("input", invalidate);
  currency.addEventListener("change", invalidate);
  add.addEventListener("click", () => {
    invalidate();
    addPlayer().querySelector("input").focus();
  });
  bank.querySelector("[data-clear-amounts]").addEventListener("click", () => {
    rows.querySelectorAll("input").forEach((input) => {
      input.value = "";
    });
    invalidate();
    rows.querySelector("input").focus();
  });
  bank.addEventListener("submit", (event) => {
    event.preventDefault();
    invalidate();
    const players = Array.from(rows.children, (row) => ({
      name: row.querySelector("[data-player-name]").value,
      buyIn: row.querySelector("[data-buy-in]").value,
      cashOut: row.querySelector("[data-cash-out]").value,
    }));
    try {
      const names = players.map((player) => player.name.trim().toLowerCase());
      let firstInvalid = null;
      [...rows.children].forEach((row, index) => {
        const name = row.querySelector('[data-player-name]');
        if (!names[index] || names.filter((value) => value === names[index]).length > 1) {
          name.setAttribute('aria-invalid', 'true');
          firstInvalid ||= name;
        }
        row.querySelectorAll('[data-buy-in], [data-cash-out]').forEach((input) => {
          try { parseAmount(input.value); } catch {
            input.setAttribute('aria-invalid', 'true');
            firstInvalid ||= input;
          }
        });
      });
      if (firstInvalid) {
        message.textContent = hebrew ? 'לכל שחקן נדרש שם ייחודי וסכומים חיוביים או אפס, עם עד שתי ספרות אחרי הנקודה.' : 'Give every player a unique name and a non-negative amount with up to two decimal places.';
        firstInvalid.focus();
        return;
      }
      const settlement = settlePlayers(players);
      if (settlement.difference !== 0) {
        const difference = money(Math.abs(settlement.difference));
        message.textContent = hebrew
          ? `הסכומים אינם מאוזנים. הפדיונות ${settlement.difference > 0 ? "גבוהים" : "נמוכים"} מהכניסות ב־${difference}. בדקו את הנתונים לפני ההתחשבנות.`
          : `The totals do not balance. Cash-outs are ${difference} ${settlement.difference > 0 ? "higher" : "lower"} than buy-ins. Check the amounts before settling.`;
        return;
      }
      const total = players.reduce(
        (sum, player) => sum + parseAmount(player.buyIn),
        0,
      );
      message.textContent = hebrew
        ? `מאוזן. סך הכניסות והפדיונות הוא ${money(total)}.`
        : `Balanced. Buy-ins and cash-outs both total ${money(total)}.`;
      const lines = settlement.transfers.map((transfer) => {
        const text = hebrew
          ? `${transfer.from} משלם/ת ל־${transfer.to} ${money(transfer.amount)}`
          : `${transfer.from} pays ${transfer.to} ${money(transfer.amount)}`;
        const item = document.createElement("li");
        item.textContent = text;
        results.append(item);
        return text;
      });
      if (!lines.length) {
        message.textContent += hebrew
          ? " כולם מאוזנים. אין צורך בהעברות."
          : " Everyone is even. No payments are needed.";
      }
      copyText = [message.textContent, ...lines].join("\n");
      copy.hidden = false;
    } catch (error) {
      message.textContent = hebrew
        ? "בדקו שלכל שחקן שם ייחודי ושכל סכום הוא מספר חיובי או אפס, עם עד שתי ספרות אחרי הנקודה."
        : error.message;
    }
  });
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(copyText);
      copy.textContent = hebrew ? "הועתק" : "Copied";
    } catch {
      message.textContent = hebrew
        ? "אפשר לסמן ולהעתיק את התוצאה שמופיעה כאן."
        : "Select and copy the result shown above.";
    }
  });
}

const checkout = document.querySelector("[data-checkout-calculator]");
if (checkout) {
  const result = checkout.querySelector("[data-checkout-result]");
  const detail = checkout.querySelector("[data-checkout-detail]");
  const score = checkout.querySelector("[data-checkout-score]");
  const darts = checkout.querySelector("[data-checkout-darts]");
  score.setAttribute('aria-describedby', 'checkout-detail');
  function calculate() {
    score.removeAttribute('aria-invalid');
    try {
      const remaining = Number(score.value);
      const count = Number(darts.value);
      const route = findCheckout(remaining, count);
      result.textContent = route
        ? route.map((dart) => dart.label).join(" → ")
        : hebrew
          ? "אין סיום בדאבל"
          : "No double-out finish";
      detail.textContent = route
        ? `${route.map((dart) => dart.value).join(" + ")} = ${remaining}. ${hebrew ? "מסלול אפשרי. החץ האחרון הוא דאבל או בול." : "One possible route, ending on a double or bull. Recalculate after a miss."}`
        : hebrew
          ? `אי אפשר לסיים ${remaining} ב־${count} חצים עם דאבל. בדקו את היתרה לאחר הזריקה הבאה.`
          : `${remaining} cannot be finished with ${count} dart${count === 1 ? "" : "s"} under double-out rules. Plan the next visit instead.`;
    } catch {
      score.setAttribute('aria-invalid', 'true');
      result.textContent = hebrew ? "בדקו את הניקוד" : "Check your score";
      detail.textContent = hebrew
        ? "הזינו מספר שלם בין 2 ל־501."
        : "Enter a whole score from 2 to 501.";
      score.focus();
    }
  }
  checkout.addEventListener("submit", (event) => {
    event.preventDefault();
    calculate();
  });
  checkout.addEventListener("input", () => {
    result.textContent = hebrew
      ? "לחצו לחישוב הסיום"
      : "Find a finish for your new score";
    detail.textContent = "";
  });
  checkout.querySelectorAll("[data-try-score]").forEach((button) => {
    button.addEventListener("click", () => {
      score.value = button.dataset.tryScore;
      darts.value = "3";
      calculate();
    });
  });
  calculate();
}

const printChart = document.querySelector("[data-print-chart]");
if (printChart) {
  printChart.addEventListener("click", () => {
    document.body.classList.add("printing-chart");
    window.print();
    document.body.classList.remove("printing-chart");
  });
}
