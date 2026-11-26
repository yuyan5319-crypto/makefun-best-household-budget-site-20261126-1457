// state.js — loads the household's budget, keeps it in this browser only,
// and answers the sums every page needs. No network, no account.

import { CATEGORIES, TRANSACTIONS, INCOME, BILLS, GOALS, HISTORY, HOUSEHOLD } from "./data.js";

const KEY = "hearthledger-v1";

function deepCopy(value) {
  return JSON.parse(JSON.stringify(value));
}

function seedState() {
  return {
    household: deepCopy(HOUSEHOLD),
    categories: deepCopy(CATEGORIES),
    income: deepCopy(INCOME),
    transactions: deepCopy(TRANSACTIONS),
    bills: deepCopy(BILLS),
    goals: deepCopy(GOALS),
    history: deepCopy(HISTORY),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full store: the site still works for this visit.
  }
}

export function resetState() {
  localStorage.removeItem(KEY);
  return seedState();
}

export function money(amount) {
  const sign = amount < 0 ? "−" : "";
  return sign + "$" + Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function moneyShort(amount) {
  return "$" + Math.round(amount).toLocaleString("en-US");
}

export function categoryById(state, id) {
  return state.categories.find((c) => c.id === id) || { id, name: "Other", color: "#8a8578", budget: 0 };
}

export function totalIncome(state) {
  return state.income.reduce((sum, row) => sum + row.amount, 0);
}

export function totalSpent(state) {
  return state.transactions.reduce((sum, row) => sum + row.amount, 0);
}

export function spentByCategory(state) {
  const totals = new Map(state.categories.map((c) => [c.id, 0]));
  for (const row of state.transactions) {
    totals.set(row.category, (totals.get(row.category) || 0) + row.amount);
  }
  return totals;
}

export function totalBudgeted(state) {
  return state.categories.reduce((sum, c) => sum + c.budget, 0);
}

export function unpaidBills(state) {
  return state.bills.filter((b) => !b.paid);
}

export function billsDueTotal(state) {
  return unpaidBills(state).reduce((sum, b) => sum + b.amount, 0);
}

export function goalsSavedTotal(state) {
  return state.goals.reduce((sum, g) => sum + g.saved, 0);
}

export function monthHistory(state) {
  // November's spend comes from the live transactions, not the seed.
  return state.history.map((row) =>
    row.month === state.household.monthShort ? { ...row, spent: totalSpent(state) } : row,
  );
}

export function formatDate(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return names[month - 1] + " " + day + ", " + year;
}

export function nextId(state, prefix) {
  const used = new Set(state.transactions.map((t) => t.id));
  let n = state.transactions.length + 1;
  while (used.has(prefix + String(n).padStart(2, "0"))) n += 1;
  return prefix + String(n).padStart(2, "0");
}

export function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
