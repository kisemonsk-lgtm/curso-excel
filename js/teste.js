// Testes de nível.
import testes from '../data/testes.js';
import { niveis } from '../data/curso.js';
import { estado, salvar, liberado, passou, APROVACAO } from './store.js';
import { esc, $, $$ } from './ui.js';

const embaralhar = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export function paginaTeste(main, n) {
  const nivel = niveis.find(x => x.n === n);
  if (!nivel) { location.hash = '#/inicio'; return; }
  if (!liberado(n)) {
    main.innerHTML = `<h1>🔒 Teste do nível ${n}</h1><p>Primeiro seja aprovado no <a href="#/teste/${n - 1}">teste do nível ${n - 1}</a>.</p>`;
    return;
  }
  const questoes = testes[n].map(q => ({ ...q, opcoes: embaralhar([...q.o]) }));
  main.innerHTML = `
    <h1>Teste do nível ${n}: ${nivel.nome}</h1>
    <p>${questoes.length} questões. Acerte ao menos ${APROVACAO}% para ${n < 3 ? 'liberar o próximo nível' : 'liberar o certificado'}.
    ${estado.testes[n] !== undefined ? `Sua melhor nota: <strong>${estado.testes[n]}%</strong>.` : ''}</p>
    <form id="prova">
      ${questoes.map((q, i) => `<fieldset><legend>Questão ${i + 1}</legend><p>${esc(q.p)}</p>
        ${q.opcoes.map(o => `<label><input type="radio" name="q${i}" value="${esc(o)}" required>${esc(o)}</label>`).join('')}
        <p class="comentario" hidden></p></fieldset>`).join('')}
      <button class="botao">Corrigir teste</button>
    </form>
    <div id="nota" role="status" aria-live="polite"></div>`;
  const form = $('#prova', main);
  form.addEventListener('submit', ev => {
    ev.preventDefault();
    let acertos = 0;
    $$('fieldset', form).forEach((fs, i) => {
      const q = questoes[i];
      const certo = form.elements[`q${i}`].value === q.o[0];
      acertos += certo;
      const c = $('.comentario', fs);
      c.hidden = false;
      c.className = `comentario ${certo ? 'ok' : 'erro'}`;
      c.textContent = certo ? `✔ Certo. ${q.c}` : `✘ Resposta correta: ${q.o[0]}. ${q.c}`;
      fs.disabled = true;
    });
    const nota = Math.round((acertos / questoes.length) * 100);
    estado.testes[n] = Math.max(nota, estado.testes[n] ?? 0);
    salvar();
    $('button', form).hidden = true;
    const destino = n < 3
      ? `<a class="botao" href="#/aula/${niveis[n].aulas[0].id}">Ir para o nível ${n + 1}</a>`
      : '<a class="botao" href="#/certificado">Ver certificado</a>';
    $('#nota', main).innerHTML = `<div class="cartao"><span class="indicador">${nota}%</span>
      <p>${nota >= APROVACAO ? 'Aprovado!' : `Você precisa de ${APROVACAO}%. Revise as aulas e tente de novo.`}</p>
      <div class="acoes">${passou(n) ? destino : ''}<button class="botao sec" id="refazer">Refazer teste</button></div></div>`;
    $('#refazer', main).addEventListener('click', () => { paginaTeste(main, n); scrollTo(0, 0); });
    $('#nota', main).scrollIntoView({ block: 'center' });
  });
}
