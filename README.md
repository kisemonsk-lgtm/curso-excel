# AlmoxPlan: curso de Excel para almoxarifado

Curso do básico ao avançado com exemplos de entradas, saídas, saldo, estoque mínimo, inventário, requisições e fornecedores. HTML, CSS e JavaScript puros, sem serviços pagos.

> Projeto de estudo independente, sem vínculo com a Microsoft. Excel é marca registrada da Microsoft. O certificado não tem valor oficial.

## Como usar

1. Abra o site publicado no GitHub Pages.
2. Estude as aulas, resolva os exercícios e faça o teste de cada nível (70% libera o próximo).
3. Termine o projeto final e emita o certificado.
4. Para usar sem internet, abra o site uma vez conectado. No celular, escolha "Adicionar à tela inicial".

O progresso fica salvo **apenas no navegador** usado. Limpar os dados do navegador apaga tudo.

### Rodar no computador

O site usa módulos JavaScript, então precisa de um servidor local (abrir o arquivo direto não funciona):

```
npx serve .
```

### Testes

```
node tests/testar.mjs
```

Eles recalculam todos os exemplos das aulas, conferem os gabaritos do simulador, o motor de fórmulas e as regras de estoque.

## Como editar

| O que | Arquivo |
|---|---|
| Aulas | `data/nivel1.js`, `data/nivel2.js`, `data/nivel3.js` |
| Questões dos testes (1ª opção = correta) | `data/testes.js` |
| Busca de fórmulas e glossário | `data/referencia.js` |
| Passos e roteiro do projeto final | `data/projeto.js` |
| Cores e layout | `css/styles.css` |
| Funções do simulador | `js/formula.js` |

Cada aula tem: `id`, `titulo`, `objetivo`, `explica`, `compat` (opcional), `exemplo`, `erros`, `atalhos`, `exercicio`, `sim` (opcional) e `gabarito`.

- `exemplo.t` é a planilha (lista de linhas, a primeira é a linha 1).
- `exemplo.f` é uma lista de `[célula, fórmula, resultado esperado, comentário]`.
- `sim` tem `t` (planilha), `alvo`, `resp` (fórmula correta), `usar` (funções obrigatórias) e `exigir` (trecho obrigatório, como `$F$1`).

Depois de editar, rode os testes. Se criar um arquivo novo, inclua-o na lista de `sw.js` e aumente a versão do cache.

## Limites do simulador

Ele cobre um subconjunto das funções, em português, com `;` como separador. Não é o Excel: formatação, filtros, gráficos, tabela dinâmica, Power Query e VBA são praticados no próprio Excel.

## Privacidade

Nada é enviado a servidores pelo site: nome, progresso e dados do projeto ficam no `localStorage`. Os arquivos CSV são fictícios.
