# Dashboard de Controle Financeiro

Dashboard web para acompanhamento de finanças pessoais, com visualização de gastos por categoria, evolução mensal e controle de metas de economia. Os dados vêm de uma planilha no Google Sheets, alimentada automaticamente via automação com Make (Integromat) e Notion.

---

## Funcionalidades

- **KPIs em tempo real** — saldo atual, entradas e saídas do mês, economia e progresso da meta
- **Gráficos interativos** — gastos por categoria (donut), evolução financeira dos últimos 6 meses (linha) e comparação mensal entradas vs. saídas (barras)
- **Tabela de movimentações** — com busca, filtros por tipo e categoria, ordenação por qualquer coluna e paginação
- **Leitura dinâmica de colunas** — o sistema detecta automaticamente os cabeçalhos da planilha, então a ordem das colunas não importa
- **Totalmente client-side** — HTML, CSS e JavaScript puro, sem frameworks, sem backend, sem build

---

## Como funciona a integração

Os dados chegam ao dashboard a partir de uma planilha no **Google Sheets**, mas o preenchimento dela é automático — eu não registro nada manualmente.

O fluxo de automação foi montado no **Make (ex-Integromat)**:

1. Quando eu adiciono uma nova transação no meu banco de dados do **Notion** (uma database com campos de descrição, categoria, valor, data e tipo), o Make detecta o novo registro via gatilho automático.
2. O Make então lê os dados desse registro e os escreve como uma nova linha na planilha do Google Sheets.
3. O dashboard consome essa planilha via **Google Sheets API (v4)** e renderiza tudo no navegador em tempo real ao clicar em "Atualizar".

Isso significa que meu fluxo real de uso é: abro o Notion no celular, lanço a transação, e o dashboard já reflete o dado sem nenhuma outra ação minha.

```
Notion (lançamento) → Make (automação) → Google Sheets (armazenamento) → Dashboard (visualização)
```

---

## Estrutura da planilha

A planilha pode ter as colunas em qualquer ordem. O sistema lê o cabeçalho da primeira linha e mapeia os campos automaticamente. As colunas obrigatórias são:

| Coluna | Descrição |
|---|---|
| `Nome` | Descrição da movimentação |
| `Categoria` | Ex: Alimentação, Transporte, Lazer… |
| `Data` | Formato `DD/MM/AAAA` ou `AAAA-MM-DD` |
| `Tipo` | `Entrada` ou `Saída` |
| `Valor` | Número decimal — `1500.00` ou `1500,00` |

Colunas extras (Fixo, Forma de Pagamento, Observação etc.) são ignoradas automaticamente.

---

## Como rodar localmente

1. Clone o repositório:
   ```bash
   git clone https://github.com/geovanadatsch/financial-dashboard.git
   ```

2. Abra a pasta `dashboard/` e edite o arquivo `js/api.js`:
   ```js
   const SHEET_ID = "seu_sheet_id_aqui";
   const API_KEY  = "sua_api_key_aqui";
   ```

3. Abra o `index.html` diretamente no navegador — não precisa de servidor.

> **Sem configurar a API**, o dashboard roda automaticamente com dados fictícios de demonstração.

---

## Tecnologias

- HTML5, CSS3, JavaScript (ES6+) — sem frameworks
- [Chart.js 4](https://www.chartjs.org/) — gráficos
- [Google Sheets API v4](https://developers.google.com/sheets/api) — fonte de dados
- [Make (Integromat)](https://www.make.com/) — automação Notion → Sheets
- Fontes: [DM Sans + DM Mono](https://fonts.google.com/) via Google Fonts

---

## Preview

> *<img width="1307" height="593" alt="image" src="https://github.com/user-attachments/assets/4305e6c2-91c4-4d65-b957-9586e0e9d22c" />*

---

Desenvolvido por [Geovana Datsch](https://github.com/Geovana-Manu)
