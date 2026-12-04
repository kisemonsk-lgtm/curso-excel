// Nível 1 - Básico. Para editar uma aula, altere os textos abaixo (veja o README).
const estoque = [
  ['Item', 'Entradas', 'Saídas', 'Saldo', 'Mínimo'],
  ['Parafuso M8', '500', '320', '180', '200'],
  ['Luva de raspa', '120', '45', '75', '30'],
  ['Disco de corte', '80', '66', '14', '25'],
  ['Fita isolante', '60', '12', '48', '20'],
  ['Graxa 1 kg', '40', '31', '9', '10'],
];

export default [
  {
    id: 'interface', titulo: 'Conhecendo a planilha',
    objetivo: 'Reconhecer a faixa de opções, a barra de fórmulas, as guias e o endereço das células.',
    explica: `<p>Um arquivo do Excel é uma <strong>pasta de trabalho</strong>, como um armário. Cada <strong>planilha</strong> (aba no rodapé) é uma prateleira: <em>Cadastro</em>, <em>Entradas</em>, <em>Saídas</em>.</p>
<ul><li><strong>Faixa de opções:</strong> os botões no alto (Página Inicial, Inserir, Dados...).</li>
<li><strong>Caixa de nome:</strong> mostra o endereço da célula ativa, como <code>B3</code>.</li>
<li><strong>Barra de fórmulas:</strong> mostra o conteúdo verdadeiro da célula.</li>
<li><strong>Colunas</strong> são letras; <strong>linhas</strong> são números.</li></ul>`,
    exemplo: { t: estoque, f: [['G2', '=A4', 'Disco de corte', 'O endereço A4 é a coluna A na linha 4.'], ['G3', '=D2', '180', 'Saldo do parafuso, na coluna D, linha 2.']] },
    erros: ['Confundir a pasta de trabalho (arquivo) com a planilha (aba).', 'Olhar só a célula e não a barra de fórmulas: o que aparece pode ser o resultado, não o que foi digitado.', 'Deixar as abas como "Planilha1", "Planilha2".'],
    atalhos: [['Ctrl + S', 'Salvar'], ['Ctrl + PageDown', 'Ir para a próxima aba'], ['Shift + F11', 'Nova planilha'], ['Ctrl + Home', 'Voltar para A1']],
    exercicio: 'No simulador, puxe para a célula alvo o saldo da graxa usando apenas o endereço dela.',
    sim: { t: estoque, alvo: 'G2', resp: '=D6' },
    gabarito: 'A graxa está na linha 6 e o saldo na coluna D, portanto <code>=D6</code>. Se o saldo mudar, a célula alvo muda junto; se você digitasse 9, ela ficaria desatualizada.',
  },
  {
    id: 'celulas', titulo: 'Células e entrada de dados',
    objetivo: 'Digitar textos, números e datas corretamente e fazer contas simples entre células.',
    explica: `<p>Cada célula guarda um dado: <strong>texto</strong> (alinhado à esquerda), <strong>número</strong> ou <strong>data</strong> (à direita). Fórmula sempre começa com <code>=</code>.</p>
<p>Digite só o número na célula de quantidade (<code>50</code>) e coloque a unidade ("un", "cx") em outra coluna. A <strong>alça de preenchimento</strong> (quadradinho no canto) copia a fórmula para as linhas de baixo.</p>`,
    exemplo: { t: estoque, f: [['G2', '=B2-C2', '180', 'Saldo = entradas menos saídas.'], ['G3', '=D4-E4', '-11', 'Disco de corte está 11 unidades abaixo do mínimo.']] },
    erros: ['Digitar "50 un" na célula: vira texto e não soma.', 'Usar ponto no lugar da vírgula decimal (no Excel em português, 2,5).', 'Esquecer o = no início da fórmula.'],
    atalhos: [['F2', 'Editar a célula'], ['Enter / Tab', 'Confirmar e descer / ir à direita'], ['Esc', 'Cancelar a digitação'], ['Ctrl + D', 'Copiar a célula de cima'], ['Ctrl + ;', 'Inserir a data de hoje']],
    exercicio: 'Calcule o saldo da luva de raspa a partir das entradas e saídas.',
    sim: { t: estoque, alvo: 'G2', resp: '=B3-C3' },
    gabarito: '<code>=B3-C3</code> → 75. Use os endereços, nunca os números digitados dentro da fórmula.',
  },
  {
    id: 'formatacao', titulo: 'Formatação',
    objetivo: 'Deixar o controle legível: cabeçalho, bordas, formatos de número, moeda e data.',
    explica: `<p>Formatar muda a <strong>aparência</strong>, não o valor. Destaque o cabeçalho, ajuste a largura das colunas, use <em>Moeda</em> para preços e <em>Data</em> para datas. Em <strong>Ctrl + 1</strong> ficam todas as opções.</p>
<p>Códigos úteis no formato <em>Personalizado</em>: <code>0 "un"</code> mostra "50 un" mantendo o número 50; <code>000000</code> exibe o código do material com zeros à esquerda.</p>
<p>Use <em>Exibir → Congelar Painéis</em> para o cabeçalho não sumir na rolagem.</p>`,
    exemplo: { t: [['Código', 'Item', 'Qtd', 'Preço unit.'], ['000123', 'Parafuso M8', '180', '0,35'], ['000456', 'Disco de corte', '14', '6,90']], f: [['F2', '=C2*D2', '63', 'A célula continua calculando, mesmo formatada como moeda (R$ 63,00).'], ['F3', '=C3*D3', '96,6', 'Exibido como R$ 96,60.']] },
    erros: ['Mesclar células dentro da lista de itens: atrapalha filtro e ordenação.', 'Indicar situação só pela cor, sem uma coluna "Status".', 'Digitar "R$" junto com o número.'],
    atalhos: [['Ctrl + 1', 'Formatar células'], ['Ctrl + N', 'Negrito (Excel em português)'], ['Ctrl + Shift + $', 'Formato de moeda'], ['Página Inicial → Bordas', 'Aplicar ou remover borda']],
    exercicio: 'Calcule o valor em estoque do disco de corte (quantidade × preço). Depois, no Excel, formate como Moeda.',
    sim: { t: [['Código', 'Item', 'Qtd', 'Preço unit.'], ['000123', 'Parafuso M8', '180', '0,35'], ['000456', 'Disco de corte', '14', '6,90']], alvo: 'F2', resp: '=C3*D3' },
    gabarito: '<code>=C3*D3</code> → 96,6. Com Ctrl + Shift + $ aparece R$ 96,60.',
  },
  {
    id: 'impressao', titulo: 'Impressão',
    objetivo: 'Imprimir a folha de inventário em uma largura de página, com cabeçalho repetido.',
    explica: `<ol><li>Selecione a lista e use <em>Layout da Página → Área de Impressão → Definir</em>.</li>
<li>Em <em>Imprimir Títulos</em>, escolha a linha do cabeçalho para repetir em todas as folhas.</li>
<li>Em <em>Configurar Página</em>, use <em>Ajustar para 1 página de largura</em> e altura em branco.</li>
<li>Inclua no rodapé a data e "Página 1 de N".</li>
<li>Confira na visualização antes de imprimir. Para contagem física, deixe uma coluna vazia "Contagem" e oculte o saldo do sistema (contagem cega).</li></ol>`,
    exemplo: { t: [['Item', 'Local', 'Unidade', 'Contagem', 'Conferente'], ['Parafuso M8', 'A-01', 'un', '', ''], ['Luva de raspa', 'B-03', 'par', '', ''], ['Disco de corte', 'A-07', 'un', '', '']], f: [['G2', '=CONT.VALORES(A2:A4)', '3', 'Quantos itens sairão na folha de contagem.']] },
    erros: ['Imprimir sem visualizar e gastar folhas com uma coluna sozinha.', 'Não repetir o cabeçalho.', 'Mostrar o saldo do sistema na folha de contagem, o que induz o conferente.'],
    atalhos: [['Ctrl + P', 'Imprimir e visualizar'], ['Layout da Página → Área de Impressão', 'Definir área de impressão']],
    exercicio: 'No Excel, monte a folha de contagem acima e configure: orientação paisagem, 1 página de largura, cabeçalho repetido e número de página no rodapé. Salve como PDF para conferir.',
    gabarito: 'Está certo se, na visualização: todas as colunas cabem na largura; o cabeçalho aparece também na página 2; o rodapé mostra a numeração; e não há coluna de saldo do sistema.',
  },
  {
    id: 'soma', titulo: 'SOMA',
    objetivo: 'Totalizar entradas e saídas de um período.',
    explica: `<p><code>=SOMA(intervalo)</code> adiciona todos os números do intervalo. <code>B2:B6</code> quer dizer "de B2 até B6". Textos e vazios são ignorados. Para intervalos separados: <code>=SOMA(B2:B6;D2:D6)</code>.</p>`,
    exemplo: { t: estoque, f: [['B8', '=SOMA(B2:B6)', '800', 'Total de entradas.'], ['C8', '=SOMA(C2:C6)', '474', 'Total de saídas.'], ['D8', '=SOMA(B2:B6)-SOMA(C2:C6)', '326', 'Saldo geral.']] },
    erros: ['Somar célula por célula (=B2+B3+B4...) e esquecer uma linha.', 'Incluir o próprio total no intervalo (referência circular).', 'Números guardados como texto não entram na soma.'],
    atalhos: [['Alt + =', 'AutoSoma'], ['Ctrl + Shift + ↓', 'Selecionar até o fim da lista']],
    exercicio: 'Some todas as saídas do período.',
    sim: { t: estoque, alvo: 'C8', resp: '=SOMA(C2:C6)', usar: ['SOMA'] },
    gabarito: '<code>=SOMA(C2:C6)</code> → 474. O intervalo vai da primeira à última linha de dados, sem o cabeçalho.',
  },
  {
    id: 'media', titulo: 'MÉDIA',
    objetivo: 'Descobrir o consumo médio de um material.',
    explica: `<p><code>=MÉDIA(intervalo)</code> soma os números e divide pela quantidade deles. Célula vazia <strong>não</strong> entra na conta, mas zero entra. No almoxarifado, o consumo médio ajuda a definir quando repor.</p>`,
    exemplo: { t: [['Mês', 'Saídas de luva'], ['Jan', '45'], ['Fev', '38'], ['Mar', '52'], ['Abr', '41']], f: [['B7', '=MÉDIA(B2:B5)', '44', 'Consumo médio mensal.'], ['B8', '=MÉDIA(B2:B5)*2', '88', 'Estoque para dois meses.']] },
    erros: ['Deixar zero onde não houve lançamento (derruba a média).', 'Incluir a linha de total no intervalo.', 'Usar média quando um mês foi totalmente fora do normal, sem observar.'],
    atalhos: [['Alt + =', 'AutoSoma; a seta do botão oferece Média'], ['Shift + F3', 'Assistente de função']],
    exercicio: 'Calcule a média de saídas de luva.',
    sim: { t: [['Mês', 'Saídas de luva'], ['Jan', '45'], ['Fev', '38'], ['Mar', '52'], ['Abr', '41']], alvo: 'B7', resp: '=MÉDIA(B2:B5)', usar: ['MÉDIA'] },
    gabarito: '<code>=MÉDIA(B2:B5)</code> → 44, ou seja, (45+38+52+41)/4.',
  },
  {
    id: 'maxmin', titulo: 'MÁXIMO e MÍNIMO',
    objetivo: 'Achar o maior e o menor valor de uma lista.',
    explica: `<p><code>=MÁXIMO(intervalo)</code> devolve o maior número e <code>=MÍNIMO(intervalo)</code> o menor. Servem para ver o item de maior saldo, a menor cotação entre fornecedores ou o pico de consumo.</p>`,
    exemplo: { t: [['Fornecedor', 'Preço da luva'], ['Alfa EPI', '12,50'], ['Beta Segurança', '11,90'], ['Casa do Operário', '13,20']], f: [['B6', '=MÍNIMO(B2:B4)', '11,9', 'Melhor cotação.'], ['B7', '=MÁXIMO(B2:B4)', '13,2', 'Cotação mais cara.'], ['B8', '=MÁXIMO(B2:B4)-MÍNIMO(B2:B4)', '1,3', 'Diferença por par.']] },
    erros: ['Esperar que a função traga o nome do fornecedor: ela traz só o número (para o nome, use PROCV ou ÍNDICE + CORRESP).', 'Intervalo com preços digitados como texto retorna 0.'],
    atalhos: [['Alt + =', 'AutoSoma; a seta ao lado do botão oferece Máx e Mín']],
    exercicio: 'Encontre a menor cotação.',
    sim: { t: [['Fornecedor', 'Preço da luva'], ['Alfa EPI', '12,50'], ['Beta Segurança', '11,90'], ['Casa do Operário', '13,20']], alvo: 'B6', resp: '=MÍNIMO(B2:B4)', usar: ['MÍNIMO'] },
    gabarito: '<code>=MÍNIMO(B2:B4)</code> → 11,9 (Beta Segurança).',
  },
  {
    id: 'contnum', titulo: 'CONT.NÚM',
    objetivo: 'Contar quantos itens já foram contados no inventário.',
    explica: `<p><code>=CONT.NÚM(intervalo)</code> conta as células que têm <strong>número</strong>. Já <code>=CONT.VALORES</code> conta tudo o que não está vazio, inclusive texto. A diferença entre as duas revela lançamentos errados.</p>`,
    exemplo: { t: [['Item', 'Contagem'], ['Parafuso M8', '180'], ['Luva de raspa', 'falta contar'], ['Disco de corte', '14'], ['Fita isolante', ''], ['Graxa 1 kg', '9']], f: [['B8', '=CONT.NÚM(B2:B6)', '3', 'Itens com contagem numérica.'], ['B9', '=CONT.VALORES(B2:B6)', '4', 'Inclui o texto "falta contar".'], ['B10', '=CONT.VALORES(A2:A6)-CONT.NÚM(B2:B6)', '2', 'Itens ainda pendentes.']] },
    erros: ['Usar CONT.NÚM para contar nomes (retorna 0).', 'Confundir contar com somar.'],
    atalhos: [['Barra de status', 'Selecione o intervalo e veja Contagem, Média e Soma no rodapé']],
    exercicio: 'Quantos itens já têm contagem numérica?',
    sim: { t: [['Item', 'Contagem'], ['Parafuso M8', '180'], ['Luva de raspa', 'falta contar'], ['Disco de corte', '14'], ['Fita isolante', ''], ['Graxa 1 kg', '9']], alvo: 'B8', resp: '=CONT.NÚM(B2:B6)', usar: ['CONT.NÚM'] },
    gabarito: '<code>=CONT.NÚM(B2:B6)</code> → 3. O texto e a célula vazia ficam de fora.',
  },
];
