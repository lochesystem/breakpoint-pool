# Breakpoint Pool para Android

O projeto Capacitor usa a mesma saída local do Vite que o GitHub Pages. O aplicativo abre os arquivos de `assets/public` sem buscar o jogo na internet. O armazenamento da WebView é próprio do aplicativo. As campanhas do navegador continuam no navegador.

## Testar no celular

1. Abra [Breakpoint Android](https://github.com/lochesystem/breakpoint-pool/actions/workflows/android.yml) com a conta GitHub conectada. Escolha a execução aprovada e baixe **Breakpoint-Pool-Android** em **Artifacts**.
2. Extraia o ZIP. Ele contém `Breakpoint-Pool-debug.apk` e `SHA256SUMS`.
3. Instale o APK de teste. Ele usa o identificador `com.lochesystem.breakpointpool.debug`. O identificador reservado no projeto para produção é `com.lochesystem.breakpointpool`.
4. Teste os três modos sem rede. Confira a resposta do botão Voltar, os controles perto da câmera frontal, a recuperação do áudio e a retomada das partidas ao mudar de aplicativo.

Cada servidor temporário pode criar uma chave de depuração diferente. Uma atualização assinada com outra chave será recusada pelo Android. Desinstalar o APK de teste apaga seus dados locais. Para testes contínuos com o mesmo certificado, compile no mesmo ambiente com a chave preservada ou configure uma chave de teste em armazenamento seguro.

## Compilar

Use Node.js 22 ou posterior, JDK 21 e o Android SDK com plataforma 36. Configure ANDROID_HOME ou o arquivo local.properties do Android Studio.

```sh
npm ci
npm test
npm run android:apk
```

O APK local fica em `android/app/build/outputs/apk/debug/app-debug.apk`. Para abrir no Android Studio, rode `npm run android:sync` na raiz e depois `npx cap open android`. No Windows, também é possível executar `gradlew.bat assembleDebug` na pasta android após sincronizar.

O fluxo de integração compila mudanças no jogo ou no projeto Android e aceita execução manual. Verifica a assinatura, o identificador, a API alvo e a correspondência dos arquivos do jogo antes de disponibilizar o pacote por 30 dias.

## Escopo dos testes

O teste `tests/android_mobile.py` simula os eventos do plugin App no Chromium usando arquivos de `android/app/src/main/assets/public`. Execute com Playwright após a sincronização. A variável APK_WEB permite testar a pasta extraída de um APK.

## Google Play

O pacote de depuração é para testes locais. A entrega à loja exige uma versão de produção em AAB assinada com chave de upload e versionCode crescente. Mantenha credenciais e chaves fora do Git. Consulte o [plano de publicação e as artes](google-play/README.md).

O fluxo [Android offline smoke test](https://github.com/lochesystem/breakpoint-pool/actions/workflows/android-smoke.yml) instala o artefato em um emulador descartável, desliga Wi-Fi e dados móveis, abre o menu do jogo, entra no Roguelike e usa Voltar. O fluxo aceita o ID de uma execução ou usa a última compilação Android aprovada da branch main. As capturas do teste ficam na aba Actions por sete dias.

## Coleção Fundador

A prévia pública em `?preview=founder` exibe a coleção sem conceder itens.
O APK de teste do workflow Android habilita o pacote. Para preparar os
assets do beta fechado em um shell POSIX, use `npm run android:beta` antes
de compilar o bundle de teste. Para produção, execute novamente
`npm run android:sync` com VITE_FOUNDER_BETA ausente antes de compilar o
bundle de produção, evitando reutilizar assets do beta.

O primeiro início de uma versão Android marcada para o beta grava
`bp-founder` no armazenamento local. O acesso depende dessa versão ou da
marca salva, sem consulta ao Play Console e sem requisito de avaliação.
O emblema começa ativo. Em Troféus, cada jogador pode alternar o emblema,
o visual Genesis e a bola Origin independentemente. O bônus não afeta os
15 desafios, os especiais nem os atributos dos tacos.

Para testar a transição, atualize a mesma instalação com o mesmo identificador,
assinatura compatível e versionCode maior, sem limpar os dados. Confira
também que uma instalação limpa de produção não recebe os itens. O APK
.debug usa outro identificador. Desinstalar, limpar dados ou trocar de
dispositivo não transfere o prêmio. Não há restauração por conta.
