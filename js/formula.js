// Motor de fórmulas em português (separador ";" e decimal ","). Não usa eval.

export class ErroFormula extends Error {
  constructor(codigo, detalhe) { super(detalhe || codigo); this.codigo = codigo; }
}
const falha = (c, d) => { throw new ErroFormula(c, d); };

export const semAcento = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();

const EPOCA = Date.UTC(1899, 11, 30);
export const dataParaSerie = (a, m, d) => Math.round((Date.UTC(a, m - 1, d) - EPOCA) / 86400000);
export const serieParaData = n => new Date(EPOCA + Math.floor(n) * 86400000);
export const formatarData = n => serieParaData(n).toLocaleDateString('pt-BR', { timeZone: 'UTC' });

/** Converte o texto digitado numa célula em número, data (série) ou texto. */
export function lerValor(v) {
  if (typeof v !== 'string') return v ?? '';
  const t = v.trim();
  let m = t.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (m) return dataParaSerie(+m[3], +m[2], +m[1]);
  m = t.match(/^(-?\d+(?:,\d+)?)%$/);
  if (m) return Number(m[1].replace(',', '.')) / 100;
  if (/^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?$/.test(t)) return Number(t.replace(/\./g, '').replace(',', '.'));
  return v;
}

/* ---------- análise léxica ---------- */
function tokenizar(src) {
  const re = /\s+|("(?:[^"]|"")*")|(\$?[A-Za-z]{1,2}\$?\d+(?![\w.(]))|(\d+(?:,\d+)?)|([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%();:])/y;
  const out = [];
  let pos = 0;
  while (pos < src.length) {
    re.lastIndex = pos;
    const m = re.exec(src);
    if (!m) {
      if (src[pos] === '"') falha('#ERRO', 'Faltou fechar as aspas.');
      if (src[pos] === ',') falha('#ERRO', 'Use ponto e vírgula (;) para separar os argumentos.');
      falha('#ERRO', `Símbolo não reconhecido: ${src[pos]}`);
    }
    pos = re.lastIndex;
    if (m[1]) out.push({ t: 'texto', v: m[1].slice(1, -1).replace(/""/g, '"') });
    else if (m[2]) out.push({ t: 'ref', v: m[2].replace(/\$/g, '').toUpperCase() });
    else if (m[3]) out.push({ t: 'num', v: Number(m[3].replace(',', '.')) });
    else if (m[4]) out.push({ t: 'nome', v: semAcento(m[4]) });
    else if (m[5]) out.push({ t: 'op', v: m[5] });
  }
  return out;
}

/* ---------- análise sintática ---------- */
function analisar(tokens) {
  let i = 0;
  const olha = v => tokens[i] && tokens[i].t === 'op' && tokens[i].v === v;
  const come = v => olha(v) && ++i;
  const binario = (ops, proximo) => () => {
    let esq = proximo();
    while (tokens[i] && tokens[i].t === 'op' && ops.includes(tokens[i].v)) {
      const op = tokens[i++].v;
      esq = { k: 'bin', op, a: esq, b: proximo() };
    }
    return esq;
  };
  function primario() {
    const tk = tokens[i++];
    if (!tk) falha('#ERRO', 'A fórmula está incompleta.');
    if (tk.t === 'num' || tk.t === 'texto') return { k: 'lit', v: tk.v };
    if (tk.t === 'ref') {
      if (!come(':')) return { k: 'ref', c: tk.v };
      const fim = tokens[i++];
      if (!fim || fim.t !== 'ref') falha('#ERRO', 'Intervalo incompleto depois de ":".');
      return { k: 'faixa', a: tk.v, b: fim.v };
    }
    if (tk.t === 'nome') {
      if (tk.v === 'VERDADEIRO') return { k: 'lit', v: true };
      if (tk.v === 'FALSO') return { k: 'lit', v: false };
      if (!come('(')) falha('#NOME?', `Nome desconhecido: ${tk.v}. Textos precisam de aspas.`);
      const args = [];
      if (!come(')')) {
        do {
          args.push(olha(';') || olha(')') ? { k: 'lit', v: '' } : expressao());
        } while (come(';'));
        if (!come(')')) falha('#ERRO', 'Faltou fechar parênteses ou separar com ";".');
      }
      return { k: 'fn', nome: tk.v, args };
    }
    if (tk.v === '(') {
      const e = expressao();
      if (!come(')')) falha('#ERRO', 'Faltou fechar parênteses.');
      return e;
    }
    falha('#ERRO', `Não esperava "${tk.v}" aqui.`);
  }
  function unario() {
    if (come('-')) return { k: 'neg', a: unario() };
    if (come('+')) return unario();
    let e = primario();
    while (come('%')) e = { k: 'bin', op: '/', a: e, b: { k: 'lit', v: 100 } };
    return e;
  }
  const potencia = binario(['^'], unario);
  const produto = binario(['*', '/'], potencia);
  const soma = binario(['+', '-'], produto);
  const concat = binario(['&'], soma);
  const expressao = binario(['=', '<>', '<', '>', '<=', '>='], concat);
  const arvore = expressao();
  if (i < tokens.length) falha('#ERRO', `Sobrou "${tokens[i].v}" na fórmula.`);
  return arvore;
}

