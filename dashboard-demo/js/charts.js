/**
 * charts.js · Inicialização e atualização dos gráficos Chart.js
 * ────────────────────────────────────────────────────────────────
 */

/* ── Paleta de cores por categoria ───────────────────── */
// Categorias conhecidas: cores fixas para consistência visual
const CORES_CATEGORIA = {
  "Salário":       "#111111",
  "Freelancer":    "#2d2d2d",
  "Extra":         "#4a4a4a",
  "Moradia":       "#1a1a2e",
  "Mercado":       "#636363",
  "Delivery":      "#7c7c7c",
  "Transporte":    "#949494",
  "Educação":      "#0f3460",
  "Faculdade":     "#ababab",
  "Assinaturas":   "#bebebe",
  "Saúde":         "#cecece",
  "Compras":       "#dadada",
  "Lazer":         "#e5e5e5",
  "Contas":        "#533483",
  "Investimentos": "#6a4c93",
  "Outros":        "#f0f0f0",
};

// Pool de tons para categorias novas (criadas futuramente na planilha)
const _CORES_EXTRAS = [
  "#3d3d3d","#555555","#6b6b6b","#808080","#999999",
  "#b0b0b0","#c8c8c8","#16213e","#0f3460","#533483",
  "#6a4c93","#1982c4","#8ac926","#ff595e","#ffca3a",
];
let _coresExtrasIdx = 0;

// Cache: categoria → cor (garante cor estável por sessão para novas categorias)
const _coresDinamicas = {};

/**
 * Retorna a cor de uma categoria.
 * Categorias conhecidas têm cor fixa; novas recebem cor do pool extras.
 * @param {string} categoria
 * @returns {string} cor hex
 */
function corCategoria(categoria) {
  if (CORES_CATEGORIA[categoria]) return CORES_CATEGORIA[categoria];
  if (_coresDinamicas[categoria]) return _coresDinamicas[categoria];
  const cor = _CORES_EXTRAS[_coresExtrasIdx % _CORES_EXTRAS.length];
  _coresExtrasIdx++;
  _coresDinamicas[categoria] = cor;
  return cor;
}

/* Cores positiva / negativa para line & bar */
const COR_ENTRADA = "#16a34a";
const COR_SAIDA   = "#dc2626";
const COR_SALDO   = "#111111";

/* ── Defaults globais Chart.js ───────────────────────── */
Chart.defaults.font.family  = "'DM Sans', sans-serif";
Chart.defaults.font.size    = 11;
Chart.defaults.color        = "#999999";
Chart.defaults.borderColor  = "#e5e5e5";

/* ── Instâncias ──────────────────────────────────────── */
let chartCat  = null;
let chartLine = null;
let chartBar  = null;

/* ── Plugin: texto central do donut ──────────────────── */
const donutCenterTextPlugin = {
  id: "donutCenterText",
  afterDraw(chart) {
    if (chart.config.type !== "doughnut") return;

    const { ctx, chartArea } = chart;
    const total = chart.config.data.datasets[0].data.reduce((a, b) => a + b, 0);
    const label = "Total";
    const value = total.toLocaleString("pt-BR", {
      style: "currency", currency: "BRL", maximumFractionDigits: 0
    });

    const cx = (chartArea.left + chartArea.right)  / 2;
    const cy = (chartArea.top  + chartArea.bottom) / 2;

    ctx.save();

    // Linha superior: "Total"
    ctx.font         = "500 10px 'DM Sans', sans-serif";
    ctx.fillStyle    = "#999999";
    ctx.textAlign    = "center";
    ctx.textBaseline = "middle";
    ctx.letterSpacing = "0.08em";
    ctx.fillText(label.toUpperCase(), cx, cy - 11);

    // Linha inferior: valor
    ctx.font      = "600 15px 'DM Mono', monospace";
    ctx.fillStyle = "#111111";
    ctx.fillText(value, cx, cy + 10);

    ctx.restore();
  }
};

Chart.register(donutCenterTextPlugin);

/* ── 1. Donut – Gastos por Categoria ─────────────────── */
function inicializarChartCategorias(gastos) {
  const ctx  = document.getElementById("chartCategorias").getContext("2d");
  const cats = Object.keys(gastos);
  const vals = Object.values(gastos);
  const bgs  = cats.map(c => corCategoria(c));

  if (chartCat) chartCat.destroy();

  chartCat = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: cats,
      datasets: [{
        data: vals,
        backgroundColor: bgs,
        borderColor: "#ffffff",
        borderWidth: 2,
        hoverBorderWidth: 3,
        hoverOffset: 6,
      }]
    },
    options: {
      cutout: "72%",
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: true,
          position: "bottom",
          labels: {
            boxWidth: 10,
            boxHeight: 10,
            borderRadius: 3,
            padding: 10,
            font: { size: 11, weight: "400" },
          }
        },
        tooltip: {
          backgroundColor: "#111",
          titleColor: "#fff",
          bodyColor: "rgba(255,255,255,.7)",
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: ctx => ` ${formatarMoeda(ctx.parsed)}`,
          }
        }
      },
    }
  });
}

/**
 * Atualiza dados do donut sem recriar.
 */
