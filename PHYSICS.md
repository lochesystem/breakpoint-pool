# Física

A superfície mede 2,54 por 1,27 m e cada esfera tem raio de 28,575 mm. A simulação em src/physics.ts atualiza o plano da mesa em intervalos de 1/480 s. A velocidade nominal tem limite de 8 m/s. Os subpassos reduzem o risco de atravessar outra bola. Não há resolução analítica contínua do tempo de impacto.

As variáveis u e v representam as componentes de rotação convertidas para velocidade no contato. O deslizamento usa a diferença entre velocidade linear e rolamento. O impulso tangencial altera a rotação pelo fator 5/2 de uma esfera sólida. Depois da transição, a resistência de rolamento reduz a velocidade. O efeito lateral transfere parte da rotação em tabelas e colisões.

A colisão normal considera a massa e restituição de 0,955 entre bolas. Tabelas usam 0,82 por padrão, com quinas circulares. Ao cruzar o raio de captura a bola sai da simulação e a malha desce. A animação de queda é visual. A física não inclui salto, deformação do pano ou dinâmica dentro do coletor.

A previsão clona as bolas e usa World.step com as mesmas regras e intensidade do disparo. O comprimento da previsão é limitado em tempo. Há um limite de segurança de 20 segundos simulados por tacada e as forças especiais usam durações limitadas. O laboratório expõe massa da branca, atrito e restituição das tabelas.

A malha visual interpola os dois últimos estados de posição. O som de rolamento acompanha a velocidade máxima das bolas ativas.
