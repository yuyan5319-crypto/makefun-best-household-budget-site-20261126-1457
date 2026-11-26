// views.js — one render function per page. Each returns HTML for #view and
// a mount step that wires up that page's controls and charts.

import { drawDonut, drawCashFlow } from "./charts.js";
import {
  money, moneyShort, categoryById, totalIncome, totalSpent, spentByCategory,
  totalBudgeted, unpaidBills, billsDueTotal, goalsSavedTotal, monthHistory,
  formatDate, escapeHtml,
} from "./state.js";

function statTile(label, value, note, tone) {
  return `<div class="stat"><div class="label">${label}</div><div class="value ${tone || ""}">${value}</div><div class="note">${note}</div></div>`;
}

function categoryRows(state) {
  const spent = spentByCategory(state);
  return state.categories
    .map((cat) => ({ cat, spent: spent.get(cat.id) || 0 }))
    .sort((a, b) => b.spent - a.spent);
}

export function renderDashboard(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const left = income - spent;
  const budgeted = totalBudgeted(state);
  const due = unpaidBills(state);
  const rows = categoryRows(state);
  const top = rows.slice(0, 5);
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const health = Math.round((left / income) * 100);
  const healthNote =
    health >= 15 ? "Comfortably ahead — the plan is working."
    : health >= 5 ? "Ahead, but a big shop could eat the cushion."
    : "Tight month — check the Budgets page for room.";

  return `
  <div class="page-head"><h1>November at a glance</h1><p>${escapeHtml(state.household.name)} · ${escapeHtml(state.household.month)}</p></div>
  <div class="stat-tiles">
    ${statTile("Money in", money(income), "4 paydays and one sale", "good")}
    ${statTile("Money out", money(spent), "of " + money(budgeted) + " budgeted")}
    ${statTile("Left over", money(left), health + "% of income kept", left >= 0 ? "good" : "warn")}
    ${statTile("Bills still due", money(billsDueTotal(state)), due.length + " unpaid · next: " + (due[0] ? escapeHtml(due[0].name) : "none"))}
  </div>
  <div class="callout"><strong>Budget health: ${health}% kept.</strong> ${healthNote} Groceries are the biggest flexible cost this month — nearly at the $720 limit, with the Thanksgiving shop still to come.</div>
  <div class="grid two">
    <section class="card">
      <h2>Where November's money went</h2>
      <p class="sub">Spending by category, from the transactions list.</p>
      <div class="chart-wrap">
        <canvas id="spend-donut" width="220" height="220" role="img" aria-label="Donut chart of spending by category"></canvas>
        <ul class="legend">
          ${top.map(({ cat, spent: amount }) => `<li><span><span class="dot" style="background:${cat.color}"></span>${escapeHtml(cat.name)}</span><span class="amt">${money(amount)}</span></li>`).join("")}
        </ul>
      </div>
      <p><a href="#/budgets">See every category against its budget →</a></p>
    </section>
    <section class="card">
      <h2>Recent spending</h2>
      <p class="sub">The latest six transactions.</p>
      <table>
        <thead><tr><th>Date</th><th>What</th><th class="num">Amount</th></tr></thead>
        <tbody>
          ${recent.map((t) => `<tr><td>${formatDate(t.date)}</td><td>${escapeHtml(t.payee)}<br><span class="tag">${escapeHtml(categoryById(state, t.category).name)}</span></td><td class="num neg">${money(t.amount)}</td></tr>`).join("")}
        </tbody>
      </table>
      <p><a href="#/transactions">All transactions →</a></p>
    </section>
  </div>
  <div class="grid two">
    <section class="card">
      <h2>Coming up</h2>
      <p class="sub">Bills still to pay before the month ends.</p>
      ${due.length === 0
        ? "<p>Every November bill is paid. Nice work.</p>"
        : `<table><thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th></tr></thead><tbody>
          ${due.map((b) => `<tr><td>${escapeHtml(b.name)}</td><td>Nov ${b.dueDay}</td><td class="num">${money(b.amount)}</td></tr>`).join("")}
        </tbody></table>`}
      <p><a href="#/bills">All bills and autopay →</a></p>
    </section>
    <section class="card">
      <h2>Savings goals</h2>
      <p class="sub">${moneyShort(goalsSavedTotal(state))} saved across ${state.goals.length} goals.</p>
      ${state.goals.map((g) => {
        const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
        return `<div class="goal"><div class="goal-head"><strong>${escapeHtml(g.name)}</strong><span>${money(g.saved)} of ${money(g.target)}</span></div>
        <div class="progress"><span style="width:${pct}%"></span></div>
        <div class="meta"><span>${pct}% there</span><span>${money(g.target - g.saved)} to go</span></div></div>`;
      }).join("")}
      <p><a href="#/goals">Add to a goal →</a></p>
    </section>
  </div>`;
}

