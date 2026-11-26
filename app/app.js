// app.js — the router and the wiring. Hash routes, one page per section;
// every control on every page updates the stored budget and re-renders.

import { loadState, saveState, resetState, nextId } from "./state.js";
import {
  renderDashboard, mountDashboard,
  renderTransactions,
  renderBudgets,
  renderBills,
  renderGoals,
  renderReports, mountReports,
} from "./views.js";

let state = loadState();
const view = document.getElementById("view");
const filter = { query: "", category: "all" };

const ROUTES = {
  dashboard: { render: renderDashboard, mount: mountDashboard, nav: "dashboard" },
  transactions: { render: () => renderTransactions(state, filter), mount: mountTransactions, nav: "transactions" },
  budgets: { render: renderBudgets, mount: mountBudgets, nav: "budgets" },
  bills: { render: renderBills, mount: mountBills, nav: "bills" },
  goals: { render: renderGoals, mount: mountGoals, nav: "goals" },
  reports: { render: renderReports, mount: mountReports, nav: "reports" },
};

function route() {
  const hash = window.location.hash.replace(/^#\/?/, "") || "dashboard";
  const page = ROUTES[hash] || ROUTES.dashboard;
  view.innerHTML = page.render(state);
  document.querySelectorAll("[data-nav]").forEach((link) => {
    link.classList.toggle("active", link.dataset.nav === page.nav);
  });
  if (page.mount) page.mount(state);
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  route();
}

function mountTransactions() {
  const form = document.getElementById("add-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const amount = Number(data.get("amount"));
    if (!amount || amount <= 0) return;
    state.transactions.unshift({
      id: nextId(state, "t"),
      date: String(data.get("date") || "2026-11-25"),
      payee: String(data.get("payee") || "").trim() || "Untitled spending",
      category: String(data.get("category") || "other"),
      amount: Math.round(amount * 100) / 100,
      note: String(data.get("note") || "").trim(),
    });
    rerender();
  });

  const queryInput = document.getElementById("filter-query");
  queryInput.addEventListener("input", () => {
    filter.query = queryInput.value;
    const keepFocus = document.activeElement === queryInput;
    const cursor = queryInput.selectionStart;
    route();
    if (keepFocus) {
      const again = document.getElementById("filter-query");
      again.focus();
      again.setSelectionRange(cursor, cursor);
    }
  });
  document.getElementById("filter-category").addEventListener("change", (event) => {
    filter.category = event.target.value;
    route();
  });

  view.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      state.transactions = state.transactions.filter((t) => t.id !== button.dataset.delete);
      rerender();
    });
  });
}

function mountBudgets() {
  view.querySelectorAll("[data-edit-budget]").forEach((button) => {
    button.addEventListener("click", () => {
      const cat = state.categories.find((c) => c.id === button.dataset.editBudget);
      if (!cat) return;
      const answer = window.prompt("Monthly budget for " + cat.name + " ($):", String(cat.budget));
      if (answer === null) return;
      const value = Number(answer);
      if (Number.isFinite(value) && value >= 0) {
        cat.budget = Math.round(value * 100) / 100;
        rerender();
      }
    });
  });
}

function mountBills() {
  view.querySelectorAll("[data-bill]").forEach((button) => {
    button.addEventListener("click", () => {
      const bill = state.bills.find((b) => b.id === button.dataset.bill);
      if (!bill) return;
      bill.paid = button.dataset.paid === "1";
      rerender();
    });
  });
}

function mountGoals() {
  view.querySelectorAll(".goal-form").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      if (!goal) return;
      const amount = Number(new FormData(form).get("amount"));
      if (!amount || amount <= 0) return;
      goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      rerender();
    });
  });
}

document.getElementById("reset-demo").addEventListener("click", () => {
  if (window.confirm("Reset the budget back to the November demo figures? Your changes will be lost.")) {
    state = resetState();
    filter.query = "";
    filter.category = "all";
    rerender();
  }
});

window.addEventListener("hashchange", route);
route();
