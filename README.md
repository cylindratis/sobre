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
- `sobre/assets/css/site.css`: layout, componentes, responsividade e impressão.
- `sobre/assets/css/themes/metro.css`: contrato de tokens e variantes Metro escura e clara.
- `sobre/assets/js/themes.js`: registro de temas.
- `sobre/assets/js/site.js`: filtros, navegação, aparência, impressão e cópia de e-mail.

Para adicionar uma família de tema:

1. Crie `assets/css/themes/nome-do-tema.css`.
2. Declare os tokens no seletor `[data-theme="nome-do-tema"]`.
3. Carregue o CSS no `<head>`.
4. Registre `id`, `name`, `swatch` e `browserColor` em `themes.js`.
O script de inicialização consulta o registro automaticamente para restaurar a aparência antes de renderizar a página.

O contrato inclui cores de fundo, texto, borda e destaque; cores dos tiles e capas; famílias e pesos tipográficos; raios de borda, sombra e duração das transições. Temas futuros podem complementar esses tokens com regras de componentes em seu próprio arquivo. Não duplique o conteúdo para criar um tema.

A preferência de aparência fica somente no `localStorage`, na chave `cylindratis.theme`. Se o armazenamento estiver bloqueado, a troca continua funcionando na página atual.

## Comportamento

Filtros por categoria, detalhes expansíveis, destaque da seção atual, diálogo de aparência acessível por teclado, cópia de e-mail com tratamento de falha, impressão do perfil e respeito à preferência de movimento reduzido. Links externos abrem uma nova aba com `noopener noreferrer`.

Os projetos permanecem visíveis e todos os links essenciais funcionam sem JavaScript. Os controles que dependem de scripts ficam ocultos nesse caso.