export function mountDashboard(state) {
  const canvas = document.getElementById("spend-donut");
  if (canvas) {
    drawDonut(canvas, categoryRows(state).map(({ cat, spent }) => ({ value: spent, color: cat.color })));
  }
}

export function renderTransactions(state, filter) {
  const query = (filter.query || "").toLowerCase();
  const catFilter = filter.category || "all";
  let rows = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date));
  if (catFilter !== "all") rows = rows.filter((t) => t.category === catFilter);
  if (query) {
    rows = rows.filter((t) => (t.payee + " " + (t.note || "")).toLowerCase().includes(query));
  }
  const shownTotal = rows.reduce((sum, t) => sum + t.amount, 0);

  return `
  <div class="page-head"><h1>Transactions</h1><p>${state.transactions.length} payments in ${escapeHtml(state.household.month)} · ${money(totalSpent(state))} spent</p></div>
  <section class="card">
    <h2>Add a transaction</h2>
    <p class="sub">It lands in the list, the totals and the charts at once.</p>
    <form id="add-form">
      <div class="row">
        <label class="field">Date<input type="date" name="date" value="2026-11-25" required></label>
        <label class="field">Where it went<input type="text" name="payee" placeholder="e.g. GreenMart weekly shop" maxlength="80" required></label>
        <label class="field">Category
          <select name="category">${state.categories.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("")}</select>
        </label>
        <label class="field">Amount ($)<input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      </div>
      <div class="row"><label class="field">Note (optional)<input type="text" name="note" maxlength="120" placeholder="What was it for?"></label></div>
      <button type="submit">Add transaction</button>
    </form>
  </section>
  <section class="card">
    <h2>November's spending</h2>
    <p class="sub">Showing ${rows.length} of ${state.transactions.length} · ${money(shownTotal)}</p>
    <div class="toolbar">
      <label class="field">Search<input type="search" id="filter-query" placeholder="Shop, note, anything…" value="${escapeHtml(filter.query || "")}"></label>
      <label class="field">Category
        <select id="filter-category">
          <option value="all">All categories</option>
          ${state.categories.map((c) => `<option value="${c.id}" ${c.id === catFilter ? "selected" : ""}>${escapeHtml(c.name)}</option>`).join("")}
        </select>
      </label>
    </div>
    ${rows.length === 0 ? '<p class="empty">Nothing matches that filter. Try a different search or category.</p>' : `
    <table>
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>
        ${rows.map((t) => `<tr><td>${formatDate(t.date)}</td><td>${escapeHtml(t.payee)}${t.note ? `<br><small>${escapeHtml(t.note)}</small>` : ""}</td><td><span class="tag">${escapeHtml(categoryById(state, t.category).name)}</span></td><td class="num neg">${money(t.amount)}</td><td><button class="danger" type="button" data-delete="${t.id}">Delete</button></td></tr>`).join("")}
      </tbody>
    </table>`}
  </section>`;
}

