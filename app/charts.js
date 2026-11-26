// charts.js — small canvas charts drawn with no library: a spending donut
// and grouped bars for income against spending. High-DPI aware.

function setupCanvas(canvas, width, height) {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.width = width + "px";
  canvas.style.height = height + "px";
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  return ctx;
}

export function drawDonut(canvas, slices) {
  const size = 220;
  const ctx = setupCanvas(canvas, size, size);
  const center = size / 2;
  const radius = 96;
  const inner = 58;
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  if (total <= 0) {
    ctx.fillStyle = "#6b7263";
    ctx.font = "14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("No spending yet", center, center);
    return;
  }
  let start = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, radius, start, start + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    start += sweep;
  }
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(center, center, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#22301f";
  ctx.font = "700 22px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("$" + Math.round(total).toLocaleString("en-US"), center, center - 2);
  ctx.fillStyle = "#6b7263";
  ctx.font = "12px sans-serif";
  ctx.fillText("spent in November", center, center + 18);
}

export function drawCashFlow(canvas, months) {
  const width = 640;
  const height = 260;
  const ctx = setupCanvas(canvas, width, height);
  const padLeft = 56;
  const padBottom = 30;
  const padTop = 16;
  const plotWidth = width - padLeft - 16;
  const plotHeight = height - padTop - padBottom;
  const max = Math.max(...months.flatMap((m) => [m.income, m.spent])) * 1.1;
  const barWidth = Math.min(26, (plotWidth / months.length - 14) / 2);

  ctx.strokeStyle = "#e3ddcf";
  ctx.fillStyle = "#6b7263";
  ctx.font = "12px sans-serif";
  ctx.textAlign = "right";
  for (let i = 0; i <= 4; i += 1) {
    const value = (max / 4) * i;
    const y = padTop + plotHeight - (value / max) * plotHeight;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - 16, y);
    ctx.stroke();
    ctx.fillText("$" + Math.round(value / 1000) + "k", padLeft - 8, y + 4);
  }

  months.forEach((month, index) => {
    const groupWidth = plotWidth / months.length;
    const x = padLeft + index * groupWidth + (groupWidth - barWidth * 2 - 6) / 2;
    const incomeHeight = (month.income / max) * plotHeight;
    const spentHeight = (month.spent / max) * plotHeight;
    ctx.fillStyle = "#2e5d43";
    ctx.fillRect(x, padTop + plotHeight - incomeHeight, barWidth, incomeHeight);
    ctx.fillStyle = "#d98e2b";
    ctx.fillRect(x + barWidth + 6, padTop + plotHeight - spentHeight, barWidth, spentHeight);
    ctx.fillStyle = "#22301f";
    ctx.textAlign = "center";
    ctx.fillText(month.month.replace(" 2026", ""), x + barWidth + 3, height - 10);
  });

  ctx.textAlign = "left";
  ctx.fillStyle = "#2e5d43";
  ctx.fillRect(padLeft, 0, 12, 12);
  ctx.fillStyle = "#22301f";
  ctx.fillText("Income", padLeft + 18, 10);
  ctx.fillStyle = "#d98e2b";
  ctx.fillRect(padLeft + 84, 0, 12, 12);
  ctx.fillStyle = "#22301f";
  ctx.fillText("Spending", padLeft + 102, 10);
}
