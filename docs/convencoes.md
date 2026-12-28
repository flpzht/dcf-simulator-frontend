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

A margem EBITDA e o capital de giro podem ser negativos (empresa com prejuízo operacional; supermercado, que recebe dos clientes antes de pagar os fornecedores). Ver a seção 11.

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

A dívida líquida é a dívida bruta menos o caixa. Se o caixa for maior que a dívida, ela fica negativa, e o Equity Value fica maior que o EV, o que é aceito. A dívida líquida e o número de ações têm seus valores iniciais no JSON da empresa de exemplo e podem ser ajustados no painel.

## 10. Comparação por múltiplo

Para o analista conferir se o valor faz sentido, o simulador compara o DCF com empresas de nicho parecido pelo múltiplo EV/EBITDA.

```
múltiplo do DCF = EV / EBITDA do ano 1
```

- O múltiplo só se aplica com EBITDA e EV positivos. Caso contrário, a tela mostra que ele não se aplica.
- A posição do DCF é **dentro** da faixa quando o múltiplo fica entre o mínimo e o máximo dos comparáveis, com os limites incluídos; senão, **abaixo** ou **acima**.
- Também é exibida a **mediana** dos comparáveis.
- No MVP, os comparáveis são **fictícios** (Comparável A, B e C, marcados como ilustrativos). Dados reais entram em fase posterior.

## 11. Validação das entradas

A validação tem duas camadas, com papéis diferentes.

**Motor (`src/domain/validation.js`).** Recusa, lançando `RangeError` com mensagem em português, só o que é impossível ou não tem sentido financeiro:

| Entrada | Regra |
| --- | --- |
| Receita do ano-base | maior que 0 |
| Número de ações | maior que 0 |
| Dívida líquida | qualquer número (negativa = caixa líquido) |
| Crescimento da receita, por ano | maior que -100% (com -100% a receita zera, e abaixo disso ficaria negativa) |
| Margem EBITDA | de -100% a 100% |
| Capital de giro (% da receita) | de -100% a 100% |
| Depreciação, capex e alíquota | de 0% a 100% |
| WACC | maior que 0, e maior que o g (seção 8) |
| g | qualquer número, desde que menor que o WACC |

Todas as entradas também precisam ser números finitos.

**Interface.** Barra, além disso, erros prováveis de digitação, sem mexer no motor:

| Campo | Limite digitável |
| --- | --- |
| Crescimento da receita | de -99 a 100 (% ao ano) |
| Margem EBITDA e capital de giro | de -100 a 100 |
| Depreciação, capex e alíquota | de 0 a 100 |
| WACC | de 1 a 50 |
| g | de -10 a 10 |
| Ações | maior que 0 e até 100.000 (em milhões; evita digitar a quantidade bruta de ações) |

Um valor fora da faixa ou um texto que não é número não entra no cálculo: o campo mostra um aviso em vermelho, o resultado segue com o último valor válido e, ao sair do campo, ele volta a esse valor.

Cada percentual tem um **slider** para ajuste rápido, com alcance menor que o limite digitável (por exemplo, a margem EBITDA vai de -20 a 80 no slider e de -100 a 100 no campo), e um **campo** para o valor exato.

**Limitação conhecida.** O texto "1.500" é lido como 1,5, porque o ponto sozinho conta como separador decimal. Para milhar, use vírgula ("1.500,0").

## 12. Tabela de sensibilidade

A tabela mostra como o **valor por ação** muda quando o WACC e o g variam, que são as duas premissas de maior efeito no valor terminal.

- **Grade 5 × 5:** WACC nas linhas e g nas colunas.
- **Passos:** 1 ponto percentual no WACC e 0,5 ponto no g.
- **Centro:** a grade é centrada nas premissas atuais. A célula central é sempre o valor por ação do caso base, e o painel a destaca.
- **Cálculo:** cada célula roda o DCF completo (mesmas funções da seção 9), mudando só o WACC e o g. As demais premissas ficam como estão.
- **Par impossível:** quando o WACC de uma célula não é maior que o g (seção 8), a célula mostra "n/d". Qualquer outra entrada inválida não vira "n/d": o motor recusa o cálculo, como na seção 11.

