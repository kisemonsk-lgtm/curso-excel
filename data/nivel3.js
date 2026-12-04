// Nível 3 - Avançado.
const estoque = [
  ['Código', 'Item', 'Categoria', 'Saldo', 'Mínimo', 'Fornecedor'],
  ['P-01', 'Parafuso M8', 'Fixação', '180', '200', 'FixaBem'],
  ['E-01', 'Luva de raspa', 'EPI', '75', '30', 'Alfa EPI'],
  ['A-01', 'Disco de corte', 'Abrasivo', '14', '25', 'CorteSul'],
  ['E-02', 'Óculos de proteção', 'EPI', '22', '15', 'Alfa EPI'],
  ['P-02', 'Porca M8', 'Fixação', '640', '300', 'FixaBem'],
];
const movimentos = [
  ['Data', 'Tipo', 'Item', 'Qtd', 'Setor'],
  ['02/03/2026', 'Entrada', 'Luva de raspa', '100', 'Almoxarifado'],
  ['03/03/2026', 'Saída', 'Luva de raspa', '20', 'Manutenção'],
  ['05/03/2026', 'Saída', 'Disco de corte', '15', 'Produção'],
  ['09/03/2026', 'Saída', 'Luva de raspa', '12', 'Produção'],
  ['12/03/2026', 'Entrada', 'Disco de corte', '50', 'Almoxarifado'],
  ['16/03/2026', 'Saída', 'Disco de corte', '8', 'Manutenção'],
];

