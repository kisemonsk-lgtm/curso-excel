// Navegação (rotas por #), menu, tema e PWA.
import { niveis } from '../data/curso.js';
import { estado, aoSalvar, liberado, passou, progresso, pontos } from './store.js';
import { $, $$, esc } from './ui.js';
import * as P from './paginas.js';
import { paginaSimulador } from './simulador.js';
import { paginaTeste } from './teste.js';
import { paginaProjeto } from './projeto.js';

const main = $('#conteudo');
const menu = $('#menu');
const botaoMenu = $('#btn-menu');

const rotas = {
  inicio: P.inicio,
  aula: P.aula,
  teste: (m, n) => paginaTeste(m, Number(n)),
  simulador: paginaSimulador,
  formulas: P.paginaFormulas,
  glossario: P.paginaGlossario,
  downloads: P.downloads,
  projeto: paginaProjeto,
  progresso: P.paginaProgresso,
  certificado: P.certificado,
};

const abertos = new Set();
const rotaAtual = () => location.hash.replace(/^#\//, '') || 'inicio';

function link(rota, marcador, texto) {
  return `<a href="#/${rota}"${rotaAtual() === rota ? ' aria-current="page"' : ''}><span class="marcador" aria-hidden="true">${marcador}</span><span>${esc(texto)}</span></a>`;
}

function desenharMenu() {
  const [, id] = rotaAtual().split('/');
  const rolagem = menu.scrollTop;
  menu.innerHTML = link('inicio', '🏠', 'Início') + niveis.map(nv => {
    const aqui = nv.aulas.some(a => a.id === id) && rotaAtual().startsWith('aula');
    if (aqui) abertos.add(nv.n);
    return `<details data-nivel="${nv.n}"${abertos.has(nv.n) ? ' open' : ''}>
      <summary>${liberado(nv.n) ? '' : '🔒 '}Nível ${nv.n} · ${nv.nome}</summary>
      ${nv.aulas.map(a => link(`aula/${a.id}`, estado.aulas.includes(a.id) ? '✔' : '·', a.titulo)).join('')}
      ${link(`teste/${nv.n}`, passou(nv.n) ? '✔' : '📝', `Teste do nível ${nv.n}`)}
    </details>`;
  }).join('') + '<hr>' +
    link('simulador', '🧮', 'Simulador') + link('formulas', '🔎', 'Busca de fórmulas') + link('glossario', '📖', 'Glossário') +
    link('downloads', '⬇', 'Arquivos CSV') + link('projeto', '🏗', 'Projeto final') + link('progresso', '📊', 'Meu progresso') +
    link('certificado', '🎓', 'Certificado');
  $$('details', menu).forEach(d => d.addEventListener('toggle', () => (d.open ? abertos.add : abertos.delete).call(abertos, Number(d.dataset.nivel))));
  menu.scrollTop = rolagem;
}

function topo() {
  const p = progresso();
  $('#barra').value = p;
  $('#barra-texto').textContent = `${p}%`;
  $('#pontos').textContent = `${pontos()} pts`;
}

function abrirMenu(abrir) {
  menu.classList.toggle('aberto', abrir);
  $('#veu').hidden = !abrir;
  botaoMenu.setAttribute('aria-expanded', String(abrir));
  botaoMenu.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
}

function navegar(mudouPagina) {
  const [nome, parametro] = rotaAtual().split('/');
  const pagina = rotas[nome] || rotas.inicio;
  abrirMenu(false);
  main.classList.remove('entra');
  pagina(main, parametro);
  void main.offsetWidth;
  main.classList.add('entra');
  desenharMenu();
  document.title = `${$('h1', main)?.textContent || 'Início'} · AlmoxPlan`;
  if (mudouPagina) {
    scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

addEventListener('hashchange', () => navegar(true));
aoSalvar(() => { topo(); desenharMenu(); });
botaoMenu.addEventListener('click', () => abrirMenu(!menu.classList.contains('aberto')));
$('#veu').addEventListener('click', () => abrirMenu(false));
menu.addEventListener('click', e => { if (e.target.closest('a')) abrirMenu(false); });
addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('aberto')) { abrirMenu(false); botaoMenu.focus(); }
});
// "Pular para o conteúdo" não pode virar rota
$('.skip').addEventListener('click', e => { e.preventDefault(); main.focus(); });
$('#btn-tema').addEventListener('click', () => {
  const tema = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = tema;
  try { localStorage.setItem('almoxplan:tema', tema); } catch { /* sem armazenamento */ }
});

abertos.add(1);
topo();
navegar(false);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(e => console.warn('Sem modo offline:', e));
}
