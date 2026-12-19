# Estado da versão 0.15.0

Os percentuais abaixo expressam a fração de verificações concluídas em cada grupo. O teste de partida usa Chromium com toque emulado. As verificações em hardware permanecem abertas.

| Etapa | Concluídas | Evidência e pendências |
|---|---|---|
| 1. Infraestrutura | 3/3 · 100% | Repositório, build e Pages |
| 2. Física | 7/7 · 100% | Transferência, mira e captura, recuo e avanço, efeito lateral, três cadências, abertura e limite de forças |
| 3. Controles | 2/4 · 50% | Mira flutuante junto à tabela e câmera da caçapa com toque emulado. Faltam controle físico e validação manual de precisão |
| 4. Laboratório | 5/5 · 100% | Seleção de relíquia, salvar, desfazer, recarregar e comparar posições após repetir |
| 5. Campanha | 3/3 · 100% | Seed, pontuação e percurso automatizado de 24 mesas |
| 6. Equipamento | 3/4 · 75% | Compra, restauração e estabilidade dos 780 pares de relíquias. Falta conferir individualmente cada efeito de material |
| 7. Loja e geração | 3/3 · 100% | Compra, ofertas reproduzíveis e 2.400 arranjos iniciais |
| 8. Chefes | 1/2 · 50% | Oito chefes na simulação. Falta balanceamento por jogadores |
| 9. Arte e som | 2/3 · 67% | Abertura e sprites conferidos. Falta escuta em alto-falantes de celular |
| 10. Distribuição | 2/5 · 40% | Deploy e recarga offline local. Faltam Android, iOS e medição de desempenho em aparelho real |

Use npm test para a suíte de lógica. Os testes de navegador listados no README requerem Playwright. O laboratório utiliza uma aproximação de física de bilhar em plano com visualização 3D.

Em Chromium com WebGL emulado a 844 × 390, a cena de treino com 16 bolas em repouso passou de 138 a 43 chamadas de desenho por quadro após agrupar a geometria fixa e as sombras. A medição conta chamadas à API WebGL. A taxa de quadros em Android e iOS ainda precisa de validação física.
