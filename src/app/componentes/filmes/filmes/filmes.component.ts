import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Filme } from '../../../Filme';
import { Sessao } from '../../../Sessao';
import { FilmeService } from '../../../servicos/filme.service';
import {
  Coordenada,
  LocalizacaoService,
  OrigemLocalizacao
} from '../../../servicos/localizacao.service';
import { TemaService } from '../../../servicos/tema.service';
import { CampoBuscaDropdownComponent } from '../campo-busca-dropdown/campo-busca-dropdown.component';
import { CategoriaVitrineComponent } from '../categoria-vitrine/categoria-vitrine.component';
import { FilmesItemComponent } from '../filmes-item/filmes-item.component';
import { CinemaPinGrupo, CircuitoCidadeView, SessaoEncontradaView } from '../filmes.types';
import { SessoesResultadosComponent } from '../sessoes-resultados/sessoes-resultados.component';
import { FILMES_FALLBACK } from './filmes-fallback.data';
import { CepOuEnderecoDirective } from '../../../validadores/validacao.directives';
import {
  expandirAliasBusca,
  isValidPostalOrAddress,
  normalizarBusca
} from '../../../validadores/validacao.util';

export type { CinemaPinGrupo, CircuitoCidadeView, SessaoEncontradaView } from '../filmes.types';

@Component({
  selector: 'app-filmes',
  imports: [
    RouterLink,
    FormsModule,
    CepOuEnderecoDirective,
    FilmesItemComponent,
    CampoBuscaDropdownComponent,
    CategoriaVitrineComponent,
    SessoesResultadosComponent
  ],
  templateUrl: './filmes.component.html',
  styleUrl: './filmes.component.css'
})
export class FilmesComponent implements OnInit {
  private filmeService = inject(FilmeService);
  private localizacaoService = inject(LocalizacaoService);
  private temaService = inject(TemaService);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  estado = '';
  cidade = '';
  raioKm = '';
  categoriaAtiva = '';
  filmeIdAtivo = 'f1';
  escopoFilme: 'ativo' | 'todos' = 'ativo';
  outrasSessoesNaRegiao = 0;

  coordenadaGps: Coordenada | null = null;
  localizandoGps = false;
  erroGps = '';
  usandoGps = false;

  termoCepEndereco = '';
  buscandoCep = false;
  erroCep = '';
  origemCep: Extract<Exclude<OrigemLocalizacao, null>, { tipo: 'cep' }> | null = null;

  sessoesEncontradas: SessaoEncontradaView[] = [];
  sessaoSelecionada: SessaoEncontradaView | null = null;
  gruposConfirmados: CinemaPinGrupo[] = [];
  salasOutrasExibicoes: CinemaPinGrupo[] = [];
  cinemaSelecionadoId: string | null = null;
  origemAtiva: OrigemLocalizacao = null;

  estados: string[] = [
    'AC - Acre',
    'AL - Alagoas',
    'AP - Amapá',
    'AM - Amazonas',
    'BA - Bahia',
    'CE - Ceará',
    'DF - Distrito Federal',
    'ES - Espírito Santo',
    'GO - Goiás',
    'MA - Maranhão',
    'MT - Mato Grosso',
    'MS - Mato Grosso do Sul',
    'MG - Minas Gerais',
    'PA - Pará',
    'PB - Paraíba',
    'PR - Paraná',
    'PE - Pernambuco',
    'PI - Piauí',
    'RJ - Rio de Janeiro',
    'RN - Rio Grande do Norte',
    'RS - Rio Grande do Sul',
    'RO - Rondônia',
    'RR - Roraima',
    'SC - Santa Catarina',
    'SP - São Paulo',
    'SE - Sergipe',
    'TO - Tocantins'
  ];