export default [
  {
    id: 'indice-corresp', titulo: 'ÍNDICE + CORRESP',
    objetivo: 'Buscar em qualquer direção, em qualquer versão do Excel.',
    explica: `<p><code>CORRESP(valor; coluna; 0)</code> descobre a <strong>posição</strong>; <code>ÍNDICE(coluna_de_retorno; posição)</code> traz o <strong>conteúdo</strong> daquela posição. Juntas: <code>=ÍNDICE(retorno; CORRESP(valor; busca; 0))</code>.</p>`,
    exemplo: { t: estoque, f: [['H2', '=CORRESP("Disco de corte";B2:B6;0)', '3', 'Terceira posição da lista.'], ['H3', '=ÍNDICE(A2:A6;CORRESP("Disco de corte";B2:B6;0))', 'A-01', 'Código, à esquerda do nome.'], ['H4', '=ÍNDICE(B2:B6;CORRESP(MÍNIMO(D2:D6);D2:D6;0))', 'Disco de corte', 'Item de menor saldo.']] },
    erros: ['Esquecer o 0 na CORRESP (busca aproximada).', 'Intervalos começando em linhas diferentes: resultado deslocado.'],
    atalhos: [['F4', 'Travar intervalos'], ['F9', 'Conferir a posição devolvida pela CORRESP']],
    exercicio: 'Traga o fornecedor do item "Disco de corte" com ÍNDICE + CORRESP.',
    sim: { t: estoque, alvo: 'H2', resp: '=ÍNDICE(F2:F6;CORRESP("Disco de corte";B2:B6;0))', usar: ['ÍNDICE', 'CORRESP'] },
    gabarito: '<code>=ÍNDICE(F2:F6;CORRESP("Disco de corte";B2:B6;0))</code> → CorteSul.',
  },
  {
    id: 'somases', titulo: 'SOMASES',
    objetivo: 'Somar com várias condições ao mesmo tempo.',
    explica: `<p><code>=SOMASES(intervalo_soma; intervalo1; critério1; intervalo2; critério2; ...)</code>. Aqui o intervalo da soma vem <strong>primeiro</strong>. Para período: <code>"&gt;="&amp;DATA(2026;3;1)</code>.</p>`,
    compat: 'SOMASES existe a partir do Excel 2007. Alternativa antiga: <code>=SOMARPRODUTO((B2:B7="Saída")*(C2:C7="Luva de raspa")*D2:D7)</code>.',
    exemplo: { t: movimentos, f: [['G2', '=SOMASES(D2:D7;B2:B7;"Saída";C2:C7;"Luva de raspa")', '32', 'Consumo de luva.'], ['G3', '=SOMASES(D2:D7;B2:B7;"Saída";A2:A7;">="&DATA(2026;3;9))', '20', 'Saídas a partir de 09/03.']] },
    erros: ['Colocar o intervalo da soma no fim, como na SOMASE.', 'Escrever a data dentro das aspas sem usar DATA.'],
    atalhos: [['F4', 'Travar intervalos']],
    exercicio: 'Some as saídas de disco de corte.',
    sim: { t: movimentos, alvo: 'G2', resp: '=SOMASES(D2:D7;B2:B7;"Saída";C2:C7;"Disco de corte")', usar: ['SOMASES'] },
    gabarito: '<code>=SOMASES(D2:D7;B2:B7;"Saída";C2:C7;"Disco de corte")</code> → 23 (15+8).',
  },
  {
    id: 'contses', titulo: 'CONT.SES',
    objetivo: 'Contar lançamentos que atendem a várias condições.',
    explica: `<p><code>=CONT.SES(intervalo1; critério1; intervalo2; critério2)</code> conta as linhas em que <strong>todas</strong> as condições valem.</p>`,
    compat: 'CONT.SES existe a partir do Excel 2007. Alternativa antiga: <code>=SOMARPRODUTO((B2:B7="Saída")*(E2:E7="Produção"))</code>.',
    exemplo: { t: movimentos, f: [['G2', '=CONT.SES(B2:B7;"Saída";E2:E7;"Produção")', '2', 'Requisições da Produção.'], ['G3', '=CONT.SES(B2:B7;"Saída";D2:D7;">10")', '3', 'Saídas acima de 10 unidades.']] },
    erros: ['Intervalos de tamanhos diferentes (#VALOR!).', 'Esperar o comportamento de "ou": os critérios são cumulativos.'],
    atalhos: [['F4', 'Travar intervalos']],
    exercicio: 'Quantas saídas foram para a Manutenção?',
    sim: { t: movimentos, alvo: 'G2', resp: '=CONT.SES(B2:B7;"Saída";E2:E7;"Manutenção")', usar: ['CONT.SES'] },
    gabarito: '<code>=CONT.SES(B2:B7;"Saída";E2:E7;"Manutenção")</code> → 2.',
  },
  {
    id: 'filtro', titulo: 'FILTRO',
    objetivo: 'Gerar sozinho a lista de itens que precisam de compra.',
    explica: `<p><code>=FILTRO(o_que_mostrar; condição; se_vazio)</code>. O resultado "transborda" para as células ao lado e abaixo e se atualiza sozinho.</p>`,
    compat: 'FILTRO existe no Microsoft 365, Excel 2021+ e Excel na web. Em versões antigas use o Filtro Avançado (Dados → Avançado) ou Power Query.',
    exemplo: { t: estoque, f: [['H2', '=FILTRO(B2:B6;D2:D6<E2:E6;"Nada a repor")', 'Parafuso M8 / Disco de corte', 'Duas linhas transbordadas.'], ['H5', '=FILTRO(B2:B6;C2:C6="EPI")', 'Luva de raspa / Óculos de proteção', 'Somente EPIs.']] },
    erros: ['#DESPEJAR!: há algo ocupando o espaço do resultado.', 'Condição com número de linhas diferente da lista.', 'Não informar o terceiro argumento e receber #CALC! quando não há itens.'],
    atalhos: [['F2', 'Editar a fórmula na primeira célula do resultado']],
    exercicio: 'Liste os itens do fornecedor "Alfa EPI".',
    sim: { t: estoque, alvo: 'H2', resp: '=FILTRO(B2:B6;F2:F6="Alfa EPI")', usar: ['FILTRO'] },
    gabarito: '<code>=FILTRO(B2:B6;F2:F6="Alfa EPI")</code> → Luva de raspa e Óculos de proteção.',
  },
  {
    id: 'unico', titulo: 'ÚNICO',
    objetivo: 'Extrair a lista de fornecedores ou categorias sem repetições.',
    explica: `<p><code>=ÚNICO(intervalo)</code> devolve cada valor uma vez. Combina bem com SOMASE para montar resumos.</p>`,
    compat: 'ÚNICO existe no Microsoft 365, Excel 2021+ e Excel na web. Em versões antigas: copie a coluna e use Dados → Remover Duplicadas, ou monte uma tabela dinâmica.',
    exemplo: { t: estoque, f: [['H2', '=ÚNICO(F2:F6)', 'FixaBem / Alfa EPI / CorteSul', 'Três fornecedores.']] },
    erros: ['"Alfa EPI" e "Alfa EPI " (com espaço) viram dois fornecedores.', 'Incluir o cabeçalho no intervalo.'],
    atalhos: [['Dados → Remover Duplicadas', 'Remover repetidos']],
    exercicio: 'Liste as categorias sem repetir.',
    sim: { t: estoque, alvo: 'H2', resp: '=ÚNICO(C2:C6)', usar: ['ÚNICO'] },
    gabarito: '<code>=ÚNICO(C2:C6)</code> → Fixação, EPI, Abrasivo.',
  },
  {
    id: 'dinamica', titulo: 'Tabela dinâmica',
    objetivo: 'Resumir centenas de movimentações em poucos cliques.',
    explica: `<ol><li>Clique na lista de movimentações e use <em>Inserir → Tabela Dinâmica</em>.</li>
<li>Arraste <em>Item</em> para <strong>Linhas</strong>, <em>Tipo</em> para <strong>Colunas</strong> e <em>Qtd</em> para <strong>Valores</strong>.</li>
<li>Arraste <em>Data</em> para Linhas e agrupe por mês.</li>
<li>Depois de lançar dados novos, clique em <em>Atualizar</em>.</li></ol>`,
    exemplo: { t: movimentos, f: [['G2', '=SOMASES(D2:D7;C2:C7;"Luva de raspa";B2:B7;"Entrada")', '100', 'Célula Luva × Entrada da dinâmica.'], ['G3', '=SOMASES(D2:D7;C2:C7;"Luva de raspa";B2:B7;"Saída")', '32', 'Célula Luva × Saída.']] },
    erros: ['Esquecer de atualizar.', 'Origem fixa que não pega linhas novas (use uma Tabela).', 'Quantidade como texto: a dinâmica conta em vez de somar.'],
    atalhos: [['Alt + F5', 'Atualizar a dinâmica'], ['Ctrl + Alt + F5', 'Atualizar tudo'], ['Inserir → Tabela Dinâmica', 'Criar a dinâmica']],
    exercicio: 'Importe movimentacoes.csv, crie uma dinâmica com Item nas linhas, Tipo nas colunas e soma de Qtd. Confira um valor com SOMASES.',
    gabarito: 'Cada cruzamento deve ser igual ao SOMASES com o mesmo item e tipo. Se aparecer "Contagem de Qtd", troque em Configurações do Campo de Valor para Soma.',
  },
  {
    id: 'segmentacao', titulo: 'Segmentação de dados',
    objetivo: 'Filtrar relatórios com botões clicáveis.',
    explica: `<p>Com a tabela dinâmica selecionada: <em>Inserir → Segmentação de Dados</em>, escolha Setor ou Fornecedor. Em <em>Conexões de Relatório</em>, um botão controla várias dinâmicas. Para datas, use <em>Linha do Tempo</em>.</p>`,
    compat: 'Segmentação: tabelas dinâmicas a partir do Excel 2010; Tabelas comuns a partir do 2013. Linha do Tempo, 2013+. Antes disso, use o campo Filtro de Relatório.',
    exemplo: { t: movimentos, f: [['G2', '=SOMASES(D2:D7;E2:E7;"Produção";B2:B7;"Saída")', '27', 'Valor mostrado ao clicar no botão Produção.']] },
    erros: ['Segmentação ligada a só uma das dinâmicas do painel.', 'Deixar um filtro ativo e apresentar total parcial.'],
    atalhos: [['Alt + C', 'Limpar o filtro da segmentação selecionada'], ['Alt + S', 'Alternar seleção múltipla']],
    exercicio: 'Insira segmentação por Setor na sua dinâmica e confira o total de saídas da Produção.',
    gabarito: 'Usando os dados desta aula, o botão Produção mostra 27 de saídas (15+12). Com movimentacoes.csv, confira o valor com SOMASES.',
  },
  {
    id: 'dashboard', titulo: 'Dashboards',
    objetivo: 'Montar o painel de controle do almoxarifado.',
    explica: `<p>Um bom painel responde rápido: <em>o que preciso fazer hoje?</em> Estrutura sugerida: no topo, indicadores (itens cadastrados, itens abaixo do mínimo, valor em estoque); no meio, gráficos de consumo; abaixo, a lista de reposição. Separe as abas <em>Dados</em>, <em>Cálculos</em> e <em>Painel</em>.</p>`,
    exemplo: { t: estoque, f: [['H2', '=CONT.VALORES(A2:A6)', '5', 'Indicador: itens cadastrados.'], ['H3', '=CONT.SE(D2:D6;"<20")', '1', 'Itens com saldo crítico (<20).'], ['H4', '=SOMASE(C2:C6;"EPI";D2:D6)', '97', 'Unidades de EPI.']] },
    erros: ['Excesso de gráficos e cores.', 'Números digitados à mão no painel.', 'Não indicar a data da última atualização.'],
    atalhos: [['Alt + F1', 'Inserir gráfico'], ['Ctrl + F1', 'Recolher a faixa de opções']],
    exercicio: 'Qual o total de unidades da categoria Fixação?',
    sim: { t: estoque, alvo: 'H2', resp: '=SOMASE(C2:C6;"Fixação";D2:D6)', usar: ['SOMASE'] },
    gabarito: '<code>=SOMASE(C2:C6;"Fixação";D2:D6)</code> → 820. Esse número alimenta um cartão do painel.',
  },
  {
    id: 'powerquery', titulo: 'Power Query',
    objetivo: 'Importar e limpar arquivos de fornecedores com um clique de atualização.',
    explica: `<ol><li><em>Dados → De Text/CSV</em> e escolha o arquivo.</li><li>Clique em <em>Transformar Dados</em>.</li>
<li>Remova linhas vazias, ajuste tipos (data, número) e use <em>Formato → Cortar</em> para espaços.</li>
<li><em>Fechar e Carregar</em>.</li><li>No mês seguinte, substitua o arquivo e clique em <em>Atualizar Tudo</em>.</li></ol>
<p><em>Mesclar Consultas</em> faz o papel de um PROCV entre arquivos; <em>Acrescentar</em> empilha meses.</p>`,
    compat: 'Power Query vem integrado no Excel 2016+ e Microsoft 365. No 2010/2013 era um suplemento separado (para Windows). Alternativa: Dados → Texto para Colunas e fórmulas ARRUMAR.',
    exemplo: { t: [['Fornecedor (bruto)'], ['  Alfa   EPI ']], f: [['C2', '=ARRUMAR(A2)', 'Alfa EPI', 'A limpeza que o Power Query faz em toda a coluna.']] },
    erros: ['Mover o arquivo de origem de pasta.', 'Tipo de data/decimal errado: use "Usando Localidade" com Português (Brasil).', 'Editar à mão a tabela carregada (será sobrescrita).'],
    atalhos: [['Ctrl + Alt + F5', 'Atualizar tudo'], ['Alt + F12', 'Abrir o editor (versões recentes)']],
    exercicio: 'Importe fornecedores.csv pelo Power Query, corte espaços da coluna Nome e carregue numa nova planilha.',
    gabarito: 'A consulta deve ter as etapas Fonte, Cabeçalhos Promovidos, Tipo Alterado e Texto Aparado. Alterar o CSV e atualizar deve refletir a mudança.',
  },
  {
    id: 'macros', titulo: 'Macros',
    objetivo: 'Gravar uma tarefa repetitiva, como formatar o relatório de saídas.',
    explica: `<ol><li>Ative a guia <em>Desenvolvedor</em> em Opções → Personalizar Faixa.</li><li><em>Gravar Macro</em>, dê um nome sem espaços.</li>
<li>Faça as ações e clique em <em>Parar Gravação</em>.</li><li>Salve como <code>.xlsm</code>.</li></ol>
<p><strong>Segurança:</strong> macros podem conter código malicioso. Só habilite em arquivos cuja origem você conhece, e respeite as regras da TI.</p>`,
    compat: 'Excel na web não executa nem grava macros VBA (a alternativa lá são os Scripts do Office, em planos corporativos).',
    exemplo: { t: [['Relatório', 'Linhas'], ['Saídas da semana', '40']], f: [['D2', '=B2*15/60', '10', 'Minutos economizados por semana, a 15 s de formatação por linha.']] },
    erros: ['Salvar como .xlsx e perder a macro.', 'Gravar com intervalo fixo e a lista crescer.', 'Não testar em uma cópia: macro não tem Desfazer.'],
    atalhos: [['Alt + F8', 'Lista de macros'], ['Alt + F11', 'Editor VBA']],
    exercicio: 'Em uma cópia do arquivo, grave a macro "FormatarRelatorio" (cabeçalho em negrito, bordas, largura automática) e execute em outra planilha.',
    gabarito: 'A macro deve aparecer em Alt + F8, o arquivo deve estar em .xlsm e a segunda planilha deve ficar formatada igual à primeira.',
  },
  {
    id: 'vba', titulo: 'VBA',
    objetivo: 'Ler e ajustar um código simples para registrar movimentações.',
    explica: `<p>VBA é a linguagem das macros. Abra com <kbd>Alt</kbd>+<kbd>F11</kbd>, <em>Inserir → Módulo</em>. Este código registra uma movimentação na primeira linha livre da aba "Mov":</p>
<pre><code>Option Explicit

Sub RegistrarMovimento()
    Dim ws As Worksheet, linha As Long
    Dim item As String, qtd As Variant

    Set ws = ThisWorkbook.Worksheets("Mov")
    item = InputBox("Item:")
    If item = "" Then Exit Sub

    qtd = InputBox("Quantidade:")
    If Not IsNumeric(qtd) Then
        MsgBox "Quantidade inválida."
        Exit Sub
    End If
    If CDbl(qtd) &lt;= 0 Then
        MsgBox "Digite um valor maior que zero."
        Exit Sub
    End If

    linha = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row + 1
    ws.Cells(linha, "A").Value = Date
    ws.Cells(linha, "B").Value = item
    ws.Cells(linha, "C").Value = CDbl(qtd)
    MsgBox "Registrado na linha " &amp; linha
End Sub</code></pre>
<p class="suave">O código não é executado pelo site: teste-o no Excel para computador, em uma cópia.</p>`,
    compat: 'VBA funciona no Excel para Windows e Mac. Não funciona no Excel na web nem no celular.',
    exemplo: { t: [['Data', 'Item', 'Qtd'], ['02/03/2026', 'Luva de raspa', '10'], ['03/03/2026', 'Disco de corte', '5']], f: [['E2', '=CONT.VALORES(A1:A3)+1', '4', 'Próxima linha livre, o mesmo que o código calcula com End(xlUp).Row + 1.']] },
    erros: ['Não usar Option Explicit e criar variáveis por erro de digitação.', 'Nome da aba diferente de "Mov" (erro 9, subscrito fora do intervalo).', 'Não validar o que o usuário digita.'],
    atalhos: [['F5', 'Executar o código no editor'], ['F8', 'Executar passo a passo'], ['Ctrl + Break', 'Interromper']],
    exercicio: 'Altere o código para também pedir o setor requisitante e gravá-lo na coluna D.',
    gabarito: `Declare <code>Dim setor As String</code>, peça com <code>setor = InputBox("Setor:")</code> antes de calcular a linha e grave com <code>ws.Cells(linha, "D").Value = setor</code>. Peça tudo antes de escrever, para não deixar linha pela metade.`,
  },
];