/* ---------- apoio ---------- */
export const colunaIndice = s => [...s].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
export const colunaLetra = i => (i >= 26 ? colunaLetra(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));
const posicao = ref => {
  const m = ref.match(/^([A-Z]+)(\d+)$/);
  return [Number(m[2]) - 1, colunaIndice(m[1])];
};

const ehMatriz = Array.isArray; // matriz = lista de linhas
const plano = v => (ehMatriz(v) ? v.flat() : [v]);
const um = v => {
  if (!ehMatriz(v)) return v;
  if (v.length === 1 && v[0].length === 1) return v[0][0];
  return falha('#VALOR!', 'Foi usado um intervalo onde se esperava um único valor.');
};
const num = v => {
  v = um(v);
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (v === '') return 0;
  const n = lerValor(v);
  return typeof n === 'number' ? n : falha('#VALOR!', `"${v}" não é um número.`);
};
const txt = v => {
  v = um(v);
  if (typeof v === 'boolean') return v ? 'VERDADEIRO' : 'FALSO';
  return typeof v === 'number' ? String(v).replace('.', ',') : String(v);
};
const logico = v => {
  v = um(v);
  if (typeof v === 'string' && v !== '') falha('#VALOR!', 'Esperava VERDADEIRO ou FALSO.');
  return Boolean(v);
};
// números dentro de intervalos (texto e vazio são ignorados, como no Excel)
const numeros = args => args.flatMap(a => (ehMatriz(a) ? a.flat().filter(x => typeof x === 'number') : [num(a)]));

const comparar = (a, b) => {
  if (typeof a === 'string' && typeof b === 'string') return a.localeCompare(b, 'pt-BR', { sensitivity: 'accent' });
  if (a === '' && typeof b === 'number') a = 0;
  if (b === '' && typeof a === 'number') b = 0;
  if (typeof a === typeof b) return a - b;
  return typeof a === 'number' ? -1 : 1;
};
const operar = (op, a, b) => {
  switch (op) {
    case '+': return num(a) + num(b);
    case '-': return num(a) - num(b);
    case '*': return num(a) * num(b);
    case '/': return num(b) === 0 ? falha('#DIV/0!', 'Divisão por zero.') : num(a) / num(b);
    case '^': return num(a) ** num(b);
    case '&': return txt(a) + txt(b);
    case '=': return comparar(a, b) === 0;
    case '<>': return comparar(a, b) !== 0;
    case '<': return comparar(a, b) < 0;
    case '>': return comparar(a, b) > 0;
    case '<=': return comparar(a, b) <= 0;
    default: return comparar(a, b) >= 0;
  }
};