**Mapa de calor.** A cor de cada célula mostra onde o valor cai entre o menor e o maior da tabela. O intervalo é dividido em 5 faixas de mesma largura, da mais clara (menores valores) à mais escura (maiores). Se todos os valores forem iguais, todas as células usam a faixa do meio. Células "n/d" não entram no cálculo do menor e do maior valor.

**Acessibilidade.** O texto de cada faixa tem contraste mínimo de 4,5:1 com o fundo. A célula base tem contorno duplo (escuro por fora, branco por dentro) e seus cabeçalhos ficam em negrito, então o destaque não depende só da cor.

## 13. Gráfico tornado

O tornado mostra **quanto o valor por ação muda** quando cada premissa sobe ou cai um passo, com as demais fixas. Serve para ver quais premissas mais pesam no resultado.

| Premissa | Passo (para cima e para baixo) |
| --- | --- |
| Crescimento da receita | 2 pontos percentuais, em cada um dos 5 anos ao mesmo tempo |
| Margem EBITDA | 2 pontos |
| Capex (% da receita) | 1 ponto |
| Depreciação (% da receita) | 1 ponto |
| Capital de giro (% da receita) | 2 pontos |
| Alíquota de imposto | 5 pontos |
| WACC | 1 ponto |
| g na perpetuidade | 0,5 ponto |

- **Cálculo:** cada ponta roda o DCF completo (mesmas funções da seção 9), mudando só aquela premissa. O valor de referência é o valor por ação do caso base.
- **Ordem:** as barras vão da maior amplitude para a menor. A amplitude é a diferença entre o maior e o menor valor por ação alcançados (incluindo o caso base). Em empate, vale a ordem da tabela acima.
- **Ponta impossível:** se o motor recusa uma das pontas (por exemplo, o WACC cai até ficar igual ou menor que o g, seção 8), essa ponta mostra "n/d" e a outra segue. Se o próprio caso base é inválido, não há tornado.
- **Passos fixos:** são pontos percentuais iguais para todas as empresas, não porcentagens da premissa. Assim os passos são fáceis de explicar e comparar. A leitura é "o que acontece com um passo de tamanho conhecido", não "qual premissa é mais incerta".

**Acessibilidade.** Cada linha tem uma frase para leitores de tela com os dois valores. A barra laranja leva um contorno escuro, porque o laranja sozinho não tem contraste suficiente com o fundo branco.

## 14. Cenários

Há três cenários fixos: **Base**, **Otimista** e **Pessimista**. Cada um guarda o seu conjunto de premissas. O painel edita o cenário ativo, e os resultados, a sensibilidade e o tornado seguem o cenário ativo.

**Valores iniciais.** O Base usa as premissas da empresa de exemplo. Os outros dois partem do Base com estes deslocamentos:

| Premissa | Otimista | Pessimista |
| --- | --- | --- |
| Crescimento da receita (cada ano) | +2 pontos | -2 pontos |
| Margem EBITDA | +2 pontos | -2 pontos |
| WACC | -1 ponto | +1 ponto |
| g, capex, depreciação, capital de giro e alíquota | igual ao Base | igual ao Base |

O g fica igual de propósito: mexer no g e no WACC juntos mistura dois efeitos no valor terminal.

**Compartilhado.** Receita do ano-base, dívida líquida e número de ações valem para os três cenários. Um cenário é um conjunto de premissas sobre a mesma empresa.

**Comparação.** O cartão "Comparação de cenários" mostra os três lado a lado: as premissas que mudam entre eles (as iguais ficam resumidas em uma frase), Enterprise Value, Equity Value, valor por ação e a variação do valor por ação contra o Base. A variação só existe quando o valor por ação do Base é maior que zero. O crescimento aparece como ano 1 e ano 5, e a linha é destacada se qualquer ano diferir. Um cenário que o motor recusa mostra "n/d" e o motivo, sem esconder os outros.

**Salvamento no navegador.** O que o usuário muda fica salvo no próprio navegador (localStorage, chave `dcf-simulator:workspace`) e volta ao recarregar a página.