function atualizarChartCategorias(gastos) {
  const cats = Object.keys(gastos);
  const vals = Object.values(gastos);

  if (!chartCat) { inicializarChartCategorias(gastos); return; }

  chartCat.data.labels = cats;
  chartCat.data.datasets[0].data = vals;
  chartCat.data.datasets[0].backgroundColor = cats.map(c => corCategoria(c));
  chartCat.update("active");
}

/* ── 2. Line – Evolução Financeira ───────────────────── */
function inicializarChartEvolucao(evolucao) {
  const ctx = document.getElementById("chartEvolucao").getContext("2d");

  if (chartLine) chartLine.destroy();

  chartLine = new Chart(ctx, {
    type: "line",
    data: {
      labels: evolucao.labels,
      datasets: [
        {
          label: "Entradas",
          data: evolucao.entradas,
          borderColor: COR_ENTRADA,
          backgroundColor: "rgba(22,163,74,.08)",
          borderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: COR_ENTRADA,
          tension: 0.35,
          fill: false,
        },
        {
          label: "Saídas",
          data: evolucao.saidas,
          borderColor: COR_SAIDA,
          backgroundColor: "rgba(220,38,38,.06)",
          borderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: COR_SAIDA,
          tension: 0.35,
          fill: false,
        },
        {
          label: "Saldo",
          data: evolucao.saldos,
          borderColor: COR_SALDO,
          backgroundColor: "rgba(0,0,0,.04)",
          borderWidth: 2.5,
          borderDash: [5, 3],
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: COR_SALDO,
          tension: 0.35,
          fill: false,
        },
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      interaction: { mode: "index", intersect: false },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 11 } }
        },
        y: {
          grid: { color: "#f0f0f0" },
          ticks: {
            font: { size: 11 },
            callback: v => "R$\u00A0" + (v >= 1000 ? (v/1000).toFixed(1) + "k" : v),
          }
        }
      },
      plugins: {
        legend: {
          position: "top",
          align: "end",
          labels: {
            boxWidth: 12,
            boxHeight: 3,
            padding: 12,
            font: { size: 11 },
          }
        },
        tooltip: {
          backgroundColor: "#111",
          titleColor: "#fff",
          bodyColor: "rgba(255,255,255,.7)",
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: ctx => ` ${ctx.dataset.label}: ${formatarMoeda(ctx.parsed.y)}`,
          }
        }
      }
    }
  });
}

function atualizarChartEvolucao(evolucao) {
  if (!chartLine) { inicializarChartEvolucao(evolucao); return; }
  chartLine.data.labels = evolucao.labels;
  chartLine.data.datasets[0].data = evolucao.entradas;
  chartLine.data.datasets[1].data = evolucao.saidas;
  chartLine.data.datasets[2].data = evolucao.saldos;
  chartLine.update();
}

/* ── 3. Bar – Comparação Mensal ──────────────────────── */
function inicializarChartComparacao(evolucao) {
  const ctx = document.getElementById("chartComparacao").getContext("2d");

  if (chartBar) chartBar.destroy();

  chartBar = new Chart(ctx, {
    type: "bar",
    data: {
      labels: evolucao.labels,
      datasets: [
        {
          label: "Entradas",
          data: evolucao.entradas,
          backgroundColor: "rgba(22,163,74,.75)",
          borderColor: COR_ENTRADA,
          borderWidth: 1.5,
          borderRadius: 5,
          borderSkipped: false,
        },
        {
          label: "Saídas",
          data: evolucao.saidas,
          backgroundColor: "rgba(220,38,38,.75)",
          borderColor: COR_SAIDA,
          borderWidth: 1.5,
          borderRadius: 5,
          borderSkipped: false,
        },
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      interaction: { mode: "index", intersect: false },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 11 } }
        },
        y: {
          grid: { color: "#f0f0f0" },
          ticks: {
            font: { size: 11 },
            callback: v => "R$\u00A0" + (v >= 1000 ? (v/1000).toFixed(1) + "k" : v),
          }
        }
      },
      plugins: {
        legend: {
          position: "top",
          align: "end",
          labels: {
            boxWidth: 12,
            boxHeight: 12,
            borderRadius: 3,
            padding: 12,
            font: { size: 11 },
          }
        },
        tooltip: {
          backgroundColor: "#111",
          titleColor: "#fff",
          bodyColor: "rgba(255,255,255,.7)",
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: ctx => ` ${ctx.dataset.label}: ${formatarMoeda(ctx.parsed.y)}`,
          }
        }
      }
    }
  });
}

function atualizarChartComparacao(evolucao) {
  if (!chartBar) { inicializarChartComparacao(evolucao); return; }
  chartBar.data.labels = evolucao.labels;
  chartBar.data.datasets[0].data = evolucao.entradas;
  chartBar.data.datasets[1].data = evolucao.saidas;
  chartBar.update();
}

/* ── Ponto de entrada para todos os gráficos ─────────── */
function renderizarGraficos(movs) {
  const gastos   = calcularGastosPorCategoria(movs);
  const evolucao = calcularEvolucaoMensal(movs, 6);

  // Donut – apenas se houver dados de gastos
  if (Object.keys(gastos).length > 0) {
    atualizarChartCategorias(gastos);
  } else {
    atualizarChartCategorias({ "Sem dados": 1 });
  }

  atualizarChartEvolucao(evolucao);
  atualizarChartComparacao(evolucao);
}