  cidadesPorEstado: Record<string, string[]> = {
    AC: ['Rio Branco'],
    AL: ['Maceió'],
    AP: ['Macapá'],
    AM: ['Manaus'],
    BA: ['Salvador'],
    CE: ['Fortaleza'],
    DF: ['Brasília'],
    ES: ['Vitória'],
    GO: ['Goiânia'],
    MA: ['São Luís'],
    MT: ['Cuiabá'],
    MS: ['Campo Grande'],
    MG: ['Belo Horizonte', 'Contagem', 'Betim', 'Nova Lima', 'Ouro Preto', 'Uberlândia', 'Juiz de Fora'],
    PA: ['Belém'],
    PB: ['João Pessoa'],
    PR: ['Curitiba'],
    PE: ['Recife'],
    PI: ['Teresina'],
    RJ: ['Rio de Janeiro', 'Niterói'],
    RN: ['Natal'],
    RS: ['Porto Alegre'],
    RO: ['Porto Velho'],
    RR: ['Boa Vista'],
    SC: ['Florianópolis'],
    SP: ['São Paulo', 'Campinas', 'Santos'],
    SE: ['Aracaju'],
    TO: ['Palmas']
  };

  raiosKm: string[] = ['5 km', '10 km', '15 km', '25 km', '50 km', '100 km'];

  todosFilmes: Filme[] = FILMES_FALLBACK.map((f) => ({ ...f }));
  filmePrincipal: Filme = { ...FILMES_FALLBACK[0] };
  sugestoes: Filme[] = FILMES_FALLBACK.slice(1, 7);
  filmesCategoria: Filme[] = [];

  todasSessoes: Sessao[] = [
    {
      id: 's1',
      filmeId: 'f1',
      estado: 'MG',
      cidade: 'Belo Horizonte',
      cinema: 'UNA Cine Belas Artes',
      endereco: 'Rua Gonçalves Dias, 1581 - Lourdes',
      horario: '19h30',
      formato: 'Legendado',
      distanciaKm: 4,
      lat: -19.9325,
      lng: -43.9378,
      siteCinema: 'https://www.belasartesbh.com.br/',
      linkIngresso: 'https://www.veloxtickets.com/',
      ingressoGratuito: false
    },
    {
      id: 's2',
      filmeId: 'f1',
      estado: 'MG',
      cidade: 'Belo Horizonte',
      cinema: 'Cine Humberto Mauro',
      endereco: 'Av. Afonso Pena, 1537 - Centro',
      horario: '18h15',
      formato: 'Mostra Especial',
      distanciaKm: 6,
      lat: -19.9245,
      lng: -43.9346,
      siteCinema: 'https://fcs.mg.gov.br/',
      linkIngresso: 'https://site.bileto.sympla.com.br/cinehumbertomauro/',
      ingressoGratuito: true
    },
    {
      id: 's3',
      filmeId: 'f1',
      estado: 'MG',
      cidade: 'Belo Horizonte',
      cinema: 'Cineart Ponteio',
      endereco: 'BR-356, 2500 - Santa Lúcia',
      horario: '21h10',
      formato: 'Legendado',
      distanciaKm: 12,
      lat: -19.9619,
      lng: -43.9417,
      siteCinema: 'https://www.cineart.com.br/',
      linkIngresso: 'https://www.cineart.com.br/programacao',
      ingressoGratuito: false
    }
  ];

  ngOnInit(): void {
    const catRota = String(this.route.snapshot.data['categoria'] || '').trim().toUpperCase();
    if (catRota) {
      this.categoriaAtiva = catRota;
      this.atualizarSugestoes();
    }

    this.route.queryParamMap.subscribe((params) => {
      const catQuery = (params.get('categoria') || '').trim().toUpperCase();
      this.categoriaAtiva = catQuery || catRota;
      this.filmeIdAtivo = (params.get('filme') || 'f1').trim();
      this.atualizarFilmePrincipal();
      this.atualizarSugestoes();
      this.buscarSessoes();
      this.cdr.detectChanges();
    });

    this.filmeService.getFilmes().subscribe({
      next: (lista) => {
        if (lista && lista.length > 0) {
          this.todosFilmes = lista;
          this.atualizarFilmePrincipal();
          this.atualizarSugestoes();
          this.buscarSessoes();
          this.cdr.detectChanges();
        }
      },
      error: () => {}
    });

    this.filmeService.getSessoes().subscribe({
      next: (lista) => {
        if (lista && lista.length > 0) {
          this.todasSessoes = lista;
          this.buscarSessoes();
          this.cdr.detectChanges();
        }
      },
      error: () => {}
    });
  }