/** Cria o teste de critério usado por SOMASE, CONT.SE, SOMASES e CONT.SES. */
function criterio(c) {
  c = um(c);
  const m = typeof c === 'string' ? c.match(/^(<>|<=|>=|=|<|>)?(.*)$/s) : null;
  const op = m?.[1] || '=';
  const alvo = m ? lerValor(m[2]) : c;
  if (typeof alvo === 'string' && /[*?]/.test(alvo) && (op === '=' || op === '<>')) {
    const re = new RegExp('^' + alvo.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
    return v => (typeof v === 'string' && re.test(v)) === (op === '=');
  }
  return v => {
    if (op !== '=' && op !== '<>' && typeof v !== typeof alvo) return false;
    return operar(op, v, alvo);
  };
}
function filtrarPorCriterios(pares) {
  if (!pares.length || pares.length % 2) falha('#ERRO', 'Informe os pares de intervalo e critério.');
  let marca;
  for (let i = 0; i < pares.length; i += 2) {
    const valores = plano(pares[i]);
    if (marca && marca.length !== valores.length) falha('#VALOR!', 'Os intervalos precisam ter o mesmo tamanho.');
    const teste = criterio(pares[i + 1]);
    marca = valores.map((v, j) => (marca ? marca[j] : true) && teste(v));
  }
  return marca;
}
const mesmo = (a, b) => typeof a === typeof b && comparar(a, b) === 0;
function procurar(valor, lista, modo) { // 0 exato, -1 próximo menor, 1 próximo maior
  let i = lista.findIndex(x => mesmo(x, valor));
  if (i >= 0 || modo === 0) return i;
  let melhor = -1;
  lista.forEach((x, j) => {
    if (typeof x !== typeof valor) return;
    const c = comparar(x, valor) * modo;
    if (c > 0 && (melhor < 0 || comparar(x, lista[melhor]) * modo < 0)) melhor = j;
  });
  return melhor;
}

/* ---------- funções ---------- */
const FUNCOES = {
  'SOMA': [1, 255, a => numeros(a).reduce((s, x) => s + x, 0)],
  'MEDIA': [1, 255, a => { const n = numeros(a); return n.length ? n.reduce((s, x) => s + x, 0) / n.length : falha('#DIV/0!'); }],
  'MAXIMO': [1, 255, a => Math.max(...(numeros(a).length ? numeros(a) : [0]))],
  'MINIMO': [1, 255, a => Math.min(...(numeros(a).length ? numeros(a) : [0]))],
  'CONT.NUM': [1, 255, a => a.flatMap(plano).filter(x => typeof x === 'number').length],
  'CONT.VALORES': [1, 255, a => a.flatMap(plano).filter(x => x !== '').length],
  'CONTAR.VAZIO': [1, 1, ([a]) => plano(a).filter(x => x === '').length],
  'ARRED': [2, 2, ([v, c]) => { const f = 10 ** num(c); return Math.sign(num(v)) * Math.round(Math.abs(num(v)) * f + 1e-9) / f; }],
  'ABS': [1, 1, ([v]) => Math.abs(num(v))],
  'E': [1, 255, a => a.flatMap(plano).every(logico)],
  'OU': [1, 255, a => a.flatMap(plano).some(logico)],
  'NAO': [1, 1, ([v]) => !logico(v)],
  'SOMASE': [2, 3, ([faixa, crit, soma]) => {
    const marca = filtrarPorCriterios([faixa, crit]);
    return plano(soma ?? faixa).reduce((s, v, i) => s + (marca[i] && typeof v === 'number' ? v : 0), 0);
  }],
  'CONT.SE': [2, 2, a => filtrarPorCriterios(a).filter(Boolean).length],
  'SOMASES': [3, 255, ([soma, ...pares]) => {
    const marca = filtrarPorCriterios(pares), v = plano(soma);
    if (v.length !== marca.length) falha('#VALOR!', 'Os intervalos precisam ter o mesmo tamanho.');
    return v.reduce((s, x, i) => s + (marca[i] && typeof x === 'number' ? x : 0), 0);
  }],
  'CONT.SES': [2, 255, a => filtrarPorCriterios(a).filter(Boolean).length],
  'PROCV': [3, 4, ([valor, tabela, col, aprox]) => {
    const c = num(col);
    if (!ehMatriz(tabela) || c < 1 || c > tabela[0].length) falha('#REF!', 'Número de coluna fora da tabela.');
    const modo = aprox === undefined || logico(aprox) ? -1 : 0;
    const i = procurar(um(valor), tabela.map(l => l[0]), modo);
    return i < 0 ? falha('#N/D', 'Valor não encontrado.') : tabela[i][c - 1];
  }],
  'CORRESP': [2, 3, ([valor, faixa, tipo]) => {
    const t = tipo === undefined ? 1 : num(tipo);
    const i = procurar(um(valor), plano(faixa), t === 0 ? 0 : -Math.sign(t));
    return i < 0 ? falha('#N/D', 'Valor não encontrado.') : i + 1;
  }],
  'INDICE': [2, 3, ([m, l, c]) => {
    if (!ehMatriz(m)) m = [[m]];
    let linha = num(l), col = c === undefined ? 1 : num(c);
    if (m.length === 1 && c === undefined) [linha, col] = [1, linha];
    return m[linha - 1]?.[col - 1] ?? falha('#REF!', 'Posição fora do intervalo.');
  }],
  'HOJE': [0, 0, () => { const d = new Date(); return dataParaSerie(d.getFullYear(), d.getMonth() + 1, d.getDate()); }],
  'DATA': [3, 3, ([a, m, d]) => dataParaSerie(num(a), num(m), num(d))],
  'DIA': [1, 1, ([v]) => serieParaData(num(v)).getUTCDate()],
  'MES': [1, 1, ([v]) => serieParaData(num(v)).getUTCMonth() + 1],
  'ANO': [1, 1, ([v]) => serieParaData(num(v)).getUTCFullYear()],
  'ESQUERDA': [1, 2, ([t, n]) => txt(t).slice(0, n === undefined ? 1 : num(n))],
  'DIREITA': [1, 2, ([t, n]) => { const s = txt(t); return s.slice(Math.max(0, s.length - (n === undefined ? 1 : num(n)))); }],
  'EXT.TEXTO': [3, 3, ([t, i, n]) => txt(t).substr(num(i) - 1, num(n))],
  'NUM.CARACT': [1, 1, ([t]) => txt(t).length],
  'MAIUSCULA': [1, 1, ([t]) => txt(t).toUpperCase()],
  'MINUSCULA': [1, 1, ([t]) => txt(t).toLowerCase()],
  'ARRUMAR': [1, 1, ([t]) => txt(t).trim().replace(/ +/g, ' ')],
  'CONCATENAR': [1, 255, a => a.map(txt).join('')],
  'CONCAT': [1, 255, a => a.flatMap(plano).map(txt).join('')],
  'FILTRO': [2, 3, ([m, incluir, vazio]) => {
    const marca = plano(incluir).map(logico);
    if (!ehMatriz(m) || marca.length !== m.length) falha('#VALOR!', 'A condição precisa ter o mesmo número de linhas da lista.');
    const r = m.filter((_, i) => marca[i]);
    return r.length ? r : vazio !== undefined ? um(vazio) : falha('#CALC!', 'Nenhum item atende à condição.');
  }],
  'UNICO': [1, 1, ([m]) => {
    const vistos = new Set();
    return (ehMatriz(m) ? m : [[m]]).filter(l => {
      const chave = JSON.stringify(l).toLowerCase();
      return !vistos.has(chave) && vistos.add(chave);
    });
  }],
};
export const NOMES_SUPORTADOS = ['SOMA', 'MÉDIA', 'MÁXIMO', 'MÍNIMO', 'CONT.NÚM', 'CONT.VALORES', 'CONTAR.VAZIO', 'ARRED', 'ABS', 'SE', 'E', 'OU', 'NÃO', 'SEERRO', 'SOMASE', 'CONT.SE', 'SOMASES', 'CONT.SES', 'PROCV', 'PROCX', 'ÍNDICE', 'CORRESP', 'HOJE', 'DATA', 'DIA', 'MÊS', 'ANO', 'ESQUERDA', 'DIREITA', 'EXT.TEXTO', 'NÚM.CARACT', 'MAIÚSCULA', 'MINÚSCULA', 'ARRUMAR', 'CONCATENAR', 'CONCAT', 'FILTRO', 'ÚNICO'];

/**
 * Calcula uma fórmula sobre uma grade (lista de linhas; a linha 1 é grade[0]).
 * Retorna número, texto, lógico ou matriz. Lança ErroFormula.
 */
export function calcular(formula, grade) {
  const src = String(formula).trim();
  if (!src.startsWith('=')) falha('#ERRO', 'Toda fórmula começa com o sinal de igual (=).');
  const arvore = analisar(tokenizar(src.slice(1).replace(/[“”]/g, '"')));
  const celula = (l, c) => lerValor(grade[l]?.[c] ?? '');
  const avaliando = new Set();

  const ler = (l, c) => {
    const v = celula(l, c);
    if (typeof v !== 'string' || !v.startsWith('=')) return v;
    const chave = `${l},${c}`;
    if (avaliando.has(chave)) falha('#REF!', 'Referência circular.');
    avaliando.add(chave);
    const r = um(av(analisar(tokenizar(v.slice(1)))));
    avaliando.delete(chave);
    return r;
  };

  function av(no) {
    switch (no.k) {
      case 'lit': return no.v;
      case 'ref': return ler(...posicao(no.c));
      case 'faixa': {
        const [l1, c1] = posicao(no.a), [l2, c2] = posicao(no.b);
        const m = [];
        for (let l = Math.min(l1, l2); l <= Math.max(l1, l2); l++) {
          const linha = [];
          for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) linha.push(ler(l, c));
          m.push(linha);
        }
        return m;
      }
      case 'neg': { const a = av(no.a); return ehMatriz(a) ? a.map(l => l.map(x => -num(x))) : -num(a); }
      case 'bin': {
        const a = av(no.a), b = av(no.b);
        if (!ehMatriz(a) && !ehMatriz(b)) return operar(no.op, a, b);
        const base = ehMatriz(a) ? a : b;
        return base.map((linha, i) => linha.map((_, j) => {
          const x = ehMatriz(a) ? a[i]?.[j] : a, y = ehMatriz(b) ? b[i]?.[j] : b;
          if (x === undefined || y === undefined) falha('#N/D', 'Intervalos de tamanhos diferentes.');
          return operar(no.op, x, y);
        }));
      }
      default: return chamar(no);
    }
  }

  function chamar({ nome, args }) {
    const qtd = (min, max) => {
      if (args.length < min || args.length > max) falha('#ERRO', `A função ${nome} recebeu ${args.length} argumento(s); confira a sintaxe.`);
    };
    // SE, SEERRO e PROCX avaliam só o que for necessário
    if (nome === 'SE') {
      qtd(2, 3);
      return logico(av(args[0])) ? av(args[1]) : args[2] ? av(args[2]) : false;
    }
    if (nome === 'SEERRO') {
      qtd(2, 2);
      try { return av(args[0]); } catch (e) { if (e instanceof ErroFormula && e.codigo !== '#ERRO' && e.codigo !== '#NOME?') return av(args[1]); throw e; }
    }
    if (nome === 'PROCX') {
      qtd(3, 6);
      const valor = um(av(args[0])), onde = plano(av(args[1])), retorno = av(args[2]);
      const i = procurar(valor, onde, args[4] ? num(av(args[4])) : 0);
      if (i < 0) return args[3] ? av(args[3]) : falha('#N/D', 'Valor não encontrado.');
      if (!ehMatriz(retorno)) return retorno;
      if (retorno.length === 1) return retorno[0][i];
      return retorno[i].length === 1 ? retorno[i][0] : [retorno[i]];
    }
    const f = FUNCOES[nome];
    if (!f) falha('#NOME?', `Função desconhecida neste simulador: ${nome}`);
    qtd(f[0], f[1]);
    return f[2](args.map(av));
  }

  const r = av(arvore);
  return ehMatriz(r) && r.length === 1 && r[0].length === 1 ? r[0][0] : r;
}

/** Funções usadas numa fórmula, sem acentos (ex.: ["SE","SOMA"]). */
export function funcoesUsadas(formula) {
  const semTextos = String(formula).replace(/"[^"]*"/g, '""');
  return [...semTextos.matchAll(/([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ.]*)\s*\(/g)].map(m => semAcento(m[1]));
}

/** Texto para exibir um resultado. */
export function exibir(v, formato) {
  if (Array.isArray(v)) return v.map(l => l.map(x => exibir(x, formato)).join(' | ')).join(' / ');
  if (typeof v === 'boolean') return v ? 'VERDADEIRO' : 'FALSO';
  if (typeof v === 'number') {
    if (formato === 'data') return formatarData(v);
    return v.toLocaleString('pt-BR', { maximumFractionDigits: 2, useGrouping: Math.abs(v) >= 1000 });
  }
  return v;
}
