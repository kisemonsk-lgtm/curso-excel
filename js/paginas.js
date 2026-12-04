// Páginas de leitura: início, aula, fórmulas, glossário, downloads, progresso, certificado.
import { niveis, aulas } from '../data/curso.js';
import { formulas, glossario } from '../data/referencia.js';
import { estado, salvar, marcar, reiniciar, liberado, passou, concluiuCurso, progresso, pontos, medalhas } from './store.js';
import { planilha, resultado, esc, $, $$, avisar } from './ui.js';
import { montarSimulador } from './simulador.js';
import { semAcento } from './formula.js';

export function inicio(main) {
  const proxima = aulas.find(a => liberado(a.nivel) && !estado.aulas.includes(a.id));
  main.innerHTML = `
    <span class="etiqueta">Curso para almoxarifado</span>
    <h1>Do primeiro lançamento ao painel de estoque</h1>
    <p>Aprenda planilhas com entradas, saídas, saldo, estoque mínimo, inventário, requisições e fornecedores.</p>
    <div class="acoes">
      ${proxima ? `<a class="botao" href="#/aula/${proxima.id}">${estado.aulas.length ? 'Continuar' : 'Começar'}: ${esc(proxima.titulo)}</a>` : '<a class="botao" href="#/projeto">Ir para o projeto final</a>'}
      <a class="botao sec" href="#/simulador">Abrir o simulador</a>
    </div>
    <div class="grade">${niveis.map(nv => `<a class="cartao" href="#/aula/${nv.aulas[0].id}">
      <span class="etiqueta">${liberado(nv.n) ? `Nível ${nv.n}` : `🔒 Nível ${nv.n}`}</span><h3>${nv.nome}</h3><p>${nv.resumo}</p>
      <span class="suave">${nv.aulas.filter(a => estado.aulas.includes(a.id)).length}/${nv.aulas.length} aulas${passou(nv.n) ? ' · teste aprovado ✔' : ''}</span></a>`).join('')}</div>
    <p class="suave">Curso independente, sem vínculo com a Microsoft. Excel é marca registrada da Microsoft.</p>`;
}

export function aula(main, id) {
  const a = aulas.find(x => x.id === id);
  if (!a) { location.hash = '#/inicio'; return; }
  if (!liberado(a.nivel)) {
    main.innerHTML = `<h1>🔒 Aula bloqueada</h1><p>Para abrir o nível ${a.nivel}, acerte 70% no <a href="#/teste/${a.nivel - 1}">teste do nível ${a.nivel - 1}</a>.</p>`;
    return;
  }
  const i = aulas.indexOf(a);
  const anterior = aulas[i - 1];
  const doNivel = niveis[a.nivel - 1].aulas;
  const ultima = doNivel.at(-1).id === a.id;
  const prox = ultima ? { href: `#/teste/${a.nivel}`, texto: `Fazer o teste do nível ${a.nivel}` } : { href: `#/aula/${aulas[i + 1].id}`, texto: 'Próxima aula' };
  main.innerHTML = `
    <span class="etiqueta">Nível ${a.nivel} · ${niveis[a.nivel - 1].nome}</span>
    <h1>${esc(a.titulo)}</h1>
    <h2>Objetivo</h2><p>${a.objetivo}</p>
    <h2>Explicação</h2>${a.explica}
    ${a.compat ? `<div class="compat"><strong>Versões antigas:</strong> ${a.compat}</div>` : ''}
    <h2>Exemplo resolvido</h2>
    ${planilha(a.exemplo.t)}
    <div class="rolagem" tabindex="0" role="region" aria-label="Fórmulas do exemplo"><table><thead><tr><th>Célula</th><th>Fórmula</th><th>Resultado</th></tr></thead><tbody>
      ${a.exemplo.f.map(([c, f]) => `<tr><td>${c}</td><td><code>${esc(f)}</code></td><td>${esc(resultado(f, a.exemplo.t))}</td></tr>`).join('')}
    </tbody></table></div>
    <ul>${a.exemplo.f.map(([c, , , nota]) => `<li><strong>${c}:</strong> ${esc(nota)}</li>`).join('')}</ul>
    <h2>Erros comuns</h2><ul>${a.erros.map(e => `<li>${esc(e)}</li>`).join('')}</ul>
    <h2>Atalhos</h2>
    <ul>${a.atalhos.map(([k, d]) => `<li><kbd>${esc(k)}</kbd> ${esc(d)}</li>`).join('')}</ul>
    <p class="suave">Atalhos do Excel para Windows; podem mudar conforme versão e idioma.</p>
    <h2>Exercício</h2><p>${a.exercicio}</p><div id="sim"></div>
    <details class="gabarito"><summary>Ver gabarito comentado</summary><p>${a.gabarito}</p></details>
    <div class="acoes">
      ${anterior ? `<a class="botao sec" href="#/aula/${anterior.id}">Anterior</a>` : ''}
      <button class="botao" id="concluir"${estado.aulas.includes(a.id) ? ' disabled' : ''}>${estado.aulas.includes(a.id) ? '✔ Aula concluída' : 'Marcar como concluída'}</button>
      <a class="botao sec" href="${prox.href}">${prox.texto}</a>
    </div>`;
  if (a.sim) montarSimulador($('#sim', main), a);
  $('#concluir', main).addEventListener('click', e => {
    if (marcar('aulas', a.id)) avisar('Aula concluída: +10 pontos');
    e.target.disabled = true;
    e.target.textContent = '✔ Aula concluída';
  });
}

