// Passos do projeto final. "auto" confere sozinho no aplicativo; sem "auto", você marca.
export const passos = [
  { id: 'cadastro', titulo: '1. Cadastro', texto: 'Cadastre pelo menos 3 itens, com estoque mínimo e fornecedor.', auto: d => d.itens.length >= 3 },
  { id: 'entradas', titulo: '2. Entradas', texto: 'Registre uma entrada para 2 itens diferentes.', auto: d => new Set(d.movs.filter(m => m.tipo === 'Entrada').map(m => m.codigo)).size >= 2 },
  { id: 'saidas', titulo: '3. Saídas e requisições', texto: 'Registre uma saída informando o número da requisição. Tente também retirar mais do que há: o sistema deve recusar.', auto: d => d.movs.some(m => m.tipo === 'Saída' && m.doc) },
  { id: 'alerta', titulo: '4. Alerta de mínimo', texto: 'Deixe algum item com saldo igual ou abaixo do mínimo e veja o alerta no painel.', auto: (d, saldo, situacao) => d.itens.some(i => d.movs.some(m => m.codigo === i.codigo) && situacao(saldo(d, i.codigo), i.minimo) !== 'OK') },
  { id: 'excel', titulo: '5. Reproduza no Excel', texto: 'Monte as abas Cadastro, Movimentos e Painel usando o roteiro abaixo.' },
  { id: 'conferir', titulo: '6. Inventário', texto: 'Exporte o CSV, conte (ou simule a contagem) e calcule a divergência de cada item.' },
];

export const roteiro = `
<h3>Aba "Cadastro" (transforme em Tabela: tbItens)</h3>
<p>Colunas: Código, Descrição, Unidade, Mínimo, Fornecedor, Entradas, Saídas, Saldo, Status.</p>
<pre><code>Entradas: =SOMASES(tbMov[Qtd];tbMov[Código];[@Código];tbMov[Tipo];"Entrada")
Saídas:   =SOMASES(tbMov[Qtd];tbMov[Código];[@Código];tbMov[Tipo];"Saída")
Saldo:    =[@Entradas]-[@Saídas]
Status:   =SE([@Saldo]&lt;=0;"ZERADO";SE([@Saldo]&lt;=[@Mínimo];"REPOR";"OK"))</code></pre>
<h3>Aba "Movimentos" (Tabela: tbMov)</h3>
<p>Colunas: Data, Código, Descrição, Tipo, Qtd, Documento.</p>
<pre><code>Descrição: =SEERRO(ÍNDICE(tbItens[Descrição];CORRESP([@Código];tbItens[Código];0));"Não cadastrado")</code></pre>
<p>Validação: Código = Lista apontando para os códigos do cadastro; Tipo = lista <code>Entrada;Saída</code>; Qtd = número maior que 0; Código sem repetição no cadastro com <code>=CONT.SE($A:$A;A2)=1</code>.</p>
<h3>Aba "Painel"</h3>
<pre><code>Itens cadastrados: =CONT.VALORES(tbItens[Código])
Itens a repor:     =CONT.SE(tbItens[Status];"REPOR")+CONT.SE(tbItens[Status];"ZERADO")
Lista de compra:   =FILTRO(tbItens[Descrição];tbItens[Status]&lt;&gt;"OK";"Nada a repor")</code></pre>
<p class="compat">FILTRO exige Microsoft 365 ou Excel 2021+. Em versões antigas, filtre a Tabela pela coluna Status.</p>
<p>Finalize com formatação condicional na coluna Status e um gráfico de barras do saldo.</p>
<h3>Inventário</h3>
<pre><code>Divergência: =Contagem-Saldo
Situação:    =SE(Divergência=0;"Confere";SE(Divergência&gt;0;"Sobra";"Falta"))</code></pre>`;