export function renderBudgets(state) {
  const spent = spentByCategory(state);
  const budgeted = totalBudgeted(state);
  const total = totalSpent(state);
  const over = state.categories.filter((c) => (spent.get(c.id) || 0) > c.budget);

  return `
  <div class="page-head"><h1>Budgets</h1><p>${money(total)} spent of ${money(budgeted)} planned · ${over.length === 0 ? "no category over budget" : over.length + " over budget"}</p></div>
  <div class="callout"><strong>How this works:</strong> each category gets a monthly limit. Click a limit to change it — the totals and the dashboard update right away. Rent is fixed; groceries, dining and fun are where the household actually saves.</div>
  <section class="card">
    <h2>November limits</h2>
    <p class="sub">Click any budget amount to edit it. Spending counts every transaction in that category.</p>
    ${state.categories.map((cat) => {
      const amount = spent.get(cat.id) || 0;
      const pct = cat.budget > 0 ? Math.round((amount / cat.budget) * 100) : 0;
      const overBy = amount - cat.budget;
      const barClass = overBy > 0 ? "over" : pct >= 85 ? "amber" : "";
      const status = overBy > 0 ? money(overBy) + " over" : money(cat.budget - amount) + " left";
      return `<div class="budget-row">
        <div class="cat"><span class="dot" style="background:${cat.color}"></span>${escapeHtml(cat.name)}<small>${pct}% of budget used</small></div>
        <div class="progress ${barClass}" role="img" aria-label="${escapeHtml(cat.name)}: ${money(amount)} of ${money(cat.budget)}"><span style="width:${Math.min(100, pct)}%"></span></div>
        <div class="amounts"><strong>${money(amount)}</strong> / <button class="link-button" type="button" data-edit-budget="${cat.id}" title="Edit budget">${money(cat.budget)}</button><small>${status}</small></div>
      </div>`;
    }).join("")}
  </section>
  <section class="card">
    <h2>Where the month stands</h2>
    <p class="sub">Planned ${money(budgeted)} · spent ${money(total)} · ${money(Math.max(0, budgeted - total))} of the plan still unspent.</p>
    <ul class="insight-list">
      <li><strong>Housing</strong> is the anchor: rent plus insurance is ${moneyShort(1762)} and never moves.</li>
      <li><strong>Groceries</strong> run about $120 a week; the Thanksgiving shop is the one to watch.</li>
      <li><strong>Fun &amp; treats</strong> is the release valve — trimming it by $50 covers a surprise bill.</li>
    </ul>
  </section>`;
}

export function renderBills(state) {
  const due = unpaidBills(state);
  const paidTotal = state.bills.filter((b) => b.paid).reduce((sum, b) => sum + b.amount, 0);
  const sorted = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);

  return `
  <div class="page-head"><h1>Bills</h1><p>${state.bills.length} recurring bills · ${money(paidTotal)} paid · ${money(billsDueTotal(state))} still due in November</p></div>
  <div class="callout"><strong>${due.length === 0 ? "All caught up." : due.length + " bill" + (due.length > 1 ? "s" : "") + " still due: " + money(billsDueTotal(state)) + "."}</strong> ${due.length ? "The next is " + escapeHtml(due[0].name) + " on Nov " + due[0].dueDay + " — " + money(due[0].amount) + "." : "Nothing left to pay this month."}</div>
  <section class="card">
    <h2>November's bills</h2>
    <p class="sub">Tap “Mark paid” when a bill clears. Autopay bills are taken automatically on their due day.</p>
    <table>
      <thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>
      <tbody>
        ${sorted.map((b) => `<tr>
          <td>${escapeHtml(b.name)}<br><small>${b.autopay ? "Autopay on" : "Pay by hand"} · ${escapeHtml(categoryById(state, b.category).name)}</small></td>
          <td>Nov ${b.dueDay}</td>
          <td class="num">${money(b.amount)}</td>
          <td>${b.paid ? '<span class="tag paid">Paid</span>' : (b.dueDay <= 25 ? '<span class="tag due">Due soon</span>' : '<span class="tag soon">Upcoming</span>')}</td>
          <td>${b.paid ? `<button class="secondary small" type="button" data-bill="${b.id}" data-paid="0">Mark unpaid</button>` : `<button class="small" type="button" data-bill="${b.id}" data-paid="1">Mark paid</button>`}</td>
        </tr>`).join("")}
      </tbody>
    </table>
  </section>
  <section class="card">
    <h2>How the household pays</h2>
    <p class="sub">Five bills run on autopay so nothing essential is ever late. The three paid by hand — water, transit and insurance — are checked off here the day they clear.</p>
    <ul class="insight-list">
      <li>Rent leaves on the 1st, before anything else can touch it.</li>
      <li>Phone and insurance fall at the end of the month, after both paydays land.</li>
      <li>Any bill paid late twice gets moved to autopay at the next family money chat.</li>
    </ul>
  </section>`;
}

