// Correção das fórmulas do simulador (sem DOM, para poder ser testada no Node).
import { calcular, funcoesUsadas, lerValor, semAcento, exibir, ErroFormula, NOMES_SUPORTADOS } from './formula.js';

/** Altera os números da grade: quem digitar o resultado "na mão" não passa. */
export function variar(grade) {
  return grade.map((linha, l) => linha.map((v, c) => {
    const n = lerValor(v);
    if (typeof n !== 'number' || l === 0) return v;
    return /\//.test(v) ? n + l * l + c : n * 3 + l * 7 + c;
  }));
}

const igual = (a, b) => {
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length &&
      a.every((l, i) => l.length === b[i].length && l.every((x, j) => igual(x, b[i][j])));
  }
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-6;
  return a === b;
};

export function corrigir(sim, digitada) {
  let obtido;
  try {
    obtido = calcular(digitada, sim.t);
  } catch (e) {
    if (!(e instanceof ErroFormula)) return { certo: false, msg: 'Não consegui entender a fórmula. Confira a escrita.' };
    return { certo: false, msg: `${e.codigo === '#ERRO' ? 'Erro na fórmula' : e.codigo}: ${e.message}` };
  }
  const base = `Seu resultado: ${exibir(obtido)}.`;
  const usadas = funcoesUsadas(digitada);
  const faltando = (sim.usar || []).filter(f => !usadas.includes(semAcento(f)));
  if (!igual(obtido, calcular(sim.resp, sim.t))) {
    return { certo: false, msg: `${base} Ainda não é o esperado. Confira os intervalos e critérios.` };
  }
  if (faltando.length) return { certo: false, msg: `${base} O valor bate, mas o exercício pede ${faltando.join(' e ')}.` };
  if (sim.exigir && !digitada.toUpperCase().replace(/\s/g, '').includes(sim.exigir)) {
    return { certo: false, msg: `${base} O valor bate, mas trave a referência: use ${sim.exigir}.` };
  }
  const outra = variar(sim.t);
  let robusta = false;
  try { robusta = igual(calcular(digitada, outra), calcular(sim.resp, outra)); } catch { /* quebra com outros dados */ }
  if (!robusta) {
    return { certo: false, msg: `${base} O valor bate agora, mas a fórmula erra se os dados mudarem. Use referências e intervalos completos, sem digitar números da tabela.` };
  }
  return { certo: true, msg: `Correto! ${base}` };
}

export { NOMES_SUPORTADOS };
