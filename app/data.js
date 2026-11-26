// HearthLedger seed data — the Marlow household, November 2026.
// A fictional family of four used to show the site working with real figures.
// All amounts are US dollars. Editing happens in state.js; this file only seeds.

export const HOUSEHOLD = {
  name: "The Marlow household",
  members: ["Ana Marlow", "Ben Marlow", "Milo (9)", "June (6)"],
  month: "November 2026",
  monthShort: "Nov 2026",
  incomeMonthly: 6840,
};

export const CATEGORIES = [
  { id: "groceries", name: "Groceries", color: "#2e5d43", budget: 720 },
  { id: "housing", name: "Housing", color: "#3d6e9e", budget: 1650 },
  { id: "transport", name: "Transport", color: "#d98e2b", budget: 340 },
  { id: "utilities", name: "Utilities", color: "#2f7d7a", budget: 310 },
  { id: "dining", name: "Eating out", color: "#b3402e", budget: 220 },
  { id: "kids", name: "Kids & school", color: "#7a5ea8", budget: 260 },
  { id: "health", name: "Health", color: "#4a7d4f", budget: 180 },
  { id: "fun", name: "Fun & treats", color: "#c96a8b", budget: 150 },
  { id: "other", name: "Everything else", color: "#8a8578", budget: 170 },
];

// Income received in November 2026.
export const INCOME = [
  { id: "inc1", date: "2026-11-01", source: "Ana — salary (school district)", amount: 3420 },
  { id: "inc2", date: "2026-11-01", source: "Ben — salary (city works)", amount: 2980 },
  { id: "inc3", date: "2026-11-14", source: "Ben — overtime, road crew", amount: 260 },
  { id: "inc4", date: "2026-11-20", source: "Sold Milo's old bike", amount: 180 },
];

// Spending in November 2026, newest first.
export const TRANSACTIONS = [
  { id: "t01", date: "2026-11-24", payee: "GreenMart weekly shop", category: "groceries", amount: 128.40, note: "Turkey, veg, pantry top-up" },
  { id: "t02", date: "2026-11-23", payee: "City Power & Light", category: "utilities", amount: 142.18, note: "November electricity" },
  { id: "t03", date: "2026-11-22", payee: "Sunoco — Ben's car", category: "transport", amount: 46.20, note: "Full tank" },
  { id: "t04", date: "2026-11-21", payee: "Pasta House", category: "dining", amount: 58.75, note: "Friday family dinner" },
  { id: "t05", date: "2026-11-20", payee: "Kids' Corner Books", category: "kids", amount: 34.99, note: "June's birthday books" },
  { id: "t06", date: "2026-11-19", payee: "GreenMart weekly shop", category: "groceries", amount: 112.86, note: "" },
  { id: "t07", date: "2026-11-18", payee: "Riverside Pharmacy", category: "health", amount: 27.50, note: "Milo's inhaler refill" },
  { id: "t08", date: "2026-11-17", payee: "StreamFlix", category: "fun", amount: 15.99, note: "Monthly plan" },
  { id: "t09", date: "2026-11-16", payee: "Corner Bakery", category: "dining", amount: 18.40, note: "Sunday pastries" },
  { id: "t10", date: "2026-11-15", payee: "GreenMart weekly shop", category: "groceries", amount: 141.22, note: "" },
  { id: "t11", date: "2026-11-14", payee: "Metro Transit pass", category: "transport", amount: 96.00, note: "Ana's monthly pass" },
  { id: "t12", date: "2026-11-13", payee: "BrightSmile Dental", category: "health", amount: 85.00, note: "June's check-up" },
  { id: "t13", date: "2026-11-12", payee: "Hardware Hank", category: "other", amount: 42.30, note: "Draft stopper, light bulbs" },
  { id: "t14", date: "2026-11-11", payee: "GreenMart weekly shop", category: "groceries", amount: 98.55, note: "" },
  { id: "t15", date: "2026-11-10", payee: "Soccer club fees", category: "kids", amount: 65.00, note: "Milo, winter term" },
  { id: "t16", date: "2026-11-09", payee: "Water District", category: "utilities", amount: 58.40, note: "October water" },
  { id: "t17", date: "2026-11-08", payee: "Taco Truck Tuesday", category: "dining", amount: 24.60, note: "" },
  { id: "t18", date: "2026-11-07", payee: "GreenMart weekly shop", category: "groceries", amount: 121.75, note: "" },
  { id: "t19", date: "2026-11-06", payee: "Cinema — family matinee", category: "fun", amount: 38.00, note: "Two adults, two kids" },
  { id: "t20", date: "2026-11-05", payee: "Sunoco — Ana's car", category: "transport", amount: 39.80, note: "" },
  { id: "t21", date: "2026-11-04", payee: "GreenMart weekly shop", category: "groceries", amount: 104.30, note: "" },
  { id: "t22", date: "2026-11-03", payee: "School lunch money", category: "kids", amount: 40.00, note: "Milo + June, two weeks" },
  { id: "t23", date: "2026-11-02", payee: "Internet — NorthLink", category: "utilities", amount: 69.99, note: "Monthly broadband" },
  { id: "t24", date: "2026-11-01", payee: "Rent — Maple Court 4B", category: "housing", amount: 1650.00, note: "November rent" },
];

// Recurring bills: what is due, when, and whether November's is paid.
export const BILLS = [
  { id: "b01", name: "Rent — Maple Court 4B", amount: 1650.00, dueDay: 1, category: "housing", paid: true, autopay: true },
  { id: "b02", name: "Internet — NorthLink", amount: 69.99, dueDay: 2, category: "utilities", paid: true, autopay: true },
  { id: "b03", name: "Water District", amount: 58.40, dueDay: 9, category: "utilities", paid: true, autopay: false },
  { id: "b04", name: "Metro Transit pass (Ana)", amount: 96.00, dueDay: 14, category: "transport", paid: true, autopay: false },
  { id: "b05", name: "City Power & Light", amount: 142.18, dueDay: 23, category: "utilities", paid: true, autopay: true },
  { id: "b06", name: "Home insurance", amount: 112.00, dueDay: 25, category: "housing", paid: false, autopay: false },
  { id: "b07", name: "StreamFlix", amount: 15.99, dueDay: 17, category: "fun", paid: true, autopay: true },
  { id: "b08", name: "Phone — family plan", amount: 88.00, dueDay: 28, category: "utilities", paid: false, autopay: true },
];

// Savings goals.
export const GOALS = [
  { id: "g01", name: "Emergency fund", target: 6000, saved: 4350, note: "Six months of rent, for the unexpected." },
  { id: "g02", name: "Summer holiday — lake cabin", target: 1800, saved: 940, note: "One week at Pine Lake in July." },
  { id: "g03", name: "New boiler", target: 2400, saved: 620, note: "The old one is 14 years old and rattles." },
];

// Six months of income vs spending, for the Reports page.
export const HISTORY = [
  { month: "Jun 2026", income: 6580, spent: 5712 },
  { month: "Jul 2026", income: 6580, spent: 6230 },
  { month: "Aug 2026", income: 6910, spent: 5988 },
  { month: "Sep 2026", income: 6580, spent: 5404 },
  { month: "Oct 2026", income: 6740, spent: 5861 },
  { month: "Nov 2026", income: 6840, spent: 0 }, // spent is computed live from transactions
];
