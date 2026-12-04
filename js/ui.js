// Utilidades de tela.
import { colunaLetra, calcular, exibir, lerValor } from './formula.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, raiz = document) => raiz.querySelector(sel);
export const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

let tempo;
export function avisar(msg) {
  const el = $('#aviso');
  el.textContent = msg;
  el.classList.add('visivel');
  clearTimeout(tempo);
  tempo = setTimeout(() => el.classList.remove('visivel'), 3500);
}

/** Desenha a grade como planilha, com letras de coluna e números de linha. */
export function planilha(grade, alvo, rotulo = 'Planilha de exemplo') {
  let colunas = Math.max(...grade.map(l => l.length));
  let linhas = grade.length;
  if (alvo) {
    const m = alvo.match(/^([A-Z])(\d+)$/);
    colunas = Math.max(colunas, m[1].charCodeAt(0) - 64);
    linhas = Math.max(linhas, Number(m[2]));
  }
  const letras = Array.from({ length: colunas }, (_, i) => colunaLetra(i));
  const corpo = Array.from({ length: linhas }, (_, l) => `<tr><th scope="row">${l + 1}</th>${letras.map((letra, c) => {
    const v = grade[l]?.[c] ?? '';
    const ehAlvo = alvo === letra + (l + 1);
    const numero = l > 0 && typeof lerValor(v) === 'number';
    return `<td class="${numero ? 'num' : ''}${ehAlvo ? ' alvo' : ''}">${ehAlvo ? '?' : esc(v)}</td>`;
  }).join('')}</tr>`).join('');
  return `<div class="rolagem" tabindex="0" role="region" aria-label="${esc(rotulo)}"><table class="planilha"><thead><tr><td></td>${letras.map(l => `<th scope="col">${l}</th>`).join('')}</tr></thead><tbody>${corpo}</tbody></table></div>`;
}

/** Resultado de uma fórmula de exemplo, já formatado. */
export function resultado(formula, grade) {
  try { return exibir(calcular(formula, grade)); } catch (e) { return e.codigo || 'erro'; }
}

export function baixar(nome, conteudo, tipo = 'text/csv;charset=utf-8') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
