# Simulador de Valuation (DCF)

Simulador interativo de valuation por fluxo de caixa descontado (DCF). O usuário ajusta as premissas (crescimento da receita, margem EBITDA, capex, depreciação, capital de giro, imposto, WACC e g na perpetuidade) e vê o valor da empresa recalculado na hora.

Projeto de portfólio que une finanças e desenvolvimento: o cálculo é escrito em funções JavaScript puras e testadas, separadas da interface, e cada convenção financeira está declarada em documento.

**Demo:** https://dcf-simulator-frontend.vercel.app/

> Os dados da empresa de exemplo e dos comparáveis são **fictícios**, só para ilustração.

## O que já faz

- Painel de premissas com **slider** para ajuste rápido e **campo digitável** para o valor exato.
- Validação em duas camadas: o motor recusa valores impossíveis e a interface bloqueia prováveis erros de digitação, com aviso no próprio campo.
- Resultados: **Enterprise Value**, **Equity Value**, **valor por ação** e valor terminal.
- **Projeção do FCFF** de 5 anos, linha a linha.
- **Comparação por múltiplo EV/EBITDA** com empresas de nicho parecido.
- **Tabela de sensibilidade WACC × g** 5 × 5, em mapa de calor.
- **Gráfico tornado**: quanto o valor por ação muda quando cada premissa sobe ou cai um passo.
- **Cenários Base, Otimista e Pessimista**, editáveis e comparados lado a lado, salvos no navegador.
- Painel de premissas fixo ao lado dos resultados em telas largas.
- **Conta opcional**: cadastro e login, e a janela **Minhas análises** para salvar, abrir e apagar análises na nuvem. Sem conta, tudo continua funcionando e salvo no navegador.
- Layout responsivo (de 320 px a telas largas) e revisão de acessibilidade (contraste, foco por teclado, rótulos).

## Como o cálculo funciona

Todas as convenções estão em [docs/convencoes.md](docs/convencoes.md). O resumo:

**Unidades:** valores em R$ milhões, ações em milhões, valor por ação em R$.

**Linha do tempo:** o ano 0 é o último ano real. Os anos 1 a 5 são projetados. A avaliação é feita no fim do ano 0, com **desconto de fim de ano** (o fluxo do ano t é dividido por (1 + WACC)^t).

**Fluxo de caixa livre da firma (FCFF):**

```
Receita_t  = Receita_(t−1) × (1 + crescimento_t)
EBITDA_t   = Receita_t × margem EBITDA
EBIT_t     = EBITDA_t − depreciação_t
NOPAT_t    = EBIT_t × (1 − alíquota)
FCFF_t     = NOPAT_t + depreciação_t − capex_t − ΔCG_t
```

Depreciação, capex e capital de giro são percentuais da receita. O fluxo usa a **variação** do capital de giro (ΔCG), não o saldo.

**Valor terminal (Gordon):**

```
VT       = FCFF_5 × (1 + g) / (WACC − g)
VP do VT = VT / (1 + WACC)^5
```

O WACC precisa ser maior que o g. Se não for, o simulador recusa o cálculo e avisa no painel.

**Do valor da empresa ao valor da ação:**

```
EV           = soma dos VP dos FCFF (anos 1 a 5) + VP do VT
Equity Value = EV − dívida líquida
Valor/ação   = Equity Value / número de ações
```

**Exemplo (empresa fictícia):** com as premissas iniciais, o EV é R$ 3.326,8 mi, o Equity Value é R$ 2.876,8 mi (dívida líquida de R$ 450 mi) e o valor por ação é R$ 23,97 (120 mi de ações).

**Conferência:** o motor tem testes automatizados cujos valores esperados foram calculados de forma independente, e a planilha [docs/conferencia-dcf.xlsx](docs/conferencia-dcf.xlsx) serve para conferir o cálculo fora do código.

## Tecnologias

- React 19 e Vite
- JavaScript (sem TypeScript)
- CSS puro, com metodologia BEM e variáveis de design
- Vitest para testes e ESLint para análise estática
- Back-end em repositório separado: [dcf-simulator-backend](https://github.com/flpzht/dcf-simulator-backend) (Node.js, Express e PostgreSQL), responsável por login e pelas análises salvas

## Como rodar

Requisitos: Node.js 22.12 ou superior (exigência do Vitest 5).

```bash
npm install
npm run dev        # servidor de desenvolvimento
npm test           # testes (modo observação); use npm test -- --run para rodar uma vez
npm run lint       # análise estática
npm run build      # build de produção
npm run preview    # serve o build localmente
```

### Ativar login e análises na nuvem (opcional)

Por padrão, os recursos de conta ficam escondidos e o simulador salva só no navegador. Para ativá-los no seu computador:

1. Suba o back-end seguindo o README do [dcf-simulator-backend](https://github.com/flpzht/dcf-simulator-backend) (ele fica em `http://localhost:3001`).
2. Neste projeto, crie o arquivo `.env.local` (fora do Git) com o endereço da API:

   ```
   VITE_API_URL=http://localhost:3001
   ```

3. Rode `npm run dev`. O botão **Entrar** aparece no cabeçalho.

No site publicado, a variável `VITE_API_URL` aponta para a API no ar (veja a seção abaixo).

## API publicada e plano gratuito

O site público já usa a API publicada: o botão **Entrar** aparece e as análises ficam salvas na nuvem. O back-end roda em um serviço gratuito (Render) com banco PostgreSQL (Neon).

No plano gratuito, a API **hiberna depois de cerca de 15 minutos sem uso** e leva até 1 minuto para acordar no primeiro acesso. Quando uma resposta passa de 4 segundos, o simulador mostra o aviso "Acordando o servidor, isso pode levar até 1 minuto". O cálculo não depende da API e continua funcionando durante a espera.

## Estrutura

```
src/
  domain/      cálculo do DCF em funções puras e testadas (sem React)
  data/        empresa de exemplo e comparáveis fictícios (JSON)
  api/         cliente HTTP e chamadas à API (autenticação e análises salvas)
  contexts/    sessão do usuário (login) compartilhada com o app
  hooks/       estado do simulador (empresa, cenários, salvamento), análises na nuvem, sessão e campo numérico
  components/  interface, um componente por pasta
  utils/       formatação de números, mapa de calor, tabela de cenários, sessão, análises na nuvem e armazenamento local
docs/
  convencoes.md          convenções financeiras e de validação
  conferencia-dcf.xlsx   planilha de conferência do cálculo
```

A regra central do projeto: **o cálculo não conhece a interface**. Os componentes só chamam as funções de `src/domain`, o que permite testar cada fórmula isoladamente.

## Próximos passos

- Dados históricos de empresas listadas na B3, via dados abertos da CVM e API de mercado.
- Football field comparando DCF e múltiplos.

## Aviso

Ferramenta educacional e de portfólio. Não é recomendação de investimento.