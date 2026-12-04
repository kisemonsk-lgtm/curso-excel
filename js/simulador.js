// Componente do simulador: planilha + barra de fórmulas + correção.
import { planilha, esc, $, avisar } from './ui.js';
import { corrigir, NOMES_SUPORTADOS } from './correcao.js';
import { estado, marcar } from './store.js';
import { calcular, exibir } from './formula.js';
import { aulas } from '../data/curso.js';

export function montarSimulador(destino, aula) {
  const s = aula.sim;
  destino.innerHTML = `
    ${planilha(s.t, s.alvo, 'Planilha do exercício')}
    <form novalidate>
      <div class="barra-formula">
        <span class="celula">${s.alvo}</span>
        <input type="text" name="f" aria-label="Fórmula da célula ${s.alvo}" placeholder="=" autocomplete="off" autocapitalize="off" spellcheck="false">
        <button class="botao">Corrigir</button>
      </div>
    </form>
    <p class="retorno" role="status" aria-live="polite">${estado.sims.includes(aula.id) ? '<span class="suave">✔ Você já resolveu este exercício.</span>' : ''}</p>`;
  $('form', destino).addEventListener('submit', ev => {
    ev.preventDefault();
    const r = corrigir(s, ev.target.f.value);
    $('.retorno', destino).innerHTML = `<span class="${r.certo ? 'ok' : 'erro'}" style="display:block">${esc(r.msg)}</span>`;
    if (r.certo && marcar('sims', aula.id)) avisar('+15 pontos');
  });
}

// ordem do simulador: funções mais usadas primeiro
const ORDEM = ['soma', 'media', 'maxmin', 'contnum', 'se', 'somase', 'contse', 'procv', 'seerro', 'e-ou', 'procx', 'indice-corresp', 'somases', 'contses', 'filtro', 'unico'];

export function paginaSimulador(main, id) {
  const lista = aulas.filter(a => a.sim).sort((a, b) => (ORDEM.indexOf(a.id) + 1 || 99) - (ORDEM.indexOf(b.id) + 1 || 99));
  const atual = lista.find(a => a.id === id) || lista[0];
  main.innerHTML = `
    <h1>Simulador de planilha</h1>
    <p>Digite a fórmula como no Excel em português: comece com <code>=</code>, separe com <code>;</code> e use vírgula nos decimais.</p>
    <label>Exercício
      <select id="escolha">${lista.map(a => `<option value="${a.id}"${a === atual ? ' selected' : ''}>${estado.sims.includes(a.id) ? '✔ ' : ''}${esc(a.titulo)}</option>`).join('')}</select>
    </label>
    <div class="cartao"><p><strong>${esc(atual.exercicio)}</strong></p><div id="sim"></div>
      <details class="gabarito"><summary>Ver gabarito comentado</summary><p>${atual.gabarito}</p></details></div>
    <h2>Área livre</h2>
    <p>Teste qualquer fórmula sobre a planilha do exercício escolhido.</p>
    <form id="livre" class="barra-formula"><input name="f" aria-label="Fórmula livre" placeholder="=SOMA(B2:B6)" autocomplete="off" spellcheck="false"><button class="botao sec">Calcular</button></form>
    <p id="saida" role="status" aria-live="polite"></p>
    <details><summary>Funções que o simulador entende</summary><p>${NOMES_SUPORTADOS.map(n => `<code>${n}</code>`).join(' ')}</p></details>`;
  montarSimulador($('#sim', main), atual);
  $('#escolha', main).addEventListener('change', e => { location.hash = `#/simulador/${e.target.value}`; });
  $('#livre', main).addEventListener('submit', ev => {
    ev.preventDefault();
    let r;
    try { r = exibir(calcular(ev.target.f.value, atual.sim.t)); } catch (e) { r = `${e.codigo || 'Erro'}: ${e.message}`; }
    $('#saida', main).textContent = `Resultado: ${r}`;
  });
}
