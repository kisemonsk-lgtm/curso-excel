// Regras do controle de estoque (sem DOM, testável no Node).
export const saldoDe = (dados, codigo) =>
  dados.movs.filter(m => m.codigo === codigo).reduce((s, m) => s + (m.tipo === 'Entrada' ? m.qtd : -m.qtd), 0);

export const situacao = (saldo, minimo) => (saldo <= 0 ? 'ZERADO' : saldo <= minimo ? 'REPOR' : 'OK');

export function adicionarItem(dados, { codigo, descricao, unidade, minimo, fornecedor }) {
  codigo = String(codigo).trim().toUpperCase();
  descricao = String(descricao).trim();
  const min = Number(minimo);
  if (!codigo || !descricao) return 'Informe código e descrição.';
  if (dados.itens.some(i => i.codigo === codigo)) return `O código ${codigo} já está cadastrado.`;
  if (minimo === '' || !Number.isFinite(min) || min < 0) return 'Estoque mínimo precisa ser zero ou maior.';
  dados.itens.push({ codigo, descricao, unidade: String(unidade).trim() || 'un', minimo: min, fornecedor: String(fornecedor).trim() });
  return null;
}

export function movimentar(dados, { data, codigo, tipo, qtd, doc }) {
  const q = Number(qtd);
  if (!dados.itens.some(i => i.codigo === codigo)) return 'Escolha um item cadastrado.';
  if (!['Entrada', 'Saída'].includes(tipo)) return 'Tipo inválido.';
  if (!data) return 'Informe a data.';
  if (!Number.isFinite(q) || q <= 0) return 'A quantidade precisa ser maior que zero.';
  const saldo = saldoDe(dados, codigo);
  if (tipo === 'Saída' && q > saldo) return `Saída maior que o saldo disponível (${saldo}).`;
  dados.movs.push({ data, codigo, tipo, qtd: q, doc: String(doc || '').trim() });
  return null;
}

/** CSV no padrão brasileiro. Textos que começam com = + - @ são neutralizados. */
export function paraCSV(linhas) {
  const campo = v => {
    if (typeof v === 'number') return String(v).replace('.', ',');
    let s = String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '﻿' + linhas.map(l => l.map(campo).join(';')).join('\r\n') + '\r\n';
}
