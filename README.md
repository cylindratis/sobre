# Portfólio Cylindratis

Página estática em HTML, CSS e JavaScript para `https://cylindratis.github.io/sobre/`. Sem framework, instalação, compilação, backend ou analytics. A interface e o currículo ficam no próprio site; o clima consulta a API pública Open-Meteo e precisa de conexão.

## Abrir

Abra `sobre/index.html` no navegador. Para testar a rota em um servidor local, execute na pasta deste README:

```sh
python -m http.server 8080
```

Depois abra `http://localhost:8080/sobre/`.

No clone do repositório `cylindratis/sobre`, os arquivos já ficam na raiz: abra `index.html` ou sirva a raiz em `http://localhost:8080/`. O portfólio funciona sem build; o editorial preservado usa o processamento Jekyll já configurado no Pages.

## Publicar no GitHub Pages

O repositório correto é `cylindratis/sobre`, publicado pelo GitHub Pages a partir da raiz da branch `main`. O prefixo `/sobre/` é o nome do repositório, não uma subpasta adicional dentro dele.

1. Copie o **conteúdo** da pasta `sobre/` deste pacote para a raiz do repositório `cylindratis/sobre`.
2. Preserve `_config.yml`, `_posts/`, `_layouts/`, `_authors/` e as fontes que já existem em `assets/`.
3. O antigo `index.html` editorial foi preservado em `editorial/index.html`. Ele mantém o processamento Jekyll existente e as URLs dos artigos.
4. Faça commit e push em `main` e confira `https://cylindratis.github.io/sobre/` após o deploy do Pages.

Não é necessário alterar DNS, CNAME ou o conteúdo de outras rotas. Links para recursos são relativos à própria pasta `sobre`, inclusive com abertura local.

## Conteúdo

O conteúdo fica diretamente no HTML e continua acessível com JavaScript desabilitado. Os três projetos do currículo foram complementados pelos repositórios públicos Painel Galaxy Tab, Elementos, FCE e pelo editorial sobre., totalizando sete projetos. Experiências, formação e competências foram adaptadas do currículo fornecido pelo usuário. Projetos não públicos ou ausentes dessas fontes ainda precisam ser informados. Datas, vínculos e níveis de idioma refletem o currículo recebido em 18/12/2026, sem verificação independente de atualização.

O e-mail e os links profissionais foram incluídos como contato. A pedido do usuário, o PDF original do currículo foi disponibilizado integralmente em `assets/docs/curriculo-guilherme-v-borges.pdf`, sem alterar seus bytes. O botão **Imprimir perfil** e o atalho **Ctrl/Cmd+P** abrem esse arquivo no visualizador PDF do navegador, onde o comando de impressão imprime o documento original. Os menus nativos do navegador são controlados pelo próprio navegador.

Para adicionar um projeto, duplique um `article.project`, edite texto e links e informe as categorias em `data-categories`. As categorias existentes são `financas`, `economia`, `dados`, `tecnologia`, `ufrgs` e `criacao`. Atualize também o contador inicial de projetos no HTML para quem navega sem JavaScript. As curvas e desenhos nas capas são ilustrações vetoriais, não gráficos de resultados.

## Temas e modularidade

- `sobre/index.html`: estrutura semântica e conteúdo.
- `sobre/assets/css/panorama.css`: layout panorâmico, componentes, responsividade e impressão.
- `sobre/assets/css/viewport.css`: encaixe na altura da tela, paginação e estados do clima.
- `sobre/assets/css/themes/metro.css`: contrato de tokens e variantes Metro escura e clara.
- `sobre/assets/js/themes.js`: registro de temas.
- `sobre/assets/js/panorama.js`: panorama, filtros, detalhes dos projetos, aparência, impressão e cópia de e-mail.
- `sobre/assets/js/viewport.js`: paginação lateral de textos, tiles e leitores de detalhes.
- `sobre/assets/js/weather.js`: consulta, cache, estados e fundo meteorológico de Porto Alegre.
- `sobre/assets/js/brand.js`: alternância lateral do nome e ajuste tipográfico do cabeçalho.