  temaEscuroAtivo(): boolean {
    return this.temaService.temaEscuro;
  }

  isCategoryMode(): boolean {
    return ['NACIONAL', 'INTERNACIONAL', 'THROWBACKS'].includes(this.categoriaAtiva);
  }

  aoErrarCapa(evento: Event): void {
    FilmeService.aplicarCapaFallback(evento, this.filmePrincipal);
  }

  filmesDaCategoria(): Filme[] {
    return this.todosFilmes
      .filter((f) => f.id !== 'f2' && f.categoria === this.categoriaAtiva)
      .map((f) => ({
        ...f,
        capa: f.capa || 'img/capa-sometimes.jpg',
        trailerImg: f.trailerImg || 'img/trailer-sometimes.jpg'
      }));
  }

  private atualizarFilmePrincipal(): void {
    const encontrado =
      this.todosFilmes.find((f) => String(f.id) === this.filmeIdAtivo) ||
      this.todosFilmes.find((f) => f.id === 'f1') ||
      this.todosFilmes[0];
    if (encontrado) {
      this.filmePrincipal = {
        ...encontrado,
        capa: encontrado.capa || 'img/capa-sometimes.jpg',
        trailerImg: encontrado.trailerImg || 'img/trailer-sometimes.jpg'
      };
    }
  }

  private atualizarSugestoes(): void {
    const categoriasValidas = ['NACIONAL', 'INTERNACIONAL', 'THROWBACKS'];
    const base = this.todosFilmes.filter((f) => f.id !== 'f2');

    if (categoriasValidas.includes(this.categoriaAtiva)) {
      this.filmesCategoria = this.filmesDaCategoria();
      this.sugestoes = this.filmesCategoria;
      return;
    }

    this.filmesCategoria = [];
    const idAtivo = String(this.filmePrincipal?.id || 'f1');
    const semPrincipal = base.filter((f) => String(f.id) !== idAtivo).slice(0, 6);
    this.sugestoes = semPrincipal.map((f) => ({
      ...f,
      capa: f.capa || 'img/capa-sometimes.jpg'
    }));
  }

  private normalizar(texto: string): string {
    return normalizarBusca(texto);
  }

  cidadesDisponiveis(): string[] {
    const uf = this.estado.trim().slice(0, 2).toUpperCase();
    if (this.cidadesPorEstado[uf]) {
      return this.cidadesPorEstado[uf];
    }
    return Object.values(this.cidadesPorEstado).flat();
  }

  aoMudarEstado(valor: string): void {
    this.estado = valor;
    const uf = valor.trim().slice(0, 2).toUpperCase();
    const cidades = this.cidadesPorEstado[uf];
    this.cidade = cidades?.[0] || '';
    this.raioKm = '25 km';
    this.coordenadaGps = null;
    this.usandoGps = false;
    this.erroGps = '';
    this.origemCep = null;
    this.erroCep = '';
    this.buscarSessoes();
  }

  aoMudarCidade(valor: string): void {
    this.cidade = valor;
    const cidadeNormalizada = this.normalizar(valor);
    const estadoDaCidade = Object.entries(this.cidadesPorEstado).find(([, cidades]) =>
      cidades.some((cidade) => this.normalizar(cidade) === cidadeNormalizada)
    )?.[0];
    if (estadoDaCidade) {
      this.estado = this.estados.find((estado) => estado.startsWith(`${estadoDaCidade} `)) || estadoDaCidade;
    }
    this.raioKm = '25 km';
    this.coordenadaGps = null;
    this.usandoGps = false;
    this.erroGps = '';
    this.origemCep = null;
    this.erroCep = '';
    this.buscarSessoes();
  }

  aoMudarRaio(valor: string): void {
    this.raioKm = valor;
    this.buscarSessoes();
  }

  aoTrocarFilme(filmeId: string): void {
    const idLimpo = (filmeId || '').trim();
    if (!idLimpo || idLimpo === this.filmeIdAtivo) {
      return;
    }
    this.filmeIdAtivo = idLimpo;
    this.escopoFilme = 'ativo';
    this.atualizarFilmePrincipal();
    this.atualizarSugestoes();
    this.buscarSessoes();
  }

