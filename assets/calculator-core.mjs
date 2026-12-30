// Integer minor units keep all settlement arithmetic exact.
export function parseAmount(value) {
  const text = String(value).trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) {
    throw new Error(
      "Enter a non-negative amount with up to two decimal places.",
    );
  }
  const [whole, fraction = ""] = text.split(".");
  const amount = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(amount) || amount > 99999999999) {
    throw new Error("The amount is too large.");
  }
  return amount;
}

export function settlePlayers(players) {
  if (players.length < 2 || players.length > 20) {
    throw new Error("Use between 2 and 20 players.");
  }
  const names = players.map((player) => player.name.trim());
  if (
    names.some((name) => !name) ||
    new Set(names.map((name) => name.toLowerCase())).size !== names.length
  ) {
    throw new Error("Give every player a different name.");
  }
  const balances = players.map((player, index) => ({
    name: names[index],
    amount: parseAmount(player.cashOut) - parseAmount(player.buyIn),
  }));
  const difference = balances.reduce((sum, balance) => sum + balance.amount, 0);
  if (difference !== 0) return { difference, transfers: [] };

  const payers = balances
    .filter((balance) => balance.amount < 0)
    .map((balance) => ({ name: balance.name, amount: -balance.amount }))
    .sort((a, b) => b.amount - a.amount);
  const receivers = balances
    .filter((balance) => balance.amount > 0)
    .map((balance) => ({ ...balance }))
    .sort((a, b) => b.amount - a.amount);
  const transfers = [];
  let payerIndex = 0;
  let receiverIndex = 0;
  while (payerIndex < payers.length && receiverIndex < receivers.length) {
    const payer = payers[payerIndex];
    const receiver = receivers[receiverIndex];
    const amount = Math.min(payer.amount, receiver.amount);
    transfers.push({ from: payer.name, to: receiver.name, amount });
    payer.amount -= amount;
    receiver.amount -= amount;
    if (payer.amount === 0) payerIndex += 1;
    if (receiver.amount === 0) receiverIndex += 1;
  }
  return { difference: 0, transfers };
}

// This searches legal dart values, rather than reproducing a published chart.
const scoringDarts = [];
for (let number = 20; number >= 1; number -= 1) {
  scoringDarts.push({ label: `T${number}`, value: number * 3 });
}
for (let number = 20; number >= 1; number -= 1) {
  scoringDarts.push({ label: `S${number}`, value: number });
}
for (let number = 20; number >= 1; number -= 1) {
  scoringDarts.push({ label: `D${number}`, value: number * 2 });
}
scoringDarts.push({ label: "25", value: 25 }, { label: "Bull", value: 50 });
const finishingDarts = [
  20, 16, 18, 12, 10, 8, 6, 4, 2, 1, 19, 17, 15, 14, 13, 11, 9, 7, 5, 3,
].map((number) => ({ label: `D${number}`, value: number * 2 }));
finishingDarts.push({ label: "Bull", value: 50 });

export function findCheckout(score, dartsLeft = 3) {
  if (
    !Number.isInteger(score) ||
    score < 2 ||
    score > 501 ||
    ![1, 2, 3].includes(dartsLeft)
  ) {
    throw new Error("Use a whole score from 2 to 501 and 1, 2 or 3 darts.");
  }
  if (score > 170) return null;
  const single = finishingDarts.find((dart) => dart.value === score);
  if (single) return [single];
  if (dartsLeft >= 2) {
    for (const first of scoringDarts) {
      const last = finishingDarts.find(
        (dart) => dart.value === score - first.value,
      );
      if (last) return [first, last];
    }
  }
  if (dartsLeft === 3) {
    for (const first of scoringDarts) {
      for (const second of scoringDarts) {
        const last = finishingDarts.find(
          (dart) => dart.value === score - first.value - second.value,
        );
        if (last) return [first, second, last];
      }
    }
  }
  return null;
}
