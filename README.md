# Automação E2E do Airbnb

Suíte de testes funcionais em Cypress e JavaScript para a jornada de pesquisa de acomodações no site público do Airbnb Brasil.

## Requisitos

- Node.js compatível com a versão do Cypress definida em `package-lock.json`.
- Dependências instaladas com `npm ci`.
- Acesso ao site público do Airbnb. O conteúdo e a disponibilidade podem variar por localização, consentimento, mudanças no site e proteções contra automação.

## Instalação e execução

```bash
npm ci
npm run cy:open
```

Para executar todos os testes em modo headless ou somente os testes de pesquisa:

```bash
npm run cy:run
npm run cy:search
```

O Cypress grava vídeos e screenshots de falhas em `cypress/videos` e `cypress/screenshots` durante as execuções. Os arquivos desses diretórios são evidências geradas, não fontes da suíte.

## Cobertura atual

| Caso | Validação |
| --- | --- |
| TC001 | Página inicial, conteúdo visível e elemento `main` |
| TC002 | Controles de destino, datas, hóspedes e busca |
| TC003 | Destino Manaus |
| TC004 | Abertura do calendário |
| TC005 | Seleção do check-in |
| TC006 | Seleção de checkout posterior ao check-in |
| TC007 | Incremento de adultos |
| TC008 | Total de dois hóspedes |
| TC009 | Envio da pesquisa com destino, datas e hóspedes |
| TC010 | Carregamento de acomodações nos resultados |

Datas são calculadas a partir do dia de execução para evitar períodos vencidos. Cada caso começa com uma nova visita à página; os casos relacionados à busca preparam os dados de que precisam.

## Organização

- `cypress/e2e/`: casos funcionais por área.
- `cypress/pages/`: Page Objects e seletores.
- `cypress/fixtures/`: dados de teste.
- `cypress/diagnostics/`: investigações manuais fora da suíte executável.
- `cypress/support/`: suporte carregado pelo Cypress e comandos compartilhados.
- `.github/workflows/cypress.yml`: execução no GitHub Actions em pushes e pull requests para `main`.

Os seletores priorizam `data-testid` e atributos acessíveis. Como o Airbnb é um site real de terceiros, mudanças na interface e bloqueios de automação podem afetar a execução.

## Próximas etapas

Filtros, detalhes de acomodações, cenários negativos e relatórios HTML dedicados seguem fora do escopo funcional inicial. Screenshots de falhas, vídeos e execução no GitHub Actions já estão configurados.