export function renderGoals(state) {
  const saved = goalsSavedTotal(state);
  const target = state.goals.reduce((sum, g) => sum + g.target, 0);

  return `
  <div class="page-head"><h1>Savings goals</h1><p>${money(saved)} saved toward ${money(target)} across ${state.goals.length} goals</p></div>
  <div class="callout"><strong>Rule of the house:</strong> on payday, $400 moves to savings before anything else is spent — $250 to the emergency fund, $100 to the holiday, $50 to the boiler.</div>
  <section class="card">
    <h2>What we're saving for</h2>
    <p class="sub">Add money to a goal whenever there's spare cash; the bars move at once.</p>
    ${state.goals.map((g) => {
      const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      return `<div class="goal">
        <div class="goal-head"><strong>${escapeHtml(g.name)}</strong><span>${money(g.saved)} of ${money(g.target)}</span></div>
        <div class="progress"><span style="width:${pct}%"></span></div>
        <div class="meta"><span>${pct}% there · ${money(g.target - g.saved)} to go</span><span>${escapeHtml(g.note)}</span></div>
        <form class="goal-form" data-goal="${g.id}">
          <div class="row" style="margin:8px 0 0">
            <label class="field">Add to this goal ($)<input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
            <button class="secondary" type="submit">Add savings</button>
          </div>
        </form>
      </div>`;
    }).join("")}
  </section>
  <section class="card">
    <h2>Why these three</h2>
    <ul class="insight-list">
      <li><strong>Emergency fund first:</strong> six months of rent means a lost job never becomes a lost home.</li>
      <li><strong>Holiday second:</strong> a week at the lake is the one luxury the whole family picks together.</li>
      <li><strong>Boiler third:</strong> replacing it before it fails costs half what an emergency call-out does.</li>
    </ul>
  </section>`;
}

export function renderReports(state) {
  const history = monthHistory(state);
  const spent = totalSpent(state);
  const income = totalIncome(state);
  const rows = categoryRows(state);
  const top = rows[0];
  const avgSpent = Math.round(history.slice(0, 5).reduce((sum, m) => sum + m.spent, 0) / 5);
  const best = history.slice(0, 5).reduce((a, b) => (a.spent < b.spent ? a : b));

  return `
  <div class="page-head"><h1>Reports</h1><p>Six months of the household's money, June to November 2026</p></div>
  <div class="stat-tiles">
    ${statTile("November saved", money(income - spent), "income minus spending")}
    ${statTile("6-month average spend", money(avgSpent), "per month, Jun–Oct")}
    ${statTile("Cheapest month", best.month, money(best.spent) + " spent")}
    ${statTile("Top category", escapeHtml(top.cat.name), money(top.spent) + " in November")}
  </div>
  <section class="card">
    <h2>Income vs spending, by month</h2>
    <p class="sub">Green is money in, amber is money out. November is the strongest month so far.</p>
    <canvas id="cashflow-chart" class="bar-chart" width="640" height="260" role="img" aria-label="Bar chart of income against spending for six months"></canvas>
  </section>
  <div class="grid two">
    <section class="card">
      <h2>November by category</h2>
      <p class="sub">Every dollar of November's ${money(spent)}.</p>
      <table>
        <thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th class="num">Left</th></tr></thead>
        <tbody>
          ${rows.map(({ cat, spent: amount }) => `<tr><td><span class="dot" style="background:${cat.color}"></span>${escapeHtml(cat.name)}</td><td class="num">${money(cat.budget)}</td><td class="num">${money(amount)}</td><td class="num ${amount > cat.budget ? "neg" : "pos"}">${money(cat.budget - amount)}</td></tr>`).join("")}
        </tbody>
      </table>
    </section>
    <section class="card">
      <h2>What the numbers say</h2>
      <p class="sub">Three things the household is doing about it.</p>
      <ul class="insight-list">
        <li><strong>Spending is steady:</strong> five months between ${money(5404)} and ${money(6230)}. No blow-out month, no miracle month — the plan holds.</li>
        <li><strong>July was the expensive one</strong> (${money(6230)}): summer camp fees and a car repair landed together. The emergency fund covered both without touching the holiday pot.</li>
        <li><strong>November keeps ${money(income - spent)}.</strong> At that rate the emergency fund is full by March, and the boiler can be replaced before next winter.</li>
      </ul>
      <h3>Income in November</h3>
      <table>
        <tbody>
          ${state.income.map((row) => `<tr><td>${escapeHtml(row.source)}</td><td class="num pos">${money(row.amount)}</td></tr>`).join("")}
          <tr><td><strong>Total</strong></td><td class="num"><strong>${money(income)}</strong></td></tr>
        </tbody>
      </table>
    </section>
  </div>`;
}

export function mountReports(state) {
  const canvas = document.getElementById("cashflow-chart");
  if (canvas) drawCashFlow(canvas, monthHistory(state));
}
