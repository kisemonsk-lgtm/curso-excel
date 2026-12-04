// Tela do projeto final: cadastro, movimentações, saldo, alertas e painel.
import { passos, roteiro } from '../data/projeto.js';
import { estado, salvar, marcar } from './store.js';
import { adicionarItem, movimentar, saldoDe, situacao, paraCSV } from './estoque.js';
import { esc, $, $$, avisar, baixar } from './ui.js';

const hojeISO = () => {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const br = iso => iso.split('-').reverse().join('/');
const tabela = (rotulo, cab, linhas) => `<div class="rolagem" tabindex="0" role="region" aria-label="${rotulo}"><table><thead><tr>${cab.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${linhas || `<tr><td colspan="${cab.length}">Nada registrado ainda.</td></tr>`}</tbody></table></div>`;

export function paginaProjeto(main) {
  main.innerHTML = `
    <h1>Projeto final: controle de estoque</h1>
    <p>Siga os passos usando o aplicativo abaixo. Os dados ficam somente neste navegador.</p>
    <div id="passos"></div>

    <h2>Painel</h2><div id="painel"></div>

    <h2>Cadastro de item</h2>
    <form id="f-item" class="cartao formulario" novalidate>
      <label>Código<input name="codigo" autocomplete="off" placeholder="E-01"></label>
      <label>Descrição<input name="descricao" autocomplete="off" placeholder="Luva de raspa"></label>
      <label>Unidade<input name="unidade" autocomplete="off" placeholder="par"></label>
      <label>Estoque mínimo<input name="minimo" type="number" min="0" step="any"></label>
      <label>Fornecedor<input name="fornecedor" autocomplete="off"></label>
      <button class="botao">Cadastrar</button>
    </form>

    <h2>Movimentação</h2>
    <form id="f-mov" class="cartao formulario" novalidate>
      <label>Data<input name="data" type="date" value="${hojeISO()}"></label>
      <label>Item<select name="codigo"></select></label>
      <label>Tipo<select name="tipo"><option>Entrada</option><option>Saída</option></select></label>
      <label>Quantidade<input name="qtd" type="number" min="0" step="any"></label>
      <label>Requisição / nota<input name="doc" autocomplete="off" placeholder="REQ-001"></label>
      <button class="botao">Registrar</button>
    </form>

    <h2>Estoque atual</h2><div id="estoque"></div>
    <h2>Últimas movimentações</h2><div id="movs"></div>
    <div class="acoes">
      <button class="botao sec" id="exportar">Exportar estoque (CSV)</button>
      <button class="botao sec" id="exportar-mov">Exportar movimentações (CSV)</button>
      <button class="botao sec" id="limpar">Apagar dados do projeto</button>
    </div>
    <h2>Roteiro para montar no Excel</h2><div class="cartao">${roteiro}</div>`;

  const d = estado.estoque;
  const linhasEstoque = () => d.itens.map(i => {
    const saldo = saldoDe(d, i.codigo);
    return { ...i, saldo, status: situacao(saldo, i.minimo) };
  });

  function desenhar() {
    passos.filter(p => p.auto?.(d, saldoDe, situacao)).forEach(p => marcar('passos', p.id));
    $('#passos', main).innerHTML = passos.map(p => {
      const feito = estado.passos.includes(p.id);
      return `<div class="cartao"><strong>${feito ? '✅' : '⬜'} ${p.titulo}</strong><br>${p.texto}
        ${!p.auto && !feito ? `<div><button class="botao sec" data-passo="${p.id}">Marcar como feito</button></div>` : ''}</div>`;
    }).join('');
    $$('[data-passo]', main).forEach(b => b.addEventListener('click', () => { marcar('passos', b.dataset.passo); desenhar(); }));

    const linhas = linhasEstoque();
    const alertas = linhas.filter(l => l.status !== 'OK');
    const maior = Math.max(1, ...linhas.map(l => l.saldo));
    $('#painel', main).innerHTML = `
      <div class="grade">
        <div class="cartao">Itens cadastrados<span class="indicador">${linhas.length}</span></div>
        <div class="cartao">Itens em alerta<span class="indicador">${alertas.length}</span></div>
        <div class="cartao">Movimentações<span class="indicador">${d.movs.length}</span></div>
      </div>
      ${alertas.length ? `<div class="erro" role="status"><strong>Repor:</strong> ${alertas.map(a => `${esc(a.descricao)} (saldo ${a.saldo}, mínimo ${a.minimo})`).join('; ')}</div>` : ''}
      ${linhas.length ? `<div class="cartao grafico" aria-label="Saldo por item"><strong>Saldo por item</strong>${linhas.map(l => `<div class="${l.status === 'OK' ? '' : 'baixo'}"><span>${esc(l.descricao)}</span><span><i style="width:${(l.saldo / maior) * 100}%"></i></span><b>${l.saldo}</b></div>`).join('')}</div>` : ''}`;

    $('#estoque', main).innerHTML = tabela('Estoque atual', ['Código', 'Descrição', 'Un.', 'Saldo', 'Mínimo', 'Fornecedor', 'Status'],
      linhas.map(l => `<tr class="${l.status === 'OK' ? '' : 'alerta'}"><td>${esc(l.codigo)}</td><td>${esc(l.descricao)}</td><td>${esc(l.unidade)}</td><td>${l.saldo}</td><td>${l.minimo}</td><td>${esc(l.fornecedor)}</td><td>${l.status}</td></tr>`).join(''));
    $('#movs', main).innerHTML = tabela('Movimentações', ['Data', 'Código', 'Tipo', 'Qtd', 'Documento'],
      d.movs.slice(-15).reverse().map(m => `<tr><td>${br(m.data)}</td><td>${esc(m.codigo)}</td><td>${m.tipo}</td><td>${m.qtd}</td><td>${esc(m.doc)}</td></tr>`).join(''));

    const sel = $('#f-mov select[name=codigo]', main);
    const antes = sel.value;
    sel.innerHTML = d.itens.map(i => `<option value="${esc(i.codigo)}">${esc(i.codigo)} · ${esc(i.descricao)}</option>`).join('');
    if (d.itens.some(i => i.codigo === antes)) sel.value = antes;
  }

  const enviar = (id, acao, ok, limpar) => $(id, main).addEventListener('submit', ev => {
    ev.preventDefault();
    const f = ev.target;
    const erro = acao(d, Object.fromEntries(new FormData(f)));
    if (erro) return avisar(erro);
    salvar();
    limpar(f);
    desenhar();
    avisar(ok);
  });
  enviar('#f-item', adicionarItem, 'Item cadastrado.', f => f.reset());
  enviar('#f-mov', movimentar, 'Movimentação registrada.', f => { f.qtd.value = ''; f.doc.value = ''; });

  $('#exportar', main).addEventListener('click', () => baixar('estoque.csv', paraCSV([
    ['Código', 'Descrição', 'Unidade', 'Saldo', 'Mínimo', 'Fornecedor', 'Status'],
    ...linhasEstoque().map(l => [l.codigo, l.descricao, l.unidade, l.saldo, l.minimo, l.fornecedor, l.status]),
  ])));
  $('#exportar-mov', main).addEventListener('click', () => baixar('movimentacoes-projeto.csv', paraCSV([
    ['Data', 'Código', 'Tipo', 'Qtd', 'Documento'],
    ...d.movs.map(m => [br(m.data), m.codigo, m.tipo, m.qtd, m.doc]),
  ])));
  $('#limpar', main).addEventListener('click', () => {
    if (!confirm('Apagar todos os itens e movimentações do projeto?')) return;
    d.itens.length = 0;
    d.movs.length = 0;
    salvar();
    desenhar();
  });
  desenhar();
}
