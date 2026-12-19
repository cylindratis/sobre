# Portfólio Cylindratis

Página estática em HTML, CSS e JavaScript para `https://cylindratis.github.io/sobre/`. Sem framework, instalação, compilação, serviços externos, analytics ou dependência de internet para carregar a interface.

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

O e-mail e os links profissionais foram incluídos como contato. O telefone e o PDF original não foram publicados nem copiados para o pacote.

Para adicionar um projeto, duplique um `article.project`, edite texto e links e informe as categorias em `data-categories`. As categorias existentes são `financas`, `economia`, `dados`, `tecnologia`, `ufrgs` e `criacao`. Atualize também o contador inicial de projetos no HTML para quem navega sem JavaScript. As curvas e desenhos nas capas são ilustrações vetoriais, não gráficos de resultados.

## Temas e modularidade

- `sobre/index.html`: estrutura semântica e conteúdo.
- `sobre/assets/css/panorama.css`: layout panorâmico, componentes, responsividade e impressão.
- `sobre/assets/css/themes/metro.css`: contrato de tokens e variantes Metro escura e clara.
- `sobre/assets/js/themes.js`: registro de temas.
- `sobre/assets/js/panorama.js`: panorama, filtros, detalhes dos projetos, aparência, impressão e cópia de e-mail.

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

O visual Metro foi revisto a partir da referência indicada pelo usuário, [bomberfish.ca](https://bomberfish.ca/): título grande, painéis horizontais no desktop, tiles em tons azulados e fluxo vertical no celular. A composição é própria e usa os conteúdos de Guilherme, sem incorporar os feeds, dados pessoais ou a identidade do autor da referência.

Em telas com pelo menos 1050px de largura e 650px de altura, o conteúdo forma um panorama horizontal. Cada painel pode rolar verticalmente; a roda do mouse move o panorama quando o painel não tem mais conteúdo naquela direção. Os botões anterior/próximo e os links da barra inferior também navegam entre seções. Em telas menores ou baixas, o conteúdo fica em fluxo vertical.

Filtros por categoria, detalhes dos projetos em diálogo com retorno de foco, destaque da seção atual, aparência e cores acessíveis por teclado, cópia de e-mail com tratamento de falha, impressão do perfil e respeito à preferência de movimento reduzido. Links externos abrem uma nova aba com `noopener noreferrer`.

Os projetos permanecem visíveis e todos os links essenciais funcionam sem JavaScript. Os controles que dependem de scripts ficam ocultos nesse caso.
