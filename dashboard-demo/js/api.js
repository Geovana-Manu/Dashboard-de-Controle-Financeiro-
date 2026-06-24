/**
 * api.js · Dados de demonstração (versão portfólio)
 * ─────────────────────────────────────────────────
 * Esta versão usa exclusivamente dados fictícios.
 * O projeto original conecta a uma planilha Google Sheets via API.
 */

const META_MENSAL = 800;

/* ── Dados fictícios de demonstração ──────────────────── */
const DEMO_DATA = [
  ["Nome","Categoria","Data","Fixo","Forma de Pagamento","Observação","Tipo","Valor"],

  // Junho 2026
  ["Salário",              "Salário",       "02/06/2026","Sim","Transferência","","Entrada","7200"],
  ["Freelance UX",         "Freelancer",    "05/06/2026","Não","Transferência","","Entrada","1800"],
  ["Dividendos",           "Investimentos", "10/06/2026","Não","Transferência","","Entrada","430"],
  ["Cashback cartão",      "Extra",         "15/06/2026","Não","Crédito","","Entrada","85"],
  ["Aluguel",              "Moradia",       "01/06/2026","Sim","Débito","","Saída","1950"],
  ["Condomínio",           "Moradia",       "05/06/2026","Sim","Débito","","Saída","380"],
  ["Supermercado",         "Mercado",       "03/06/2026","Não","Crédito","","Saída","410"],
  ["Feira livre",          "Mercado",       "14/06/2026","Não","Dinheiro","","Saída","95"],
  ["Padaria",              "Mercado",       "21/06/2026","Não","Débito","","Saída","48"],
  ["iFood",                "Delivery",      "06/06/2026","Não","App","","Saída","89"],
  ["iFood",                "Delivery",      "13/06/2026","Não","App","","Saída","62"],
  ["Restaurante",          "Delivery",      "19/06/2026","Não","Crédito","Jantar","Saída","145"],
  ["Uber",                 "Transporte",    "04/06/2026","Não","App","","Saída","38"],
  ["Gasolina",             "Transporte",    "11/06/2026","Não","Débito","","Saída","190"],
  ["Estacionamento",       "Transporte",    "24/06/2026","Não","Dinheiro","","Saída","25"],
  ["Academia",             "Saúde",         "01/06/2026","Sim","Débito","Mensalidade","Saída","130"],
  ["Farmácia",             "Saúde",         "16/06/2026","Não","Débito","","Saída","67"],
  ["Consulta médica",      "Saúde",         "23/06/2026","Não","Crédito","","Saída","220"],
  ["Netflix",              "Assinaturas",   "08/06/2026","Sim","Crédito","","Saída","55"],
  ["Spotify",              "Assinaturas",   "08/06/2026","Sim","Crédito","","Saída","22"],
  ["Adobe CC",             "Assinaturas",   "10/06/2026","Sim","Crédito","","Saída","119"],
  ["Curso React",          "Educação",      "12/06/2026","Não","Crédito","","Saída","197"],
  ["Livros técnicos",      "Educação",      "26/06/2026","Não","Crédito","","Saída","89"],
  ["Presente aniversário", "Lazer",         "17/06/2026","Não","Crédito","","Saída","150"],
  ["Cinema",               "Lazer",         "20/06/2026","Não","Crédito","","Saída","72"],
  ["Roupas",               "Compras",       "22/06/2026","Não","Crédito","","Saída","280"],
  ["Aporte CDB",           "Investimentos", "25/06/2026","Sim","Transferência","","Saída","500"],
  ["Energia elétrica",     "Contas",        "07/06/2026","Sim","Débito","","Saída","145"],
  ["Internet",             "Contas",        "09/06/2026","Sim","Débito","","Saída","109"],
  ["Celular",              "Contas",        "09/06/2026","Sim","Débito","","Saída","60"],

  // Maio 2026
  ["Salário",              "Salário",       "02/05/2026","Sim","Transferência","","Entrada","7200"],
  ["Freelance design",     "Freelancer",    "08/05/2026","Não","Transferência","","Entrada","2200"],
  ["Dividendos",           "Investimentos", "10/05/2026","Não","Transferência","","Entrada","395"],
  ["Venda de curso",       "Extra",         "20/05/2026","Não","Transferência","","Entrada","600"],
  ["Aluguel",              "Moradia",       "01/05/2026","Sim","Débito","","Saída","1950"],
  ["Condomínio",           "Moradia",       "05/05/2026","Sim","Débito","","Saída","380"],
  ["Supermercado",         "Mercado",       "04/05/2026","Não","Crédito","","Saída","375"],
  ["Feira livre",          "Mercado",       "10/05/2026","Não","Dinheiro","","Saída","88"],
  ["iFood",                "Delivery",      "07/05/2026","Não","App","","Saída","75"],
  ["Restaurante",          "Delivery",      "15/05/2026","Não","Crédito","Almoço","Saída","98"],
  ["iFood",                "Delivery",      "25/05/2026","Não","App","","Saída","54"],
  ["Uber",                 "Transporte",    "03/05/2026","Não","App","","Saída","45"],
  ["Gasolina",             "Transporte",    "18/05/2026","Não","Débito","","Saída","175"],
  ["Academia",             "Saúde",         "01/05/2026","Sim","Débito","","Saída","130"],
  ["Farmácia",             "Saúde",         "22/05/2026","Não","Débito","","Saída","52"],
  ["Netflix",              "Assinaturas",   "08/05/2026","Sim","Crédito","","Saída","55"],
  ["Spotify",              "Assinaturas",   "08/05/2026","Sim","Crédito","","Saída","22"],
  ["Adobe CC",             "Assinaturas",   "10/05/2026","Sim","Crédito","","Saída","119"],
  ["Workshop IA",          "Educação",      "14/05/2026","Não","Crédito","","Saída","249"],
  ["Cinema",               "Lazer",         "17/05/2026","Não","Crédito","","Saída","65"],
  ["Bar / saída",          "Lazer",         "24/05/2026","Não","Crédito","","Saída","110"],
  ["Compras online",       "Compras",       "19/05/2026","Não","Crédito","","Saída","320"],
  ["Aporte CDB",           "Investimentos", "25/05/2026","Sim","Transferência","","Saída","500"],
  ["Energia elétrica",     "Contas",        "07/05/2026","Sim","Débito","","Saída","138"],
  ["Internet",             "Contas",        "09/05/2026","Sim","Débito","","Saída","109"],
  ["Celular",              "Contas",        "09/05/2026","Sim","Débito","","Saída","60"],

  // Abril 2026
  ["Salário",              "Salário",       "02/04/2026","Sim","Transferência","","Entrada","7200"],
  ["Freelance dev",        "Freelancer",    "11/04/2026","Não","Transferência","","Entrada","1500"],
  ["Dividendos",           "Investimentos", "10/04/2026","Não","Transferência","","Entrada","360"],
  ["Aluguel",              "Moradia",       "01/04/2026","Sim","Débito","","Saída","1950"],
  ["Condomínio",           "Moradia",       "05/04/2026","Sim","Débito","","Saída","380"],
  ["Supermercado",         "Mercado",       "05/04/2026","Não","Crédito","","Saída","420"],
  ["Feira livre",          "Mercado",       "12/04/2026","Não","Dinheiro","","Saída","102"],
  ["iFood",                "Delivery",      "09/04/2026","Não","App","","Saída","68"],
  ["Restaurante",          "Delivery",      "20/04/2026","Não","Crédito","","Saída","125"],
  ["Gasolina",             "Transporte",    "15/04/2026","Não","Débito","","Saída","182"],
  ["Uber",                 "Transporte",    "07/04/2026","Não","App","","Saída","32"],
  ["Academia",             "Saúde",         "01/04/2026","Sim","Débito","","Saída","130"],
  ["Consulta",             "Saúde",         "18/04/2026","Não","Crédito","","Saída","180"],
  ["Netflix",              "Assinaturas",   "08/04/2026","Sim","Crédito","","Saída","55"],
  ["Spotify",              "Assinaturas",   "08/04/2026","Sim","Crédito","","Saída","22"],
  ["Adobe CC",             "Assinaturas",   "10/04/2026","Sim","Crédito","","Saída","119"],
  ["Livros",               "Educação",      "13/04/2026","Não","Crédito","","Saída","120"],
  ["Lazer / passeio",      "Lazer",         "19/04/2026","Não","Crédito","","Saída","200"],
  ["Roupas",               "Compras",       "23/04/2026","Não","Crédito","","Saída","350"],
  ["Aporte CDB",           "Investimentos", "25/04/2026","Sim","Transferência","","Saída","500"],
  ["Energia elétrica",     "Contas",        "07/04/2026","Sim","Débito","","Saída","151"],
  ["Internet",             "Contas",        "09/04/2026","Sim","Débito","","Saída","109"],
  ["Celular",              "Contas",        "09/04/2026","Sim","Débito","","Saída","60"],

  // Março 2026
  ["Salário",              "Salário",       "03/03/2026","Sim","Transferência","","Entrada","7200"],
  ["Freelance UX",         "Freelancer",    "14/03/2026","Não","Transferência","","Entrada","900"],
  ["Dividendos",           "Investimentos", "10/03/2026","Não","Transferência","","Entrada","315"],
  ["Aluguel",              "Moradia",       "01/03/2026","Sim","Débito","","Saída","1950"],
  ["Condomínio",           "Moradia",       "05/03/2026","Sim","Débito","","Saída","380"],
  ["Supermercado",         "Mercado",       "06/03/2026","Não","Crédito","","Saída","388"],
  ["iFood",                "Delivery",      "11/03/2026","Não","App","","Saída","57"],
  ["Restaurante",          "Delivery",      "21/03/2026","Não","Crédito","","Saída","112"],
  ["Gasolina",             "Transporte",    "16/03/2026","Não","Débito","","Saída","165"],
  ["Academia",             "Saúde",         "01/03/2026","Sim","Débito","","Saída","130"],
  ["Netflix",              "Assinaturas",   "08/03/2026","Sim","Crédito","","Saída","55"],
  ["Spotify",              "Assinaturas",   "08/03/2026","Sim","Crédito","","Saída","22"],
  ["Adobe CC",             "Assinaturas",   "10/03/2026","Sim","Crédito","","Saída","119"],
  ["Curso TypeScript",     "Educação",      "17/03/2026","Não","Crédito","","Saída","149"],
  ["Cinema / lazer",       "Lazer",         "22/03/2026","Não","Crédito","","Saída","85"],
  ["Aporte CDB",           "Investimentos", "25/03/2026","Sim","Transferência","","Saída","500"],
  ["Energia elétrica",     "Contas",        "07/03/2026","Sim","Débito","","Saída","142"],
  ["Internet",             "Contas",        "09/03/2026","Sim","Débito","","Saída","109"],
  ["Celular",              "Contas",        "09/03/2026","Sim","Débito","","Saída","60"],

  // Fevereiro 2026
  ["Salário",              "Salário",       "03/02/2026","Sim","Transferência","","Entrada","7200"],
  ["Freelance",            "Freelancer",    "10/02/2026","Não","Transferência","","Entrada","1100"],
  ["Dividendos",           "Investimentos", "10/02/2026","Não","Transferência","","Entrada","280"],
  ["Aluguel",              "Moradia",       "01/02/2026","Sim","Débito","","Saída","1950"],
  ["Condomínio",           "Moradia",       "05/02/2026","Sim","Débito","","Saída","380"],
  ["Supermercado",         "Mercado",       "07/02/2026","Não","Crédito","","Saída","362"],
  ["iFood",                "Delivery",      "14/02/2026","Não","App","","Saída","95"],
  ["Gasolina",             "Transporte",    "13/02/2026","Não","Débito","","Saída","158"],
  ["Academia",             "Saúde",         "01/02/2026","Sim","Débito","","Saída","130"],
  ["Netflix",              "Assinaturas",   "08/02/2026","Sim","Crédito","","Saída","55"],
  ["Spotify",              "Assinaturas",   "08/02/2026","Sim","Crédito","","Saída","22"],
  ["Adobe CC",             "Assinaturas",   "10/02/2026","Sim","Crédito","","Saída","119"],
  ["Jantar Dia dos Namorados","Lazer",      "14/02/2026","Não","Crédito","","Saída","230"],
  ["Aporte CDB",           "Investimentos", "25/02/2026","Sim","Transferência","","Saída","500"],
  ["Energia elétrica",     "Contas",        "07/02/2026","Sim","Débito","","Saída","128"],
  ["Internet",             "Contas",        "09/02/2026","Sim","Débito","","Saída","109"],
  ["Celular",              "Contas",        "09/02/2026","Sim","Débito","","Saída","60"],

  // Janeiro 2026
  ["Salário",              "Salário",       "03/01/2026","Sim","Transferência","","Entrada","7200"],
  ["13º salário",          "Salário",       "05/01/2026","Sim","Transferência","Parcela","Entrada","3600"],
  ["Dividendos",           "Investimentos", "10/01/2026","Não","Transferência","","Entrada","250"],
  ["Aluguel",              "Moradia",       "05/01/2026","Sim","Débito","","Saída","1950"],
  ["Condomínio",           "Moradia",       "05/01/2026","Sim","Débito","","Saída","380"],
  ["Supermercado",         "Mercado",       "08/01/2026","Não","Crédito","","Saída","445"],
  ["iFood",                "Delivery",      "12/01/2026","Não","App","","Saída","72"],
  ["Gasolina",             "Transporte",    "15/01/2026","Não","Débito","","Saída","172"],
  ["Academia",             "Saúde",         "02/01/2026","Sim","Débito","","Saída","130"],
  ["Netflix",              "Assinaturas",   "08/01/2026","Sim","Crédito","","Saída","55"],
  ["Spotify",              "Assinaturas",   "08/01/2026","Sim","Crédito","","Saída","22"],
  ["Adobe CC",             "Assinaturas",   "10/01/2026","Sim","Crédito","","Saída","119"],
  ["Viagem Réveillon",     "Lazer",         "03/01/2026","Não","Crédito","","Saída","850"],
  ["Aporte CDB",           "Investimentos", "25/01/2026","Sim","Transferência","","Saída","500"],
  ["Energia elétrica",     "Contas",        "07/01/2026","Sim","Débito","","Saída","135"],
  ["Internet",             "Contas",        "09/01/2026","Sim","Débito","","Saída","109"],
  ["Celular",              "Contas",        "09/01/2026","Sim","Débito","","Saída","60"],
];

