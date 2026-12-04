// Progresso salvo no navegador.
import { niveis, aulas } from '../data/curso.js';

const CHAVE = 'almoxplan:v1';
const vazio = () => ({ aulas: [], sims: [], testes: {}, passos: [], nome: '', data: '', estoque: { itens: [], movs: [] } });

function carregar() {
  try { return { ...vazio(), ...JSON.parse(localStorage.getItem(CHAVE) || '{}') }; } catch { return vazio(); }
}
export const estado = carregar();
const ouvintes = [];
export const aoSalvar = f => ouvintes.push(f);

export function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* navegação privada: segue sem salvar */ }
  ouvintes.forEach(f => f());
}
export function marcar(lista, id) {
  if (estado[lista].includes(id)) return false;
  estado[lista].push(id);
  salvar();
  return true;
}
export function reiniciar() { Object.assign(estado, vazio()); salvar(); }

export const APROVACAO = 70;
export const passou = n => (estado.testes[n] ?? 0) >= APROVACAO;
export const liberado = n => n === 1 || (passou(n - 1) && liberado(n - 1));
export const concluiuCurso = () => niveis.every(nv => passou(nv.n));

export function progresso() {
  const total = aulas.length + niveis.length;
  const feitos = aulas.filter(a => estado.aulas.includes(a.id)).length + niveis.filter(nv => passou(nv.n)).length;
  return Math.round((feitos / total) * 100);
}
export const pontos = () =>
  estado.aulas.length * 10 + estado.sims.length * 15 + estado.passos.length * 20 +
  Object.keys(estado.testes).filter(n => passou(Number(n))).length * 50;

export const medalhas = () => [
  ['📦', 'Primeira entrada', 'Conclua 1 aula.', estado.aulas.length >= 1],
  ['🧮', 'Mão na fórmula', 'Acerte 5 exercícios no simulador.', estado.sims.length >= 5],
  ['🏷️', 'Nível Básico', 'Aprovação no teste 1.', passou(1)],
  ['🔎', 'Nível Intermediário', 'Aprovação no teste 2.', passou(2)],
  ['🚚', 'Nível Avançado', 'Aprovação no teste 3.', passou(3)],
  ['🎯', 'Inventário perfeito', '100% em algum teste.', Object.values(estado.testes).includes(100)],
  ['📚', 'Estoque completo', 'Conclua todas as aulas.', aulas.every(a => estado.aulas.includes(a.id))],
  ['🏆', 'Almoxarife analista', 'Termine o projeto final.', estado.passos.length >= 6],
];