Para adicionar uma família de tema:

1. Crie `assets/css/themes/nome-do-tema.css`.
2. Declare os tokens no seletor `[data-theme="nome-do-tema"]`.
3. Carregue o CSS no `<head>`.
4. Registre `id`, `name`, `mode` (`dark` ou `light`), `swatch` e `browserColor` em `themes.js`.
O script de inicialização consulta o registro automaticamente para restaurar a aparência antes de renderizar a página.

O contrato inclui cores de fundo, texto, borda e destaque; cores dos tiles e capas; famílias e pesos tipográficos; raios de borda, sombra e duração das transições. Temas futuros podem complementar esses tokens com regras de componentes em seu próprio arquivo. Não duplique o conteúdo para criar um tema.

A tipografia usa Segoe UI quando instalada e a fonte aberta [Selawik, da Microsoft](https://github.com/microsoft/Selawik), nos demais aparelhos. Os três pesos WOFF2 oficiais ficam em `assets/fonts/`, junto à licença SIL OFL 1.1. Os arquivos da fonte não foram modificados.

A preferência de aparência fica somente no `localStorage`, nas chaves `cylindratis.theme` e `cylindratis.accent`. As seis cores de destaque têm valores distintos para fundos claros e escuros. Se o armazenamento estiver bloqueado, a troca continua funcionando na página atual.

## Comportamento

O visual Metro foi revisto a partir da referência indicada pelo usuário, [bomberfish.ca](https://bomberfish.ca/): título grande, painéis horizontais e tiles em tons azulados, com navegação lateral também no celular. A composição é própria e usa os conteúdos de Guilherme, sem incorporar os feeds, dados pessoais ou a identidade do autor da referência.

O panorama fica dentro da altura disponível em todos os breakpoints. Quando os textos ou tiles de uma seção não cabem, o conteúdo é distribuído em páginas laterais com controles e contador. A navegação inferior troca de seção; os controles de cada seção trocam de página. Os detalhes também são paginados. O código mede o conteúdo após carregar as fontes e refaz o encaixe ao redimensionar, trocar de tema ou filtrar projetos.

O cabeçalho alterna entre **cylindratis** e **guilherme v. borges** com translação lateral Metro. A animação pausa durante interação com o nome ou com a página em segundo plano. Movimento reduzido mantém o nome completo estático.

## Clima de Porto Alegre

A consulta usa coordenadas fixas de Porto Alegre (-30.0346, -51.2177), sem geolocalização do visitante. O tile mostra temperatura, condição, horário da leitura do modelo e, quando há espaço, sensação térmica e vento. Os dados são condições modeladas, não uma medição de estação no imóvel.

Atualização a cada 15 minutos enquanto a página está visível, com cancelamento de consultas acima de 8 segundos. A última leitura fica no `localStorage` por até 6 horas. Em falha, aparece como salva; sem leitura válida, o tile informa indisponibilidade e oferece nova tentativa. Nenhuma temperatura de demonstração é usada como fallback na versão publicada.

O fundo acompanha a condição e o indicador de dia/noite retornados pela API. Os efeitos param em segundo plano e ficam estáticos com movimento reduzido. Dados por [Open-Meteo](https://open-meteo.com/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); a atribuição também aparece no tile.

Filtros por categoria, detalhes dos projetos em diálogo com retorno de foco, destaque da seção atual, aparência e cores acessíveis por teclado, cópia de e-mail com tratamento de falha, impressão do perfil e respeito à preferência de movimento reduzido. Links externos abrem uma nova aba com `noopener noreferrer`.

Sem JavaScript, há uma versão de leitura com fluxo vertical normal, projetos completos e links essenciais, incluindo o currículo em PDF. O encaixe sem rolagem vertical, o clima e a animação são aprimoramentos da interface com JavaScript.
