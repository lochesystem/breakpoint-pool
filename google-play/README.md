# Breakpoint Pool · Google Play

Material em português do Brasil para a ficha de smartphones. Capturas da versão web [0.21.1](https://github.com/lochesystem/breakpoint-pool/tree/981fc42929d71f10ce35908db22cb3d7ff57b587), em navegador com tela móvel emulada. Usamos perfis de teste com diferentes estágios de progresso para exibir as recompensas. As capturas mostram a interface do próprio jogo, sem moldura de aparelho ou texto publicitário sobreposto.

## Arquivos para o Play Console

| [Ícone da loja](icon.png) | [Imagem de destaque](pt-BR/feature-graphic.jpg) |
|:---:|:---:|
| <img src="icon.png" alt="Bola oito com anel turquesa" width="130"> | <img src="pt-BR/feature-graphic.jpg" alt="Breakpoint sobre o horizonte da cidade" width="480"> |
| PNG RGBA · 512 × 512 | JPEG · 1024 × 500 |

O ícone e o banner foram criados com auxílio de IA a partir da identidade visual do jogo. O ícone desta pasta é para a loja. O Android também precisa de recursos de inicialização próprios. A versão web mantém as artes atuais.

### Ordem sugerida das capturas

[Oito JPEGs de 1080 × 1920](pt-BR/phone). Abra cada arquivo e use o botão de download do GitHub para obter o original.

| 1 · Saída clássica | 2 · Roguelike | 3 · Buraco Negro | 4 · Mira fantasma |
|:---:|:---:|:---:|:---:|
| [![Câmera atrás do taco](pt-BR/phone/01-saida-classica.jpg)](pt-BR/phone/01-saida-classica.jpg) | [![Meta e tacadas](pt-BR/phone/02-roguelike.jpg)](pt-BR/phone/02-roguelike.jpg) | [![Fase 60](pt-BR/phone/03-buraco-negro.jpg)](pt-BR/phone/03-buraco-negro.jpg) | [![Especial do Oracle](pt-BR/phone/04-mira-fantasma.jpg)](pt-BR/phone/04-mira-fantasma.jpg) |
| **5 · Loja** | **6 · Eclipse** | **7 · Tacos** | **8 · Brancas** |
| [![Ofertas](pt-BR/phone/05-loja.jpg)](pt-BR/phone/05-loja.jpg) | [![Fase 47](pt-BR/phone/06-eclipse.jpg)](pt-BR/phone/06-eclipse.jpg) | [![Escolha do taco](pt-BR/phone/07-tacos.jpg)](pt-BR/phone/07-tacos.jpg) | [![Bolas personalizadas](pt-BR/phone/08-bolas-personalizadas.jpg)](pt-BR/phone/08-bolas-personalizadas.jpg) |

## Plano de lançamento

1. **Definir a ficha.** Revisar [nome e descrições sugeridos](pt-BR/ficha.md), categoria de jogos de esportes, público, países, preço e contato de suporte. Confirmar os direitos sobre nome, artes, fontes, sons e dependências.
2. **Preparar o Android.** Definir um identificador de pacote permanente. Integrar a saída local do Vite com Capacitor, criar o ícone adaptativo e revisar tela cheia, áreas seguras, áudio em segundo plano e botão Voltar. Testar uma instalação sem rede e a persistência das partidas após atualizar o app. O progresso do navegador não migra automaticamente para o app.
3. **Validar a versão.** Configurar o nível de API exigido na submissão, gerar um AAB assinado e proteger a chave de upload fora do Git. No teste interno, conferir desempenho WebGL, toque, retomada e rotação em aparelhos reais. Rever o espaço entre Devagar e Acelerar na câmera da tacada. Comparar as oito cenas com a versão Android e substituir as que divergirem.
4. **Concluir o cadastro.** Verificar a conta, preencher classificação indicativa, público, publicidade, acesso ao app e Segurança dos dados. Auditar SDKs e tráfego antes de publicar a política de privacidade em URL pública e vinculá-la ao jogo e à ficha.
5. **Testar e lançar.** Para contas pessoais criadas após 13/11/2023, organizar teste fechado com pelo menos 12 participantes inscritos por 14 dias consecutivos. Registrar o feedback e as correções, solicitar acesso à produção e aguardar a aprovação antes de lançar. Monitorar travamentos e avaliações.

### Referências oficiais

[Recursos gráficos](https://support.google.com/googleplay/android-developer/answer/9866151?hl=pt-BR) · [Android App Bundle](https://developer.android.com/guide/app-bundle) · [API de destino](https://developer.android.com/google/play/requirements/target-sdk) · [Segurança dos dados](https://support.google.com/googleplay/android-developer/answer/10787469?hl=pt-BR) · [Teste fechado](https://support.google.com/googleplay/android-developer/answer/14151465?hl=pt-BR)