const busca = (main, titulo, dica, itens, render) => {
  main.innerHTML = `<h1>${titulo}</h1><label>Buscar<input type="search" id="q" placeholder="${dica}" autocomplete="off"></label>
    <p id="total" class="suave" role="status" aria-live="polite"></p><div id="lista"></div>`;
  const desenhar = () => {
    const q = semAcento($('#q', main).value.trim());
    // nome exato ou começando pelo termo vem primeiro
    const nota = x => { const n = semAcento(x[0]); return n === q ? 0 : n.startsWith(q) ? 1 : n.includes(q) ? 2 : 3; };
    const achados = itens.filter(x => semAcento(x.join(' ')).includes(q));
    if (q) achados.sort((a, b) => nota(a) - nota(b));
    $('#total', main).textContent = `${achados.length} resultado(s)`;
    $('#lista', main).innerHTML = achados.map(render).join('') || '<p>Nada encontrado.</p>';
  };
  $('#q', main).addEventListener('input', desenhar);
  desenhar();
};

export const paginaFormulas = main => busca(main, 'Busca de fórmulas', 'Ex.: somar, procurar, PROCV', formulas,
  ([nome, sintaxe, uso, ex, obs]) => `<div class="cartao"><h3>${nome}</h3><p>${uso}</p><p><code>=${esc(sintaxe)}</code></p><p>Exemplo: <code>${esc(ex)}</code></p>${obs ? `<p class="compat">${obs}</p>` : ''}</div>`);

export const paginaGlossario = main => busca(main, 'Glossário', 'Ex.: saldo, inventário', glossario,
  ([termo, def]) => `<div class="cartao"><strong>${termo}</strong><br>${def}</div>`);

export function downloads(main) {
  const arquivos = [
    ['itens.csv', 'Cadastro de itens com saldo, mínimo, preço e fornecedor.'],
    ['movimentacoes.csv', 'Entradas e saídas de três meses.'],
    ['requisicoes.csv', 'Requisições por setor.'],
    ['fornecedores.csv', 'Fornecedores e prazos (com espaços sobrando, para treinar limpeza).'],
    ['inventario.csv', 'Saldo do sistema e contagem física.'],
  ];
  main.innerHTML = `<h1>Arquivos de exemplo</h1>
    <p>Separados por ponto e vírgula, com vírgula decimal (padrão brasileiro). Dados fictícios.</p>
    <div class="grade">${arquivos.map(([n, d]) => `<a class="cartao" href="csv/${n}" download><strong>⬇ ${n}</strong><br>${d}</a>`).join('')}</div>`;
}

export function paginaProgresso(main) {
  main.innerHTML = `<h1>Meu progresso</h1>
    <div class="grade">
      <div class="cartao">Curso concluído<span class="indicador">${progresso()}%</span></div>
      <div class="cartao">Pontos<span class="indicador">${pontos()}</span></div>
      <div class="cartao">Exercícios certos<span class="indicador">${estado.sims.length}</span></div>
    </div>
    <h2>Medalhas</h2>
    <div class="grade">${medalhas().map(([icone, nome, como, tem]) => `<div class="cartao medalha${tem ? '' : ' bloqueada'}"><span aria-hidden="true">${icone}</span><strong>${nome}</strong><br>${como}<br><small>${tem ? 'Conquistada ✔' : 'Ainda não'}</small></div>`).join('')}</div>
    <h2>Notas dos testes</h2><ul>${niveis.map(nv => `<li>Nível ${nv.n}: ${estado.testes[nv.n] === undefined ? 'não realizado' : estado.testes[nv.n] + '%'}</li>`).join('')}</ul>
    <p class="suave">O progresso fica salvo somente neste navegador. Limpar os dados do navegador apaga tudo.</p>
    <button class="botao sec" id="zerar">Reiniciar progresso</button>`;
  $('#zerar', main).addEventListener('click', () => {
    if (!confirm('Apagar progresso, pontos e dados do projeto?')) return;
    reiniciar();
    paginaProgresso(main);
  });
}

export function certificado(main) {
  if (!concluiuCurso()) {
    main.innerHTML = `<h1>Certificado</h1><p>Disponível depois da aprovação nos três testes.</p>
      <ul>${niveis.map(nv => `<li>${passou(nv.n) ? '✅' : '⬜'} <a href="#/teste/${nv.n}">Teste do nível ${nv.n}</a></li>`).join('')}</ul>`;
    return;
  }
  if (!estado.data) { estado.data = new Date().toLocaleDateString('pt-BR'); salvar(); }
  main.innerHTML = `<h1 class="nao-imprimir">Certificado de estudo</h1>
    <label class="nao-imprimir">Seu nome<input id="nome" maxlength="80" value="${esc(estado.nome)}" autocomplete="name"></label>
    <div class="certificado cartao">
      <p>AlmoxPlan</p><h2>Certificado de estudo</h2>
      <p>Registra que</p><p class="nome" id="nome-cert"></p>
      <p>concluiu o curso de planilhas para almoxarifado, níveis Básico, Intermediário e Avançado.</p>
      <p>Notas: ${niveis.map(nv => `${nv.nome} ${estado.testes[nv.n]}%`).join(' · ')}</p>
      <p>Data: ${esc(estado.data)}</p>
      <p><strong>Documento de estudo pessoal, sem valor oficial.</strong></p>
    </div>
    <div class="acoes nao-imprimir"><button class="botao" id="imprimir">Imprimir ou salvar em PDF</button></div>`;
  const mostrar = () => { $('#nome-cert', main).textContent = estado.nome || '(digite seu nome acima)'; };
  $('#nome', main).addEventListener('input', e => { estado.nome = e.target.value; salvar(); mostrar(); });
  $('#imprimir', main).addEventListener('click', () => (estado.nome.trim() ? print() : avisar('Digite seu nome primeiro.')));
  mostrar();
}
