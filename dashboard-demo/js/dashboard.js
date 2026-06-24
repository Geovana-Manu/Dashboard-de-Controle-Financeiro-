/**
 * dashboard.js · Cálculos financeiros e atualização dos KPIs
 * ─────────────────────────────────────────────────────────────
 */

/* ── Helpers de data ─────────────────────────────────── */

/**
 * Retorna { mes, ano } da data atual.
 */
function mesAtual() {
  const agora = new Date();
  return { mes: agora.getMonth() + 1, ano: agora.getFullYear() };
}

/**
 * Verifica se uma string DD/MM/AAAA pertence ao mês/ano informados.
 * @param {string} dataStr
 * @param {number} mes
 * @param {number} ano
 */
function ehMesAno(dataStr, mes, ano) {
  const partes = dataStr.split("/");
  if (partes.length < 3) return false;
  return parseInt(partes[1], 10) === mes && parseInt(partes[2], 10) === ano;
}

/* ── Funções de cálculo ──────────────────────────────── */

/**
 * Somatório de entradas do período informado (ou de todos os dados).
 * @param {Object[]} movs     Lista de movimentações normalizadas
 * @param {number}  [mes]     Mês (1-12); omitir para considerar todos
 * @param {number}  [ano]
 * @returns {number}
 */
function calcularTotalEntradas(movs, mes, ano) {
  return movs
    .filter(m => m.tipo === "Entrada" && (mes === undefined || ehMesAno(m.data, mes, ano)))
    .reduce((acc, m) => acc + m.valor, 0);
}

/**
 * Somatório de saídas do período informado (ou de todos os dados).
 */
function calcularTotalSaidas(movs, mes, ano) {
  return movs
    .filter(m => m.tipo === "Saída" && (mes === undefined || ehMesAno(m.data, mes, ano)))
    .reduce((acc, m) => acc + m.valor, 0);
}

/**
 * Saldo atual: entradas totais − saídas totais.
 */
function calcularSaldoAtual(movs) {
  return calcularTotalEntradas(movs) - calcularTotalSaidas(movs);
}

/**
 * Economia do mês = entradas do mês − saídas do mês.
 */
function calcularEconomiaMes(movs) {
  const { mes, ano } = mesAtual();
  const entradas = calcularTotalEntradas(movs, mes, ano);
  const saidas   = calcularTotalSaidas(movs, mes, ano);
  return entradas - saidas;
}

/**
 * Percentual de atingimento da meta (0–100+).
 * @param {number} economia
 * @param {number} meta
 * @returns {number}
 */
function calcularPercentualMeta(economia, meta) {
  if (!meta || meta === 0) return 0;
  return (economia / meta) * 100;
}

/**
 * Agrupa saídas por categoria no mês corrente.
 * @param {Object[]} movs
 * @returns {{ [categoria: string]: number }}
 */
function calcularGastosPorCategoria(movs) {
  const { mes, ano } = mesAtual();
  const totais = {};
  movs.forEach(m => {
    if (m.tipo === "Saída" && ehMesAno(m.data, mes, ano)) {
      totais[m.categoria] = (totais[m.categoria] || 0) + m.valor;
    }
  });
  return totais;
}

/**
 * Gera dados dos últimos N meses para gráficos de evolução e comparação.
 * @param {Object[]} movs
 * @param {number}   [nMeses=6]
 * @returns {{ labels: string[], entradas: number[], saidas: number[], saldos: number[] }}
 */
function calcularEvolucaoMensal(movs, nMeses = 6) {
  const labels   = [];
  const entradas = [];
  const saidas   = [];
  const saldos   = [];

  const hoje  = new Date();
  let saldoAcum = 0;

  // Calcula saldo acumulado até o início do período
  const dataInicio = new Date(hoje.getFullYear(), hoje.getMonth() - nMeses + 1, 1);
  movs.forEach(m => {
    const partes = m.data.split("/");
    if (partes.length < 3) return;
    const d = new Date(parseInt(partes[2]), parseInt(partes[1]) - 1, parseInt(partes[0]));
    if (d < dataInicio) {
      saldoAcum += m.tipo === "Entrada" ? m.valor : -m.valor;
    }
  });

  for (let i = nMeses - 1; i >= 0; i--) {
    const data = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    const mes  = data.getMonth() + 1;
    const ano  = data.getFullYear();

    const ent = calcularTotalEntradas(movs, mes, ano);
    const sai = calcularTotalSaidas(movs, mes, ano);
    saldoAcum += ent - sai;

    labels.push(
      data.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" })
          .replace(". ", "/")
    );
    entradas.push(ent);
    saidas.push(sai);
    saldos.push(saldoAcum);
  }

  return { labels, entradas, saidas, saldos };
}

/* ── Formatação ──────────────────────────────────────── */

/**
 * Formata número como moeda BRL: R$ 1.234,56
 */
function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/* ── Atualização dos KPI cards ───────────────────────── */

/**
 * Aplica os indicadores calculados aos elementos do DOM.
 * @param {Object[]} movs
 * @param {number}   meta  Meta de economia mensal em R$
 */
function atualizarKPIs(movs, meta) {
  const { mes, ano } = mesAtual();

  const saldo      = calcularSaldoAtual(movs);
  const entradas   = calcularTotalEntradas(movs, mes, ano);
  const saidas     = calcularTotalSaidas(movs, mes, ano);
  const economia   = calcularEconomiaMes(movs);
  const pctMeta    = calcularPercentualMeta(economia, meta);

  // Saldo
  const elSaldo = document.getElementById("valSaldo");
  elSaldo.textContent = formatarMoeda(saldo);
  elSaldo.className = "card-value " + (saldo >= 0 ? "positive" : "negative");
  document.getElementById("badgeSaldo").textContent =
    saldo >= 0 ? `↑ Positivo` : `↓ Negativo`;
  document.getElementById("badgeSaldo").className =
    "card-badge " + (saldo >= 0 ? "positive" : "negative");

  // Entradas
  document.getElementById("valEntradas").textContent = formatarMoeda(entradas);

  // Saídas
  document.getElementById("valSaidas").textContent = formatarMoeda(saidas);

  // Economia
  const elEcon = document.getElementById("valEconomia");
  elEcon.textContent = formatarMoeda(economia);
  elEcon.className = "card-value " + (economia >= 0 ? "positive" : "negative");
  document.getElementById("badgeEconomia").textContent =
    economia >= 0 ? `↑ Economizando` : `↓ Déficit`;
  document.getElementById("badgeEconomia").className =
    "card-badge " + (economia >= 0 ? "positive" : "negative");

  // Meta
  const pctClamped = Math.min(pctMeta, 100);
  document.getElementById("valMeta").textContent = `${Math.round(pctMeta)}%`;
  const bar = document.getElementById("progressMeta");
  bar.style.width = `${pctClamped}%`;
  bar.classList.toggle("over-meta", pctMeta > 100);
  document.getElementById("labelEconomiaAtual").textContent = formatarMoeda(economia);
  document.getElementById("labelMetaValor").textContent = `Meta: ${formatarMoeda(meta)}`;
}
