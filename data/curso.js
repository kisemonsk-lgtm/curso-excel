import n1 from './nivel1.js';
import n2 from './nivel2.js';
import n3 from './nivel3.js';

export const niveis = [
  { n: 1, nome: 'Básico', resumo: 'Interface, células, formatação, impressão e as primeiras funções.', aulas: n1 },
  { n: 2, nome: 'Intermediário', resumo: 'Decisões, buscas, datas, texto, filtros, validação, tabelas e gráficos.', aulas: n2 },
  { n: 3, nome: 'Avançado', resumo: 'Buscas combinadas, listas dinâmicas, painéis, Power Query, macros e VBA.', aulas: n3 },
];

export const aulas = niveis.flatMap(nv => nv.aulas.map(a => ({ ...a, nivel: nv.n })));
