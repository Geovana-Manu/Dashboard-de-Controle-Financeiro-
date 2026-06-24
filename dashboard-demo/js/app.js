/**
 * app.js · Orquestrador principal do Dashboard Financeiro
 * ─────────────────────────────────────────────────────────
 * Responsável por:
 *  - Inicializar a aplicação
 *  - Gerenciar a tabela de movimentações (filtro, sort, paginação)
 *  - Escutar o evento de atualização de dados
 *  - Controlar o botão de refresh e loading overlay
 */

/* ── Configurações da tabela ─────────────────────────── */
const ITENS_POR_PAGINA = 10;

/* ── Estado global ───────────────────────────────────── */
let _todasMovs    = [];   // lista completa de movimentações
let _movsFiltr    = [];   // lista após filtros/busca
let _paginaAtual  = 1;
let _sortCol      = "data";
let _sortDir      = "desc"; // "asc" | "desc"

/* ── Utilidades ──────────────────────────────────────── */

/**
 * Converte "DD/MM/AAAA" em objeto Date para comparação.
 */
function parseDateBR(str) {
  const p = (str || "").split("/");
  if (p.length < 3) return new Date(0);
  return new Date(parseInt(p[2]), parseInt(p[1]) - 1, parseInt(p[0]));
}

/* ── Header: data atual ──────────────────────────────── */
function renderizarData() {
  const agora = new Date();
  const str = agora.toLocaleDateString("pt-BR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
  document.getElementById("headerDate").textContent =
    str.charAt(0).toUpperCase() + str.slice(1);
}

/* ── Loading overlay ─────────────────────────────────── */
function mostrarLoading(show) {
  const el = document.getElementById("loadingOverlay");
  if (show) {
    el.classList.remove("hidden");
  } else {
    el.classList.add("hidden");
    setTimeout(() => { el.style.display = "none"; }, 300);
  }
}

/* ── Tabela ──────────────────────────────────────────── */

/**
 * Renderiza o corpo da tabela para a página atual.
 */
function renderizarTabela() {
  const tbody = document.getElementById("movTableBody");
  const empty = document.getElementById("tableEmpty");
  const count = document.getElementById("tableCount");

  // Ordena
  const sorted = [..._movsFiltr].sort((a, b) => {
    let va, vb;
    if (_sortCol === "data") {
      va = parseDateBR(a.data).getTime();
      vb = parseDateBR(b.data).getTime();
    } else if (_sortCol === "valor") {
      va = a.valor; vb = b.valor;
    } else {
      va = (a[_sortCol] || "").toLowerCase();
      vb = (b[_sortCol] || "").toLowerCase();
    }
    if (va < vb) return _sortDir === "asc" ? -1 : 1;
    if (va > vb) return _sortDir === "asc" ? 1 : -1;
    return 0;
  });

  const total = sorted.length;
  count.textContent = `${total} registro${total !== 1 ? "s" : ""}`;

  if (total === 0) {
    tbody.innerHTML = "";
    empty.style.display = "flex";
    document.getElementById("pagination").innerHTML = "";
    return;
  }
  empty.style.display = "none";

  // Paginação
  const totalPaginas = Math.max(1, Math.ceil(total / ITENS_POR_PAGINA));
  if (_paginaAtual > totalPaginas) _paginaAtual = totalPaginas;

  const inicio = (_paginaAtual - 1) * ITENS_POR_PAGINA;
  const pagina = sorted.slice(inicio, inicio + ITENS_POR_PAGINA);

  tbody.innerHTML = pagina.map(m => {
    const isEnt = m.tipo === "Entrada";
    const sinal = isEnt ? "+" : "−";
    return `
      <tr>
        <td class="td-date">${escHtml(m.data)}</td>
        <td class="td-desc" title="${escHtml(m.descricao)}">${escHtml(m.descricao)}</td>
        <td class="td-cat"><span class="cat-pill">${escHtml(m.categoria)}</span></td>
        <td>
          <span class="tipo-pill ${isEnt ? 'tipo-entrada' : 'tipo-saida'}">
            ${escHtml(m.tipo)}
          </span>
        </td>
        <td class="td-valor ${isEnt ? 'entrada' : 'saida'}">
          ${sinal} ${formatarMoeda(m.valor)}
        </td>
      </tr>`;
  }).join("");

  renderizarPaginacao(totalPaginas);
}

/**
 * Escapa HTML para evitar XSS.
 */
function escHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Renderiza os botões de paginação.
 */
function renderizarPaginacao(totalPaginas) {
  const el = document.getElementById("pagination");
  if (totalPaginas <= 1) { el.innerHTML = ""; return; }

  const criarBtn = (label, page, ativo, desabilitado) => {
    const btn = document.createElement("button");
    btn.className = `page-btn${ativo ? " active" : ""}`;
    btn.textContent = label;
    btn.disabled = desabilitado;
    btn.addEventListener("click", () => {
      _paginaAtual = page;
      renderizarTabela();
    });
    return btn;
  };

  el.innerHTML = "";
  el.appendChild(criarBtn("‹", _paginaAtual - 1, false, _paginaAtual === 1));

  // Janela de páginas
  const JANELA = 2;
  let inicio = Math.max(1, _paginaAtual - JANELA);
  let fim     = Math.min(totalPaginas, _paginaAtual + JANELA);

  if (inicio > 1) {
    el.appendChild(criarBtn("1", 1, false, false));
    if (inicio > 2) el.appendChild(Object.assign(document.createElement("span"), { textContent: "…", className: "page-btn", style: "cursor:default;border:none;background:none;color:#999" }));
  }

  for (let p = inicio; p <= fim; p++) {
    el.appendChild(criarBtn(p, p, p === _paginaAtual, false));
  }

  if (fim < totalPaginas) {
    if (fim < totalPaginas - 1) el.appendChild(Object.assign(document.createElement("span"), { textContent: "…", className: "page-btn", style: "cursor:default;border:none;background:none;color:#999" }));
    el.appendChild(criarBtn(totalPaginas, totalPaginas, false, false));
  }

  el.appendChild(criarBtn("›", _paginaAtual + 1, false, _paginaAtual === totalPaginas));
}

/* ── Select de categorias dinâmico ───────────────────── */

/**
 * Reconstrói o <select id="filterCategoria"> com as categorias
 * encontradas nos dados, ordenadas alfabeticamente.
 * Preserva a seleção atual se a categoria ainda existir.
 * Novas categorias adicionadas na planilha aparecem automaticamente.
 *
 * @param {Object[]} movs  Lista completa de movimentações
 */
function atualizarSelectCategorias(movs) {
  const select = document.getElementById("filterCategoria");
  const valorAtual = select.value; // preserva seleção

  // Coleta categorias únicas presentes nos dados
  const categorias = [...new Set(movs.map(m => m.categoria).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, "pt-BR"));

  // Reconstrói opções: primeiro a opção "todas", depois as categorias
  select.innerHTML =
    '<option value="">Todas as categorias</option>' +
    categorias.map(c => `<option value="${escHtml(c)}">${escHtml(c)}</option>`).join("");

  // Restaura seleção anterior se ainda válida
  if (valorAtual && categorias.includes(valorAtual)) {
    select.value = valorAtual;
  }
}

/* ── Filtros e busca ─────────────────────────────────── */
function aplicarFiltros() {
  const busca  = (document.getElementById("searchInput").value || "").toLowerCase().trim();
  const tipo   = document.getElementById("filterTipo").value;
  const categ  = document.getElementById("filterCategoria").value;

  _movsFiltr = _todasMovs.filter(m => {
    if (tipo   && m.tipo      !== tipo)  return false;
    if (categ  && m.categoria !== categ) return false;
    if (busca) {
      const texto = `${m.data} ${m.descricao} ${m.categoria} ${m.tipo}`.toLowerCase();
      if (!texto.includes(busca)) return false;
    }
    return true;
  });

  _paginaAtual = 1;
  renderizarTabela();
}

/* ── Ordenação ───────────────────────────────────────── */
function configurarOrdenacao() {
  document.querySelectorAll(".mov-table th.sortable").forEach(th => {
    th.addEventListener("click", () => {
      const col = th.dataset.col;
      if (_sortCol === col) {
        _sortDir = _sortDir === "asc" ? "desc" : "asc";
      } else {
        _sortCol = col;
        _sortDir = "asc";
      }
      // Atualiza classes visuais
      document.querySelectorAll(".mov-table th.sortable").forEach(h => {
        h.classList.remove("sort-asc", "sort-desc");
      });
      th.classList.add(_sortDir === "asc" ? "sort-asc" : "sort-desc");
      renderizarTabela();
    });
  });
}

/* ── Evento de dados atualizados ─────────────────────── */
document.addEventListener("dadosAtualizados", e => {
  const { movimentacoes, meta } = e.detail;
  _todasMovs   = movimentacoes;
  _movsFiltr   = [...movimentacoes];
  _paginaAtual = 1;

  atualizarKPIs(movimentacoes, meta);
  renderizarGraficos(movimentacoes);
  atualizarSelectCategorias(movimentacoes); // reconstrói select com categorias reais
  aplicarFiltros();

  // Footer: última atualização
  document.getElementById("footerUpdate").textContent =
    "Atualizado às " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

  mostrarLoading(false);

  const btn = document.getElementById("btnRefresh");
  btn.classList.remove("spinning");
  btn.disabled = false;
});

/* ── Botão de atualização ────────────────────────────── */
function configurarBotaoRefresh() {
  document.getElementById("btnRefresh").addEventListener("click", async () => {
    const btn = document.getElementById("btnRefresh");
    btn.classList.add("spinning");
    btn.disabled = true;

    document.getElementById("loadingOverlay").style.display = "flex";
    document.getElementById("loadingOverlay").classList.remove("hidden");

    try {
      await atualizarDashboard();
    } catch (err) {
      console.error("[App] Erro ao atualizar:", err);
      mostrarLoading(false);
      btn.classList.remove("spinning");
      btn.disabled = false;
      alert(`Erro ao carregar dados:\n${err.message}`);
    }
  });
}

/* ── Bootstrap ───────────────────────────────────────── */
async function inicializar() {
  renderizarData();
  configurarOrdenacao();
  configurarBotaoRefresh();

  // Filtros
  document.getElementById("searchInput").addEventListener("input",
    _debounce(aplicarFiltros, 220));
  document.getElementById("filterTipo").addEventListener("change", aplicarFiltros);
  document.getElementById("filterCategoria").addEventListener("change", aplicarFiltros);

  // Carregar dados iniciais
  try {
    await atualizarDashboard();
  } catch (err) {
    console.error("[App] Erro inicial:", err);
    mostrarLoading(false);
    document.getElementById("btnRefresh").classList.remove("spinning");
    document.getElementById("btnRefresh").disabled = false;
  }
}

/**
 * Debounce simples para a busca.
 */
function _debounce(fn, ms) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

// Inicia quando o DOM estiver pronto
document.addEventListener("DOMContentLoaded", inicializar);