/* ── Helpers ───────────────────────────────────────────── */
const MAPA_COLUNAS = {
  descricao: ["nome","descricao","description","title","titulo"],
  categoria: ["categoria","category","cat"],
  data:      ["data","date","dt"],
  tipo:      ["tipo","type","movimentacao","natureza"],
  valor:     ["valor","value","amount","quantia","preco","preço"],
};

function normalizarCabecalho(str) {
  return String(str).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g,"");
}

function resolverIndicesColunas(headers) {
  const normalizados = headers.map(normalizarCabecalho);
  const indices = {};
  for (const [campo, aliases] of Object.entries(MAPA_COLUNAS)) {
    const idx = normalizados.findIndex(h => aliases.includes(h));
    if (idx === -1) throw new Error(`Coluna não encontrada: "${campo}"`);
    indices[campo] = idx;
  }
  return indices;
}

async function carregarDados() {
  return DEMO_DATA;
}

function normalizarMovimentacao(row, indices) {
  const pegar = campo => String(row[indices[campo]] ?? "").trim();
  const valorTexto = pegar("valor");
  const valor = Math.abs(parseFloat(
    valorTexto.includes(",") ? valorTexto.replace(/\./g,"").replace(",",".") : valorTexto
  ) || 0);

  let dataStr = pegar("data");
  if (/^\d{4}-\d{2}-\d{2}/.test(dataStr)) {
    const [y,m,d] = dataStr.split("T")[0].split("-");
    dataStr = `${d}/${m}/${y}`;
  }

  const tipoRaw = normalizarCabecalho(pegar("tipo"));
  let tipo = "Saída";
  if (["entrada","receita","income","credit","credito"].includes(tipoRaw)) tipo = "Entrada";

  return {
    data: dataStr,
    descricao: pegar("descricao") || "Sem descrição",
    categoria: pegar("categoria") || "Outros",
    tipo,
    valor,
  };
}

async function carregarMovimentacoes() {
  const todas = await carregarDados();
  if (todas.length === 0) return [];
  const cabecalhos = todas[0];
  const linhasDados = todas.slice(1);
  const indices = resolverIndicesColunas(cabecalhos);
  return linhasDados
    .filter(row => row.some(cell => String(cell).trim() !== ""))
    .map(row => normalizarMovimentacao(row, indices))
    .filter(m => m.valor > 0 && m.data);
}

async function atualizarDashboard() {
  const movimentacoes = await carregarMovimentacoes();
  document.dispatchEvent(new CustomEvent("dadosAtualizados", {
    detail: { movimentacoes, meta: META_MENSAL }
  }));
}