  definirEscopoFilme(escopo: 'ativo' | 'todos'): void {
    this.escopoFilme = escopo;
    this.buscarSessoes();
  }

  cidadesComFilmeAtivo(): CircuitoCidadeView[] {
    const idAtivo = String(this.filmePrincipal?.id || this.filmeIdAtivo);
    const mapa = new Map<string, CircuitoCidadeView>();

    for (const s of this.todasSessoes) {
      if (String(s.filmeId) !== idAtivo) {
        continue;
      }
      const uf = (s.estado || '').trim().toUpperCase();
      const cidade = (s.cidade || '').trim();
      const chave = `${uf}::${this.normalizar(cidade)}`;
      const existente = mapa.get(chave);
      if (existente) {
        existente.quantidade += 1;
        continue;
      }
      const estadoLabel = this.estados.find((e) => e.startsWith(`${uf} `)) || uf;
      mapa.set(chave, { uf, estadoLabel, cidade, quantidade: 1 });
    }

    return Array.from(mapa.values());
  }

  totalSessoesFilmeAtivo(): number {
    const idAtivo = String(this.filmePrincipal?.id || this.filmeIdAtivo);
    return this.todasSessoes.filter((s) => String(s.filmeId) === idAtivo).length;
  }

  selecionarCidadeCircuito(circuito: CircuitoCidadeView): void {
    this.estado = circuito.estadoLabel;
    this.cidade = circuito.cidade;
    if (!this.raioKm) {
      this.raioKm = '25 km';
    }
    this.coordenadaGps = null;
    this.usandoGps = false;
    this.erroGps = '';
    this.origemCep = null;
    this.erroCep = '';
    this.escopoFilme = 'ativo';
    this.buscarSessoes();
  }

  cidadeCircuitoAtiva(circuito: CircuitoCidadeView): boolean {
    return (
      !this.usandoGps &&
      !this.origemCep &&
      this.estado.trim().slice(0, 2).toUpperCase() === circuito.uf &&
      this.normalizar(this.cidade) === this.normalizar(circuito.cidade)
    );
  }

  cinemasUnicosEncontrados(): number {
    return this.gruposConfirmados.length;
  }

  raioNumerico(): number {
    return parseInt(this.raioKm, 10) || 25;
  }

  resumoRegiaoBusca(): string {
    const raio = this.raioKm ? ` num raio de ${this.raioKm}` : '';
    if (this.origemCep) {
      return `${this.origemCep.rotulo}${raio}`;
    }
    if (this.usandoGps) {
      return `sua localização GPS${raio}`;
    }
    if (this.cidade.trim() && this.estado.trim()) {
      const uf = this.estado.trim().slice(0, 2).toUpperCase();
      return `${this.cidade.trim()}/${uf}${raio}`;
    }
    if (this.estado.trim()) {
      return `${this.estado.trim()}${raio}`;
    }
    return 'região selecionada';
  }

  selecionarCinema(cinemaId: string): void {
    this.cinemaSelecionadoId = cinemaId;
    const grupo = this.gruposConfirmados.find((g) => g.id === cinemaId);
    if (grupo && grupo.sessoes.length > 0) {
      this.sessaoSelecionada = grupo.sessoes[0];
    }
    this.cdr.markForCheck();
  }

  selecionarSessaoMapa(sessao: SessaoEncontradaView): void {
    this.sessaoSelecionada = sessao;
    const grupoId = this.gerarIdGrupoCinema(sessao.cinema, sessao.cidade, sessao.estado);
    this.cinemaSelecionadoId = grupoId;
    this.cdr.markForCheck();
  }

