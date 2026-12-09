<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/img/assets/logo-main-darkmode.svg" />
  <source media="(prefers-color-scheme: light)" srcset="public/img/assets/logo-main.svg" />
  <img src="public/img/assets/logo-main.svg" alt="altCine" width="210" />
</picture>

<p>
  <strong>Catálogo e comunidade de cinema alternativo e independente em Angular.</strong><br />
  Curadoria de filmes, busca de sessões em cinemas próximos com mapa interativo, reviews de usuários e planos de assinatura.
</p>

<p>
  <a href="https://altcine.pages.dev"><strong>altcine.pages.dev</strong></a> &middot;
  <a href="#visao-geral">Visão geral</a> &middot;
  <a href="#funcionalidades">Funcionalidades</a> &middot;
  <a href="#arquitetura">Arquitetura</a> &middot;
  <a href="#execucao">Execução local</a> &middot;
  <a href="#contas">Contas de teste</a>
</p>

<br />

<img src="docs/home-assinante.png" alt="Página inicial do altCine" width="960" />

</div>

<hr />

<h2 id="visao-geral">Visão geral</h2>

<p>
  O <strong>altCine</strong> é uma aplicação web de catálogo, busca de sessões e avaliações voltada ao cinema alternativo e independente — cobrindo produções nacionais, internacionais e <em>throwbacks</em>, com consulta de sessões em cartaz por cidade, CEP ou GPS e mural de reviews.
</p>

<p>A navegação é dividida em três perfis de acesso:</p>

<ul>
  <li><strong>Visitante:</strong> acessa a página inicial com os filmes em destaque e o bloco sobre a história do cinema alternativo, consulta categorias, pesquisa sessões no mapa, assiste a trailers, lê reviews e envia sugestões no rodapé.</li>
  <li><strong>Membro cadastrado (Normie, Apreciador ou Cinéfilo):</strong> publica, edita e exclui seus próprios reviews, alterna o plano e edita dados da conta e foto de perfil. Assinantes pagos têm remoção dos anúncios e feed completo de reviews na Home.</li>
  <li><strong>Administrador (<code>@admin</code>):</strong> gerencia filmes, sessões e sugestões em <code>/gerenciar</code>.</li>
</ul>

<h2 id="funcionalidades">Funcionalidades</h2>

<table>
  <thead>
    <tr>
      <th align="left" width="50%">Catálogo e Curadoria</th>
      <th align="left" width="50%">Busca de Sessões e Mapa</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td valign="top">
        <ul>
          <li>Página inicial com filmes em destaque, resenha completa da curadoria e player flutuante de trailer do YouTube.</li>
          <li>Vitrines separadas para <strong>Nacional</strong>, <strong>Internacional</strong> e <strong>Throwbacks</strong>.</li>
          <li>Busca em tempo real por título, direção, país, ano ou cidade, com normalização de acentos e reconhecimento de abreviações (<code>bh</code>, <code>sp</code>, <code>rj</code>, <code>poa</code>) e atalhos <kbd>/</kbd> e <kbd>Esc</kbd>.</li>
          <li>Filtros rápidos por status em cartaz, faixa de ano, país e duração, além de ordenação por curadoria, data ou ordem alfabética.</li>
        </ul>
      </td>
      <td valign="top">
        <ul>
          <li>Filtragem por Estado, Cidade (com autocomplete), raio em quilômetros, CEP/endereço ou localização atual via Geolocation API.</li>
          <li>Consulta de CEP via <strong>ViaCEP</strong> e geocodificação via <strong>OpenStreetMap Nominatim</strong> com tabelas locais de fallback.</li>
          <li>Cálculo de distância entre o usuário e cada sala pela fórmula de Haversine.</li>
          <li>Mapa interativo renderizado em <code>&lt;canvas&gt;</code> com tiles do OpenStreetMap, marcadores clicáveis, zoom e links diretos para ingresso, site oficial e rota no Google Maps.</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