- Só grava depois de uma mudança. Enquanto tudo está no padrão, nada é guardado, para que uma atualização dos dados de exemplo chegue a quem nunca mexeu.
- O conteúdo salvo é validado ao ler (formato, versão 1 e números válidos). Se estiver corrompido, em outra versão ou incompleto, é ignorado e o simulador volta ao padrão. A validação é de formato: a validade financeira continua com o motor (seção 11).
- Se o navegador bloquear o armazenamento, o simulador funciona normalmente, sem salvar.
- "Restaurar padrão" volta os três cenários e os dados da empresa aos valores iniciais e apaga o que estava salvo.

Os dados ficam só neste navegador. Cenários salvos por usuário, em qualquer dispositivo, dependem do back-end com login.

## 15. Painel de premissas fixo

Em telas de 1040 px ou mais, o painel de premissas acompanha a rolagem da página, para o usuário ajustar uma premissa e ver o resultado sem subir e descer. Se a janela for baixa demais para o painel inteiro, ele rola por dentro, para nenhum campo ficar inalcançável. Abaixo de 1040 px, o painel fica acima dos resultados e rola com a página.

## 16. Conta e sessão

A conta é opcional. Sem ela, o simulador funciona por inteiro e salva no navegador, como antes. Os recursos de conta só aparecem quando a variável `VITE_API_URL` aponta para a API; sem ela, o botão de entrar nem é mostrado.

O token de login (JWT) fica no `localStorage`, na chave `dcf-simulator:token`, e vai no cabeçalho `Authorization: Bearer <token>`. Ao abrir o app com um token guardado, ele é conferido na API (`GET /auth/me`) e a interface espera a resposta antes de mostrar "Entrar", para não piscar.

Só uma resposta 401 (token inválido ou expirado) apaga o token. Falha de rede ou erro do servidor não desloga ninguém: o usuário vê o app como visitante e a sessão volta na próxima abertura. Qualquer 401 durante o uso encerra a sessão e leva de volta ao botão de entrar.

Toda falha da API vira um erro com mensagem pronta para o usuário (as do servidor vêm em português). Quando nem chega ao servidor, a mensagem é "Não foi possível conectar ao servidor. Tente novamente em instantes."

## 17. Análises na nuvem

Cada análise salva é uma **área de trabalho inteira** (empresa, os três cenários e o cenário ativo), com um nome de 1 a 100 caracteres. O limite é de 50 por usuário.

**Salvar** atualiza a análise aberta; se não houver nenhuma aberta, cria uma. **Salvar como nova** cria sempre outra. Abrir uma análise substitui a da tela.

Há "alterações não salvas" quando a tela difere do que foi salvo (comparando o conteúdo; voltar ao valor original desfaz a diferença). Sem análise aberta, conta como alteração qualquer mudança em relação ao padrão. Abrir outra análise com alterações pendentes pede confirmação na própria linha, assim como apagar.

A análise aberta é lembrada no navegador (chave `dcf-simulator:open-analysis`), por usuário, para que "Salvar" continue atualizando a mesma depois de recarregar a página. Outro usuário logado no mesmo navegador não a enxerga.

Os dados que vêm da nuvem passam pela mesma validação de formato do salvamento local (`parseWorkspace`). Se o formato não for reconhecido, o simulador avisa e não muda nada na tela. O servidor só confere o básico (objeto, `version` e tamanho); o sentido financeiro das premissas continua sendo do motor de cálculo.

O salvamento no navegador segue independente: abrir uma análise da nuvem também atualiza o que fica guardado localmente.

## 18. Aviso de servidor acordando

A API roda em plano gratuito e hiberna quando fica parada. Para o usuário não achar que o app travou, toda chamada à API é observada: se uma resposta demora mais de **4 segundos**, aparece o aviso "Acordando o servidor, isso pode levar até 1 minuto. Só acontece na primeira vez depois de um tempo parado." O aviso some sozinho quando a resposta chega, com sucesso ou erro.

O aviso aparece em três lugares: faixa no cabeçalho, janela de login e janela "Minhas análises". Enquanto a sessão salva é conferida e o servidor demora, o cabeçalho mostra "Conferindo a sessão…" no lugar do botão "Entrar". Se a API responde rápido, nada disso aparece.