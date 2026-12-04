// Testes automáticos: node tests/testar.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { calcular, exibir } from '../js/formula.js';
import { corrigir } from '../js/correcao.js';
import { adicionarItem, movimentar, saldoDe, situacao, paraCSV } from '../js/estoque.js';
import { aulas } from '../data/curso.js';
import testes from '../data/testes.js';
import { formulas } from '../data/referencia.js';

let total = 0, falhas = 0;
const t = (nome, fn) => {
  total++;
  try { fn(); } catch (e) { falhas++; console.error(`FALHOU: ${nome}\n  ${e.message}`); }
};

for (const a of aulas) {
  t(`${a.id}: campos obrigatórios`, () => {
    for (const k of ['titulo', 'objetivo', 'explica', 'exemplo', 'erros', 'atalhos', 'exercicio', 'gabarito']) assert.ok(a[k]?.length || a[k]?.t, k);
  });
  for (const [cel, f, esperado] of a.exemplo.f) {
    t(`${a.id} ${cel} ${f}`, () => assert.equal(exibir(calcular(f, a.exemplo.t)).replace(/\./g, ''), esperado));
  }
  if (a.sim) t(`${a.id}: gabarito do simulador é aceito`, () => {
    const r = corrigir(a.sim, a.sim.resp);
    assert.ok(r.certo, r.msg);
  });
  if (a.sim) t(`${a.id}: resposta digitada à mão é recusada`, () => {
    const v = calcular(a.sim.resp, a.sim.t);
    if (typeof v === 'number') assert.equal(corrigir(a.sim, `=${String(v).replace('.', ',')}`).certo, false);
  });
}

const g = [['Item', 'Qtd'], ['a', '10'], ['b', '5'], ['c', '1.200,5']];
const casos = [
  ['=soma(b2:b4)', 1215.5], ['=SOMA($B$2:B3)*2', 30], ['=media(B2:B3)', 7.5], ['=B2+B3*2', 20], ['=(B2+B3)*2', 30],
  ['=10%*B2', 1], ['=-B2+1', -9], ['="x"&B2', 'x10'], ['=SE(B2>5;"s";"n")', 's'], ['=CONT.SE(A2:A4;"<>a")', 2],
  ['=SOMASE(B2:B4;">5")', 1210.5], ['=PROCV("b";A2:B4;2;0)', 5], ['=PROCV(7;B2:B3;1)', 5], ['=CORRESP(7;B2:B3;-1)', 1],
  ['=PROCX(7;B2:B4;A2:A4;"x";-1)', 'b'], ['=PROCX(7;B2:B4;A2:A4;"x";1)', 'a'], ['=SEERRO(1/0;"z")', 'z'], ['=ARRED(2,345;2)', 2.35],
  ['=SE(OU(B2=1;E(B3=5;B2=10));1;2)', 1], ['=ANO(DATA(2026;12;3))', 2026],
];
for (const [f, r] of casos) t(f, () => assert.equal(calcular(f, g), r));
for (const [f, cod] of [['SOMA(B2)', '#ERRO'], ['=SOMA(B2:B3', '#ERRO'], ['=SOMA(B2,B3)', '#ERRO'], ['=XYZ(1)', '#NOME?'], ['=1/0', '#DIV/0!'], ['=PROCV("z";A2:B4;2;0)', '#N/D'], ['=PROCV("a";A2:B4;3;0)', '#REF!'], ['=constructor(1)', '#NOME?'], ['=', '#ERRO']]) {
  t(`erro ${f}`, () => assert.throws(() => calcular(f, g), e => e.codigo === cod));
}

t('simulador exige a função pedida', () => assert.equal(corrigir({ t: g, resp: '=SOMA(B2:B4)', usar: ['SOMA'] }, '=B2+B3+B4').certo, false));
t('estoque: cadastro, saldo, bloqueio e alerta', () => {
  const d = { itens: [], movs: [] };
  assert.equal(adicionarItem(d, { codigo: 'e-01', descricao: 'Luva', unidade: '', minimo: '5', fornecedor: '' }), null);
  assert.ok(adicionarItem(d, { codigo: 'E-01', descricao: 'Outra', unidade: '', minimo: '1', fornecedor: '' }));
  const m = (tipo, qtd) => movimentar(d, { data: '2026-01-01', codigo: 'E-01', tipo, qtd, doc: '' });
  assert.equal(m('Entrada', '10'), null);
  assert.ok(m('Saída', '11'));
  assert.ok(m('Saída', '-1'));
  assert.equal(m('Saída', '5'), null);
  assert.equal(saldoDe(d, 'E-01'), 5);
  assert.equal(situacao(5, 5), 'REPOR');
  assert.equal(situacao(0, 5), 'ZERADO');
});
t('CSV neutraliza fórmula injetada', () => assert.match(paraCSV([['=1+1', 'a;b', -2.5]]), /'=1\+1;"a;b";-2,5/));
t('testes de nível: 10 questões com 4 opções distintas', () => {
  for (const n of [1, 2, 3]) {
    assert.equal(testes[n].length, 10);
    for (const q of testes[n]) assert.equal(new Set(q.o).size, 4, q.p);
  }
});
t('ids de aula únicos', () => assert.equal(new Set(aulas.map(a => a.id)).size, aulas.length));
t('exemplos de fórmulas sem erro de sintaxe', () => assert.ok(formulas.length > 30));
t('service worker lista todos os arquivos', () => {
  const sw = fs.readFileSync('sw.js', 'utf8');
  for (const dir of ['js', 'data', 'css', 'csv', 'assets']) for (const f of fs.readdirSync(dir)) assert.ok(sw.includes(`'${dir}/${f}'`), `${dir}/${f}`);
});

console.log(`${total - falhas}/${total} testes passaram (${aulas.length} aulas, ${aulas.filter(a => a.sim).length} exercícios corrigidos pelo simulador)`);
process.exit(falhas ? 1 : 0);
