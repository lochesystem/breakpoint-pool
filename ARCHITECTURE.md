# Arquitetura

| Módulo | Responsabilidade |
|---|---|
| src/physics.ts | Colisões, movimento, eventos de impacto e previsão |
| src/run.ts | Seed, mesas, poderes, equipamento, pontuação e loja |
| src/view.ts | Cena Three.js, malhas, texturas procedurais, câmeras, mira, partículas e vetores |
| src/club.ts | Paletas, revestimentos de taco, reflexos da resina e malha de rastros |
| src/cinema.ts | Previsão de caçapas em uma cópia da simulação e controle do tempo |
| src/audio.ts | Efeitos de jogo e controle do áudio |
| src/band.ts | Instrumentos sintetizados em buffers, arranjos por fase e mixagem estéreo com Web Audio |
| src/main.ts | Fluxo de jogo, menus, persistência, entradas e relógio |
| src/icons.ts, src/style.css e src/ui.css | Símbolos SVG, controles e painéis |
| src/hud.css e src/salon.css | Placar, áreas de toque e estilos da sala de jogo |
| cache.mjs | Geração do cache offline a partir da compilação |

O estado persistido inclui campanha, preferências, estatísticas e laboratório em chaves separadas com prefixo bp-. O jogo salva em pontos estáveis entre tacadas e decisões. Fechar o navegador durante uma tacada volta ao último ponto estável. O histórico de desfazer é mantido em memória.

A simulação emite eventos síncronos. A camada de jogo usa os eventos para calcular os pontos ao fim da tacada. A renderização e o áudio consomem os eventos sem alterar a física. O gerador de mesas e ofertas usa uma seed de 32 bits. O ruído do feltro e das partículas é independente.

## Renderização da mesa

O enquadramento usa as dimensões dos controles medidas por ResizeObserver. Em celulares largos, a projeção desloca o centro da câmera para baixo do placar e reserva margens laterais para os polegares. A conversão de toque para coordenadas do pano usa a mesma projeção.

A mesa combina as peças fixas por material. Uma malha com instâncias desenha as sombras das bolas. Os rastros reutilizam os buffers de uma única malha e descartam amostras antigas ou descontínuas. A seleção de pano, o revestimento do taco e os efeitos de luz são visuais e independentes da simulação.
