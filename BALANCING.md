# Pontuação e economia

A soma base por bola é 100 mais dez vezes o número. Uma jogada direta recebe 25 extras. Colisões após a primeira valem 50 cada até seis. Cada face de tabela diferente soma 0,5 ao multiplicador. Encaçapar duas, três ou quatro bolas aplica respectivamente 2×, 4× ou 8×. Uma sequência ascendente recebe bônus antes dessa multiplicação. A falta da branca desconta 100 depois do cálculo. Sem encaçapadas coloridas não há bônus de colisão.

O jogador começa com seis dólares. O valor de saída inclui cinco dólares, as tacadas preservadas, juros de um dólar por cinco até cinco, modificadores de loja e bônus por excesso de pontuação. Chefes concedem seis adicionais. Cada nova oferta custa dois, e um espaço de relíquia custa nove. O limite sobe de cinco até oito.

Os valores ficam em src/run.ts e src/main.ts. A simulação de campanha em tests/campaign.test.ts verifica um percurso reproduzível. Ela seleciona boas tacadas entre várias possibilidades e não mede dificuldade humana nem garante que toda seed seja vencível.
