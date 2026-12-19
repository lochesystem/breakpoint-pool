# Arquitetura

| Módulo | Responsabilidade |
|---|---|
| src/physics.ts | Colisões, movimento, eventos de impacto e previsão |
| src/run.ts | Seed, mesas, poderes, equipamento, pontuação e loja |
| src/view.ts | Cena Three.js, malhas, texturas procedurais, câmeras, mira, partículas e vetores |
| src/audio.ts | Sequenciador e síntese estéreo com Web Audio |
| src/main.ts | Fluxo de jogo, menus, persistência, entradas e relógio |
| src/icons.ts e src/style.css | Símbolos SVG e interface responsiva |
| cache.mjs | Geração do cache offline a partir da compilação |

O estado persistido inclui campanha, preferências, estatísticas e laboratório em chaves separadas com prefixo bp-. O jogo salva em pontos estáveis entre tacadas e decisões. Fechar o navegador durante uma tacada volta ao último ponto estável. O histórico de desfazer é mantido em memória.

A simulação emite eventos síncronos. A camada de jogo usa os eventos para calcular os pontos ao fim da tacada. A renderização e o áudio consomem os eventos sem alterar a física. O gerador de mesas e ofertas usa uma seed de 32 bits. O ruído do feltro e das partículas é independente.
