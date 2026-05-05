// Chart helper: create and destroy chart instances on a canvas
export function destroyChart(canvas) {
  if (!canvas) return;
  try {
    if (canvas._chart && typeof canvas._chart.destroy === 'function') {
      canvas._chart.destroy();
    }
  } catch (e) {}
  canvas._chart = null;
}

export function createChart(canvas, labels, data, bg) {
  if (!canvas) return null;
  destroyChart(canvas);
  canvas.style.display = 'block';
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(200, Math.round(rect.width));
  canvas.height = Math.max(120, Math.round(rect.height));

  const chart = new Chart(canvas.getContext('2d'), {
    type: 'bar',
    data: { labels: labels, datasets: [{ label: 'Confidence %', data: data, backgroundColor: bg }] },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, datalabels: { color: '#fff', anchor: 'end', align: 'end', formatter: v => `${v}%` } },
      scales: { x: { ticks: { autoSkip: false } }, y: { beginAtZero: true, max: 100 } }
    }
  });
  canvas._chart = chart;
  return chart;
}
