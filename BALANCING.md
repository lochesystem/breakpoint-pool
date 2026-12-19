# Pontuação e economia da versão 0.12.0

## Campeonatos

| Campeonato | Abertura | Desafio | Chefe | Sintonia máxima |
|---|---:|---:|---:|---:|
| Boteco | 600 | 900 | 1.200 | ×1 |
| Clube | 1.500 | 2.250 | 3.000 | ×1,3 |
| Regional | 3.500 | 5.250 | 7.000 | ×1,65 |
| Estadual | 7.500 | 11.250 | 15.000 | ×2,2 |
| Nacional | 15.000 | 22.500 | 30.000 | ×3,5 |
| Continental | 30.000 | 45.000 | 60.000 | ×6 |
| Mundial | 60.000 | 90.000 | 120.000 | ×10 |
| Lendas | 120.000 | 180.000 | 240.000 | ×17 |

A tabela vale para a dificuldade normal sem penalidades. Expert eleva as metas em 40%. Alto risco aumenta a meta em 25%, desconta uma tacada e paga mais $7. Cada Sarrafo alto soma 15% à base. Os três fatores se multiplicam antes de arredondar. A média mostrada na mesa divide o que falta pelas tacadas restantes e arredonda para cima. É uma referência para planejar as jogadas.

## Cálculo da tacada

1. Some 100 mais dez vezes o número de cada bola encaçapada, os pontos extras dos materiais, encantos e relíquias.
2. Comece o multiplicador em 1. Some os bônus aditivos. Uma série de acertos limpos soma 0,5 a partir da segunda tacada consecutiva, 1 na terceira e assim por diante. Uma falta ou uma tacada sem encaçapada interrompe a série. Encaçapar duas ou mais bolas em ordem numérica consecutiva numa só tacada soma 2.
3. Aplique cada fator de habilidade uma vez por jogada. Uma bola colorida que bate na borda e cai rende ×1,5. Uma bola colorida que cai a pelo menos um metro de sua posição inicial rende ×1,5. Quinas, obstáculos, rebotes da branca e colisões avulsas não dão pontos. Duas bolas na mesma tacada rendem ×3, três rendem ×6 e quatro ou mais rendem ×10. A bola 8 por último, sem falta, rende ×4.
4. Aplique os multiplicadores de relíquias, consumíveis, Sintonia, chefe e Regras da Casa. Duas relíquias que rendem pontos, multiplicador ou dinheiro na mesma tacada liberam 40% do bônus de Sintonia do campeonato. Três liberam 70% e quatro ou mais liberam 100%. Uma relíquia conta uma única vez por jogada.
5. Arredonde o total e desconte 100 pela branca, mais 150 por Falta grave. Seguro cancela a penalidade. O placar nunca cai abaixo de zero.

Por exemplo, no Boteco, encaçapar a 7 de tabela na última tacada com Sete, Numerologia, Ricochete e Última chance dá (170 + 777) × 1,5 × 2 × 3 × 4 = 34.092 pontos, sem outras condições. Com a mesma combinação em Lendas, a Sintonia multiplica o resultado por 17.

## Loja

O jogador começa com $6. A recompensa de vitória soma $5, as tacadas poupadas, juros de $1 por $5 guardados até $5, modificadores de loja e até $6 por ultrapassar a meta. Cada parcela de 25% acima da meta, com mínimo de 200 pontos, vale $1. Chefes pagam mais $6. Renovar ofertas custa $2 e comprar um espaço de relíquia custa $9. O limite inicial é cinco e pode subir até oito.

## Simulação reproduzível

Execute `SIMULATE=36 npm test -- tests/campaign.test.ts`. O agente testa ângulos de corte pela física do jogo antes de escolher uma jogada, com força fixa de 52%. Ele escolhe penalidades após os chefes e compara as mesmas 36 sementes com e sem compras. Na amostra com compras, seleciona relíquias, renova a vitrine e amplia os espaços. O teste separado da semente 234 também compra o item Dobrar para enfrentar chefes.

Na amostra de 1 a 36, 31 campanhas com compras chegaram ao fim. Sem compras, a melhor completou oito mesas. A simulação avalia a progressão com mira precisa e conhecimento dos resultados de cada ângulo. Ela não estima a taxa de vitória de jogadores humanos.