<table>
  <thead>
    <tr>
      <th align="left" width="50%">Comunidade e Planos</th>
      <th align="left" width="50%">Conta, Validações e Administração</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td valign="top">
        <ul>
          <li>Ficha completa em <code>/filmes/:id</code> com cálculo de média no <strong>Tomatômetro altCine</strong> (escala de 1 a 5 tomates).</li>
          <li>CRUD completo de reviews: publicação, edição e exclusão com confirmação em duas etapas, persistidos na API JSON.</li>
          <li>Comparativo de três planos (<strong>Normie</strong> gratuito, <strong>Apreciador</strong> R&#36; 24,90/mês e <strong>Cinéfilo</strong> R&#36; 49,90/mês) com atualização imediata da assinatura.</li>
          <li>Caixa de sugestões no rodapé com contador de caracteres, atalho <kbd>Ctrl</kbd> + <kbd>Enter</kbd> e persistência em <code>/sugestoes</code>.</li>
        </ul>
      </td>
      <td valign="top">
        <ul>
          <li>9 formulários <strong>Template-Driven</strong> (<code>FormsModule</code>, <code>ngForm</code>, <code>ngModel</code>) com bloqueio de envio enquanto houver campos inválidos.</li>
          <li>Diretivas customizadas em <code>NG_VALIDATORS</code> combinando expressões regulares e a biblioteca <code>validator</code> (senha forte com checklist em tempo real, e-mail, CEP, UF, horário, data no calendário e link/ID do YouTube).</li>
          <li>Perfil protegido por <code>authGuard</code> com edição de conta, alteração de senha, upload de avatar redimensionado em <code>&lt;canvas&gt;</code> (256&times;256) e listagem <em>Meus Reviews</em>.</li>
          <li>Painel <code>/gerenciar</code> protegido por <code>adminGuard</code> para CRUD de filmes (incluindo busca de capa em alta resolução via IMDb), sessões e moderação de sugestões.</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

<h2 id="arquitetura">Stack e arquitetura</h2>

<p>
  O projeto adota <strong>Standalone Components</strong> (sem <code>AppModule</code>), carregamento sob demanda nas rotas via <code>loadComponent</code> e comunicação com a API REST local do <code>json-server</code> através do <code>HttpClient</code> registrado em <code>app.config.ts</code>. A base em <code>db.json</code> conta com 19 filmes, 32 sessões em 12 cidades (9 estados), 36 reviews, 19 usuários, 3 planos e 7 sugestões iniciais.
</p>

<table>
  <thead>
    <tr>
      <th align="left">Camada</th>
      <th align="left">Tecnologia</th>
      <th align="left">Uso no projeto</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Framework</td>
      <td>Angular <code>22.2</code> / TypeScript <code>6.0</code></td>
      <td>Componentes standalone, rotas lazy, guards funcionais, diretivas <code>@if</code> / <code>@for</code> e <code>HttpClient</code></td>
    </tr>
    <tr>
      <td>Estado e HTTP</td>
      <td>RxJS <code>7.8</code></td>
      <td>Operadores reativos nas chamadas HTTP e gerenciamento de sessão via <code>BehaviorSubject</code></td>
    </tr>
    <tr>
      <td>Validação</td>
      <td><code>validator 13.15</code> + Regex</td>
      <td>Diretivas registradas em <code>NG_VALIDATORS</code> (<code>isEmail</code>, <code>isStrongPassword</code>, <code>isURL</code>, <code>isPostalCode</code>)</td>
    </tr>
    <tr>
      <td>Interface</td>
      <td>Bootstrap <code>5.3</code> + CSS próprio</td>
      <td>Grid responsivo e identidade visual customizada a partir do protótipo no Figma</td>
    </tr>
    <tr>
      <td>API local</td>
      <td><code>json-server 1.0-beta</code></td>
      <td>Persistência REST sobre <code>db.json</code> na porta <code>3000</code></td>
    </tr>
    <tr>
      <td>Testes</td>
      <td>Vitest <code>5.0</code> + <code>jsdom</code></td>
      <td>Testes unitários de serviços, guards, validadores e componentes via <code>ng test</code></td>
    </tr>
  </tbody>
</table>

<details>
  <summary><strong>Mapa de rotas e proteção de acesso</strong></summary>
  <br />
  <table>
    <thead>
      <tr>
        <th align="left">Rota</th>
        <th align="left">Guard</th>
        <th align="left">Descrição</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><code>/</code> e <code>/home</code></td>
        <td>Pública</td>
        <td>Página inicial com destaques e bloco editorial (visitantes) ou feed de reviews recentes (assinantes)</td>
      </tr>
      <tr>
        <td><code>/filmes</code></td>
        <td>Pública</td>
        <td>Busca de sessões em cinemas próximos com mapa interativo</td>
      </tr>
      <tr>
        <td><code>/nacional</code>, <code>/internacional</code>, <code>/throwbacks</code></td>
        <td>Pública</td>
        <td>Vitrines filtradas por categoria com busca e ordenação</td>
      </tr>
      <tr>
        <td><code>/filmes/:id</code></td>
        <td>Pública</td>
        <td>Ficha completa do filme, trailer, Tomatômetro e mural/CRUD de reviews</td>
      </tr>
      <tr>
        <td><code>/planos</code></td>
        <td>Pública</td>
        <td>Comparativo e troca de plano de assinatura</td>
      </tr>
      <tr>
        <td><code>/login</code> e <code>/cadastro</code></td>
        <td>Pública</td>
        <td>Autenticação e criação de conta com validação de senha forte</td>
      </tr>
      <tr>
        <td><code>/perfil</code></td>
        <td><code>authGuard</code></td>
        <td>Cartão de membro, foto de perfil, dados da conta, alteração de senha e <em>Meus Reviews</em></td>
      </tr>
      <tr>
        <td><code>/gerenciar</code></td>
        <td><code>adminGuard</code></td>
        <td>Painel administrativo de filmes, sessões e sugestões (restrito a <code>@admin</code>)</td>
      </tr>
    </tbody>
  </table>
</details>

<details>
  <summary><strong>Serviços e endpoints da API (<code>http://localhost:3000</code>)</strong></summary>
  <br />
  <table>
    <thead>
      <tr>
        <th align="left">Service</th>
        <th align="left">Endpoints / Integrações</th>
        <th align="left">Responsabilidade</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><code>FilmeService</code></td>
        <td><code>GET/POST/PATCH/DELETE /filmes</code>, <code>/sessoes</code>, IMDb, YouTube</td>
        <td>CRUD de filmes e sessões, busca de capas em alta resolução e geração de thumbnails</td>
      </tr>
      <tr>
        <td><code>ReviewService</code></td>
        <td><code>GET/POST/PATCH/DELETE /reviews</code></td>
        <td>Listagem geral, filtro por <code>filmeId</code> ou <code>usuarioId</code> e operações de escrita</td>
      </tr>
      <tr>
        <td><code>UsuarioService</code></td>
        <td><code>GET/POST/PATCH/DELETE /usuarios</code> + <code>localStorage</code></td>
        <td>Login, cadastro, edição de perfil/plano/avatar e sincronização de sessão (<code>usuarioAtual$</code>)</td>
      </tr>
      <tr>
        <td><code>PlanoService</code></td>
        <td><code>GET /planos</code></td>
        <td>Carregamento e ordenação dos três planos de assinatura</td>
      </tr>
      <tr>
        <td><code>SugestaoService</code></td>
        <td><code>GET/POST/DELETE /sugestoes</code></td>
        <td>Registro de sugestões pelo rodapé e moderação no painel administrativo</td>
      </tr>
      <tr>
        <td><code>LocalizacaoService</code></td>
        <td>ViaCEP, OpenStreetMap Nominatim, Geolocation API</td>
        <td>Busca por CEP, geocodificação com fallback local e cálculo de distância (Haversine)</td>
      </tr>
    </tbody>
  </table>
</details>

<details>
  <summary><strong>Estrutura de diretórios</strong></summary>

```text
altCine/
├── db.json                          # Base JSON servida pelo json-server
├── docs/
│   └── home-assinante.png
├── public/img/                      # Logos, ícones SVG e capas de filmes
└── src/app/
    ├── app.config.ts                # provideRouter() e provideHttpClient()
    ├── app.routes.ts                # Definição de rotas lazy e guards
    ├── Filme.ts / Sessao.ts / ...   # Modelos e interfaces TypeScript
    ├── guards/                      # authGuard e adminGuard
    ├── servicos/                    # Classes de serviço com HttpClient
    ├── validadores/                 # Diretivas NG_VALIDATORS e utilitários regex/validator
    └── componentes/
        ├── home/                    # Home, destaque, história, feed de reviews e trailer
        ├── filmes/                  # Vitrines, ficha do filme, mapa <canvas> e sessões
        ├── login/ e cadastro/       # Formulários de autenticação e criação de conta
        ├── planos/ e perfil/        # Assinaturas e gerenciamento da conta
        ├── gerenciar/               # Painel administrativo (Filmes, Sessões, Sugestões)
        └── header/, footer/, youtube-player/
```

</details>

<h2 id="execucao">Execução local</h2>

<p><strong>Pré-requisitos:</strong> Node.js 22+ e npm.</p>

```bash
# 1. Instalar dependências
npm install

# 2. Subir simultaneamente o json-server (:3000) e o servidor Angular (:4200)
npm run dev
```

<p>Aplicação em <code>http://localhost:4200</code> e API REST em <code>http://localhost:3000</code>.</p>

<p>Scripts disponíveis no <code>package.json</code>:</p>

<table>
  <thead>
    <tr>
      <th align="left">Comando</th>
      <th align="left">Descrição</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>npm run dev</code></td>
      <td>Executa <code>json-server</code> (porta <code>3000</code>) e <code>ng serve</code> (porta <code>4200</code>) em paralelo via <code>concurrently</code></td>
    </tr>
    <tr>
      <td><code>npm run api</code></td>
      <td>Inicia apenas a API REST do <code>json-server</code> em <code>http://localhost:3000</code></td>
    </tr>
    <tr>
      <td><code>npm start</code></td>
      <td>Inicia apenas o servidor de desenvolvimento Angular em <code>http://localhost:4200</code></td>
    </tr>
    <tr>
      <td><code>npm run build</code></td>
      <td>Gera o build de produção em <code>dist/</code></td>
    </tr>
    <tr>
      <td><code>npm test</code></td>
      <td>Executa a suíte de testes unitários com Vitest</td>
    </tr>
  </tbody>
</table>

<h2 id="contas">Contas de teste</h2>

<p>O <code>db.json</code> já inclui contas para testar cada perfil:</p>

<table>
  <thead>
    <tr>
      <th align="left">Perfil</th>
      <th align="left">Usuário</th>
      <th align="left">Senha</th>
      <th align="left">Plano / Permissão</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Membro assinante</td>
      <td><code>croiftop</code></td>
      <td><code>Cine@2026</code></td>
      <td>Cinéfilo (sem anúncios, feed completo na Home, 3 reviews publicados)</td>
    </tr>
    <tr>
      <td>Administrador</td>
      <td><code>admin</code></td>
      <td><code>Admin@2026</code></td>
      <td>Acesso ao painel administrativo em <code>/gerenciar</code></td>
    </tr>
  </tbody>
</table>

<p>Para testar a busca de sessões por localização em <code>/filmes</code>, um CEP de referência com salas cadastradas próximas é <code>30130-010</code> (Belo Horizonte/MG).</p>

<hr />

<p align="center">
  <sub>Desenvolvido por <strong>Leonardo Nápoles</strong> — Ciência da Computação, Universidade FUMEC.</sub>
</p>
