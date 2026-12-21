# Convenções do cálculo

Este documento declara as convenções usadas pelo motor de cálculo do DCF (`src/domain`). Qualquer resultado do simulador deve ser lido à luz delas, e os testes verificam que o código as segue.

## 1. Horizonte de projeção

O fluxo de caixa é projetado por **5 anos**. Depois do ano 5, o valor da empresa é capturado pelo valor terminal (seção 8).

## 2. Unidades

| Grandeza | Unidade |
| --- | --- |
| Receita, EBITDA, capex, FCFF, EV, dívida líquida, Equity Value | R$ milhões |
| Número de ações | milhões de ações |
| Valor por ação | R$ |

Como o Equity Value está em R$ milhões e o número de ações em milhões, a divisão dá o valor por ação diretamente em R$.

## 3. Linha do tempo

- **Ano 0:** último ano com dados reais da empresa (ano-base). Ele não entra no fluxo descontado.
- **Anos 1 a 5:** anos projetados.
- **Data da avaliação:** fim do ano 0.
- **Desconto de fim de ano:** cada fluxo é considerado recebido no fim do seu ano. O fluxo do ano t é dividido por (1 + WACC)^t.

## 4. Imposto

A alíquota de imposto é uma **premissa ajustável**, com valor inicial de **34%** (IRPJ de 25% mais CSLL de 9%, alíquota nominal para empresas não financeiras no Brasil).

```
EBIT  = EBITDA − depreciação
NOPAT = EBIT × (1 − alíquota)
```

## 5. Capex e depreciação

Ambos são expressos como **percentual da receita** de cada ano.

```
capex_t        = capex% × receita_t
depreciação_t  = depreciação% × receita_t
```

A depreciação reduz o EBIT (e, portanto, o imposto) e depois é somada de volta ao fluxo, por não ser saída de caixa.

## 6. Capital de giro

O saldo de capital de giro líquido é expresso como **percentual da receita**. O fluxo de caixa usa a **variação** do saldo, não o saldo.

```
CG_t  = CG% × receita_t
ΔCG_t = CG_t − CG_(t−1)
```

O ano 0 também tem saldo, calculado com o mesmo percentual sobre a receita do ano-base. Se a receita cresce, o capital de giro aumenta e o caixa livre diminui.

## 7. Granularidade das premissas

| Premissa | Forma |
| --- | --- |
| Crescimento da receita | um valor por ano (5 valores) |
| Margem EBITDA | valor único para os 5 anos |
| Capex (% da receita) | valor único |
| Depreciação (% da receita) | valor único |
| Capital de giro (% da receita) | valor único |
| Alíquota de imposto | valor único |
| WACC | um valor |
| g (crescimento na perpetuidade) | um valor |

As funções de cálculo devem poder aceitar listas por ano nas demais premissas no futuro, sem mudar a lógica. Só a interface cresceria.

## 8. Valor terminal

Método de Gordon (crescimento perpétuo):

```
VT = FCFF_5 × (1 + g) / (WACC − g)
VP do VT = VT / (1 + WACC)^5
```

**Regra de validação:** o WACC deve ser maior que o g. Se não for, a função recusa a entrada com um erro claro, e o painel avisa o usuário. O valor inicial de g é definido na empresa de exemplo e deve ser compatível com o crescimento de longo prazo da economia.

## 9. Do valor da empresa ao valor da ação

```
FCFF_t       = NOPAT_t + depreciação_t − capex_t − ΔCG_t
EV           = soma dos VP dos FCFF (anos 1 a 5) + VP do VT
Equity Value = EV − dívida líquida
Valor/ação   = Equity Value / número de ações
```

A dívida líquida é a dívida bruta menos o caixa. Se o caixa for maior que a dívida, ela fica negativa, e o Equity Value fica maior que o EV, o que é aceito. A dívida líquida e o número de ações vêm do JSON da empresa de exemplo e não são premissas do painel.