  rolarParaMapa(): void {
    if (typeof document === 'undefined') {
      return;
    }
    const alvo = document.getElementById('palcoCinemasMapa');
    alvo?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  focarSessaoERolar(sessao: SessaoEncontradaView): void {
    this.selecionarSessaoMapa(sessao);
    this.rolarParaMapa();
  }

  async buscarPorCepOuEndereco(form?: NgForm): Promise<void> {
    if (this.buscandoCep) {
      return;
    }
    if (form?.invalid || !isValidPostalOrAddress(this.termoCepEndereco)) {
      form?.control.markAllAsTouched();
      this.erroCep = 'Informe um CEP válido (ex: 30130-010) ou endereço com ao menos 3 caracteres.';
      this.cdr.detectChanges();
      return;
    }
    this.buscandoCep = true;
    this.erroCep = '';
    this.cdr.detectChanges();

    try {
      const res = await this.localizacaoService.resolverCepOuEndereco(this.termoCepEndereco);
      if (!res.ok || !res.origem || res.origem.tipo !== 'cep') {
        this.erroCep = res.erro || 'Não foi possível localizar esse CEP ou endereço.';
        return;
      }

      this.origemCep = res.origem;
      this.coordenadaGps = null;
      this.usandoGps = false;
      this.erroGps = '';
      if (res.origem.estado) {
        this.estado = res.origem.estado;
      }
      if (res.origem.cidade) {
        this.cidade = res.origem.cidade;
      }
      if (!this.raioKm) {
        this.raioKm = '25 km';
      }
      this.buscarSessoes();
    } finally {
      this.buscandoCep = false;
      this.cdr.detectChanges();
    }
  }

  limparCep(): void {
    this.termoCepEndereco = '';
    this.origemCep = null;
    this.erroCep = '';
    this.buscarSessoes();
  }

  async usarMinhaLocalizacao(): Promise<void> {
    if (this.localizandoGps) {
      return;
    }
    this.localizandoGps = true;
    this.erroGps = '';
    this.cdr.detectChanges();

    try {
      const coord = await this.localizacaoService.obterLocalizacaoAtual();
      this.coordenadaGps = coord;
      this.usandoGps = true;
      this.origemCep = null;
      this.erroCep = '';
      const referencia = this.localizacaoService.encontrarCidadeMaisProxima(coord.lat, coord.lng);
      this.estado = referencia.estadoLabel;
      this.cidade = referencia.cidade;
      if (!this.raioKm) {
        this.raioKm = '25 km';
      }
      this.buscarSessoes();
    } catch (err) {
      this.erroGps =
        err instanceof Error ? err.message : 'Não foi possível obter sua localização no momento.';
    } finally {
      this.localizandoGps = false;
      this.cdr.detectChanges();
    }
  }

  limparGps(): void {
    this.coordenadaGps = null;
    this.usandoGps = false;
    this.erroGps = '';
    this.buscarSessoes();
  }

  ampliarRaioPara50Ou100Km(): void {
    const atual = parseInt(this.raioKm, 10) || 0;
    this.raioKm = atual < 50 ? '50 km' : '100 km';
    this.buscarSessoes();
  }

  legendaKendall(): string {
    if (!this.estado.trim() && !this.cidade.trim() && !this.usandoGps && !this.origemCep) {
      return '[L to the GPS: escolhe a cidade e deixa o mapa trabalhar]';
    }
    if (this.salasOutrasExibicoes.length > 0 && this.escopoFilme === 'ativo') {
      return '[tem cinema por perto; esse filme ficou fora do grupo do WhatsApp]';
    }
    const limite = parseInt(this.raioKm, 10) || 0;
    if (limite > 0 && limite <= 10) {
      return `[raio de ${this.raioKm}: nem o helicóptero dos Roy chega tão rápido]`;
    }
    if (this.cidade.trim()) {
      return `[sem sessão em ${this.cidade.trim()}. alguém põe isso na pauta da próxima reunião]`;
    }
    return '[nenhuma sessão confirmada. vamos chamar isso de estratégia de janela]';
  }

  private obterTituloFilme(filmeId: string): string {
    const encontrado = this.todosFilmes.find((f) => String(f.id) === String(filmeId));
    return encontrado ? encontrado.titulo : 'Sessão altCine';
  }

  private formatarDistancia(distanciaKm: number): string {
    if (!Number.isFinite(distanciaKm) || distanciaKm <= 0) {
      return '< 1 km';
    }
    return Number.isInteger(distanciaKm)
      ? `${distanciaKm} km`
      : `${distanciaKm.toFixed(1).replace('.', ',')} km`;
  }

  private gerarIdGrupoCinema(cinema: string, cidade: string, estado: string): string {
    return `${this.normalizar(cinema)}__${this.normalizar(cidade)}__${this.normalizar(estado)}`
      .replace(/[^a-z0-9_]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  private extrairBairro(endereco: string): string {
    const partes = (endereco || '').split(' - ');
    return partes.length > 1 ? partes[partes.length - 1].trim() : '';
  }

  private converterParaSessaoView(
    sessao: Sessao,
    dist: number,
    origem: OrigemLocalizacao
  ): SessaoEncontradaView {
    const tituloFilme = this.obterTituloFilme(sessao.filmeId);
    const coord = this.localizacaoService.coordenadaSessao(sessao);
    return {
      id: sessao.id,
      filmeId: String(sessao.filmeId),
      tituloFilme,
      cinema: sessao.cinema,
      endereco: sessao.endereco,
      cidade: sessao.cidade,
      estado: sessao.estado,
      horario: sessao.horario,
      formato: sessao.formato,
      distanciaKm: dist,
      distanciaTexto: this.formatarDistancia(dist),
      lat: coord ? coord.lat : null,
      lng: coord ? coord.lng : null,
      mapaUrl: this.localizacaoService.linkMapaSessao(sessao),
      rotaUrl: this.localizacaoService.linkRotasMapaSessao(sessao, origem),
      siteCinema: this.localizacaoService.linkSiteCinema(sessao),
      linkIngresso: this.localizacaoService.linkIngressoSessao(sessao, tituloFilme),
      ingressoGratuito: Boolean(sessao.ingressoGratuito)
    };
  }

  private agruparPorCinema(
    itens: Array<{ sessao: Sessao; dist: number }>,
    origem: OrigemLocalizacao
  ): CinemaPinGrupo[] {
    const mapa = new Map<string, CinemaPinGrupo>();

    for (const item of itens) {
      const { sessao, dist } = item;
      const view = this.converterParaSessaoView(sessao, dist, origem);
      const id = this.gerarIdGrupoCinema(sessao.cinema, sessao.cidade, sessao.estado);
      const existente = mapa.get(id);

      if (existente) {
        existente.sessoes.push(view);
        if (dist < existente.distanciaKm) {
          existente.distanciaKm = dist;
          existente.distanciaTexto = this.formatarDistancia(dist);
        }
        const titulos = Array.from(new Set(existente.sessoes.map((s) => s.tituloFilme)));
        existente.titulosResumo = titulos.join(', ');
        continue;
      }

      const coord = this.localizacaoService.coordenadaSessao(sessao) || { lat: -19.9167, lng: -43.9345 };
      mapa.set(id, {
        id,
        cinema: sessao.cinema,
        endereco: sessao.endereco,
        bairro: this.extrairBairro(sessao.endereco),
        cidade: sessao.cidade,
        estado: sessao.estado,
        lat: coord.lat,
        lng: coord.lng,
        distanciaKm: dist,
        distanciaTexto: this.formatarDistancia(dist),
        siteCinema: view.siteCinema,
        mapaUrl: view.mapaUrl,
        rotaUrl: view.rotaUrl,
        sessoes: [view],
        titulosResumo: view.tituloFilme
      });
    }

    return Array.from(mapa.values()).sort((a, b) => a.distanciaKm - b.distanciaKm);
  }

  buscarSessoes(): void {
    const estadoTexto = this.normalizar(this.estado);
    const cidadeTexto = this.normalizar(this.cidade);
    const limiteKm = parseInt(this.raioKm, 10) || 0;

    if (!estadoTexto && !cidadeTexto && !this.coordenadaGps && !this.origemCep) {
      this.origemAtiva = null;
      this.sessoesEncontradas = [];
      this.gruposConfirmados = [];
      this.salasOutrasExibicoes = [];
      this.outrasSessoesNaRegiao = 0;
      this.cinemaSelecionadoId = null;
      this.sessaoSelecionada = null;
      this.cdr.markForCheck();
      return;
    }

    const ufPrefixo = this.estado.trim().slice(0, 2).toUpperCase();
    const hasValidState = Boolean(this.cidadesPorEstado[ufPrefixo]);

    const origem: OrigemLocalizacao = this.coordenadaGps
      ? { tipo: 'gps', lat: this.coordenadaGps.lat, lng: this.coordenadaGps.lng, rotulo: 'GPS' }
      : this.origemCep
        ? this.origemCep
        : cidadeTexto
          ? { tipo: 'cidade', uf: hasValidState ? ufPrefixo : '', cidade: this.cidade }
          : null;

    this.origemAtiva = origem;

    const porLocalizacao: Array<{ sessao: Sessao; dist: number }> = [];

    for (const s of this.todasSessoes) {
      const dist = this.localizacaoService.calcularDistanciaSessao(s, origem);

      if (this.coordenadaGps || this.origemCep) {
        const raioEfetivo = limiteKm > 0 ? limiteKm : 25;
        if (dist <= raioEfetivo) {
          porLocalizacao.push({ sessao: s, dist });
        }
        continue;
      }

      if (hasValidState && s.estado.toUpperCase() !== ufPrefixo) {
        continue;
      }
      if (!hasValidState && estadoTexto) {
        const ufSessao = this.normalizar(s.estado);
        const matchMinas = estadoTexto.includes('minas gerais') && ufSessao === 'mg';
        if (ufSessao !== estadoTexto && !matchMinas) {
          continue;
        }
      }

      if (cidadeTexto) {
        const cidadeSessao = this.normalizar(s.cidade);
        const cidadeAlvo = expandirAliasBusca(cidadeTexto);
        const mesmaCidade = cidadeSessao.includes(cidadeAlvo);
        if (mesmaCidade) {
          if (limiteKm <= 0 || dist <= limiteKm) {
            porLocalizacao.push({ sessao: s, dist });
          }
          continue;
        }

        if (limiteKm > 0 && this.localizacaoService.buscarCoordenadaCidade(ufPrefixo, this.cidade)) {
          if (dist <= limiteKm) {
            porLocalizacao.push({ sessao: s, dist });
          }
        }
        continue;
      }

      if (limiteKm <= 0 || dist <= limiteKm) {
        porLocalizacao.push({ sessao: s, dist });
      }
    }

    const idAtivo = String(this.filmePrincipal?.id || 'f1');
    const doFilmeAtivo = porLocalizacao.filter((item) => String(item.sessao.filmeId) === idAtivo);
    this.outrasSessoesNaRegiao = Math.max(0, porLocalizacao.length - doFilmeAtivo.length);

    const selecionadas = (this.escopoFilme === 'todos' ? porLocalizacao : doFilmeAtivo).sort(
      (a, b) => a.dist - b.dist
    );

    this.sessoesEncontradas = selecionadas.map(({ sessao, dist }) =>
      this.converterParaSessaoView(sessao, dist, origem)
    );
    this.gruposConfirmados = this.agruparPorCinema(selecionadas, origem);

    if (this.escopoFilme === 'ativo') {
      const idsConfirmados = new Set(this.gruposConfirmados.map((g) => g.id));
      const outras = porLocalizacao.filter(
        (item) =>
          String(item.sessao.filmeId) !== idAtivo &&
          !idsConfirmados.has(
            this.gerarIdGrupoCinema(item.sessao.cinema, item.sessao.cidade, item.sessao.estado)
          )
      );
      this.salasOutrasExibicoes = this.agruparPorCinema(outras, origem);
    } else {
      this.salasOutrasExibicoes = [];
    }

    this.sincronizarSelecao();
    this.cdr.markForCheck();
  }

  private sincronizarSelecao(): void {
    if (this.gruposConfirmados.length === 0) {
      this.cinemaSelecionadoId = null;
      this.sessaoSelecionada = null;
      return;
    }
    const mantido = this.cinemaSelecionadoId
      ? this.gruposConfirmados.find((g) => g.id === this.cinemaSelecionadoId)
      : null;
    const escolhido = mantido || this.gruposConfirmados[0];
    this.cinemaSelecionadoId = escolhido.id;
    this.sessaoSelecionada = escolhido.sessoes[0] || null;
  }
}
