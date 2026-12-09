import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  linkedSignal,
  viewChild
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Filme } from '../../../Filme';
import { Sessao } from '../../../Sessao';
import { FilmeDestaqueComponent } from '../../home/filme-destaque/filme-destaque.component';
import { correspondeBusca, normalizarBusca } from '../../../validadores/validacao.util';

interface InfoPaginaCategoria {
  titulo: string;
  subtitulo: string;
  descricao: string;
  icone: string;
  iconeInvertido: boolean;
  placeholderBusca: string;
}

export type OrdenacaoCategoria = 'curadoria' | 'recentes' | 'classicos' | 'az';

export interface FiltroRapidoCategoria {
  id: string;
  rotulo: string;
  quantidade: number;
  predicado: (filme: Filme) => boolean;
}

@Component({
  selector: 'app-categoria-vitrine',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, FilmeDestaqueComponent],
  templateUrl: './categoria-vitrine.component.html',
  styleUrl: './categoria-vitrine.component.css',
  host: {
    '(document:keydown)': 'aoPressionarTeclaGlobal($event)'
  }
})
export class CategoriaVitrineComponent {
  readonly categoria = input<string>('NACIONAL');
  readonly filmes = input<Filme[]>([]);
  readonly sessoes = input<Sessao[]>([]);

  readonly campoBuscaInput = viewChild<ElementRef<HTMLInputElement>>('campoBuscaInput');

  readonly termoBusca = linkedSignal<string>(() => {
    this.categoria();
    return '';
  });

  readonly ordenacao = linkedSignal<OrdenacaoCategoria>(() => {
    this.categoria();
    return 'curadoria';
  });

  readonly filtroRapido = linkedSignal<string>(() => {
    this.categoria();
    return 'todos';
  });

  readonly filmeTrailerAtivo = linkedSignal<Filme | null>(() => {
    this.categoria();
    return null;
  });

  private readonly paginas: Record<string, InfoPaginaCategoria> = {
    NACIONAL: {
      titulo: 'CINEMA NACIONAL',
      subtitulo: 'MOSTRA BRASIL INDEPENDENTE',
      descricao:
        'Produções brasileiras autorais de Contagem, Recife, Ceará e São Paulo premiadas no circuito independente.',
      icone: 'img/assets/flag-brazil.svg',
      iconeInvertido: false,
      placeholderBusca: 'Buscar por título, diretor (ex: Kleber, Gabriel), ano ou cidade...'
    },
    INTERNACIONAL: {
      titulo: 'CINEMA INTERNACIONAL',
      subtitulo: 'CIRCUITO MUNDIAL INDEPENDENTE',
      descricao:
        'Obras autorais de Sundance, Cannes, Berlim e Veneza que desafiam a narrativa dos grandes estúdios.',
      icone: 'img/assets/world.svg',
      iconeInvertido: false,
      placeholderBusca: 'Buscar por título, diretor, país (ex: França, Japão) ou ano...'
    },
    THROWBACKS: {
      titulo: 'THROWBACKS CULT',
      subtitulo: 'CLÁSSICOS & RESTAURAÇÕES 35MM',
      descricao:
        'Marcos definitivos do cinema de arte mundial dos anos 80, 90 e 2000 de volta às salas em sessões especiais.',
      icone: 'img/assets/throwback.svg',
      iconeInvertido: true,
      placeholderBusca: 'Buscar clássico por título, diretor (ex: Lynch, Wong Kar-wai) ou ano...'
    }
  };

  readonly opcoesOrdenacao: ReadonlyArray<{ valor: OrdenacaoCategoria; rotulo: string }> = [
    { valor: 'curadoria', rotulo: 'Curadoria' },
    { valor: 'recentes', rotulo: 'Mais recentes' },
    { valor: 'classicos', rotulo: 'Mais antigos' },
    { valor: 'az', rotulo: 'A–Z' }
  ];

  readonly infoAtual = computed<InfoPaginaCategoria>(
    () => this.paginas[this.categoria()] || this.paginas['NACIONAL']
  );

  readonly filmesBase = computed<Filme[]>(() =>
    (this.filmes() || []).map((filme) => ({
      ...filme,
      resenha: filme.resenha || '',
      mostrarSeloJornal: false,
      linhasVazias: false,
      mostrarSetaPlay: true
    }))
  );

  readonly totalFilmesCategoria = computed(() => this.filmesBase().length);

  private readonly sessoesPorFilme = computed<Map<string, Sessao[]>>(() => {
    const mapa = new Map<string, Sessao[]>();
    for (const s of this.sessoes() || []) {
      const id = String(s.filmeId);
      const lista = mapa.get(id);
      if (lista) {
        lista.push(s);
      } else {
        mapa.set(id, [s]);
      }
    }
    return mapa;
  });

  readonly totalSessoesCategoria = computed(() => {
    const ids = new Set(
      (this.filmes() || [])
        .filter((f) => f.id !== undefined && f.id !== null)
        .map((f) => String(f.id))
    );
    return (this.sessoes() || []).filter((s) => ids.has(String(s.filmeId))).length;
  });

  readonly filtrosRapidos = computed<FiltroRapidoCategoria[]>(() => {
    const base = this.filmesBase();
    const total = base.length;
    const chips: FiltroRapidoCategoria[] = [
      {
        id: 'todos',
        rotulo: 'Todos',
        quantidade: total,
        predicado: () => true
      }
    ];

    if (total <= 1) {
      return chips;
    }

    const candidatos: FiltroRapidoCategoria[] = [];
    const sessoesMap = this.sessoesPorFilme();

    const comSessao = base.filter((f) => sessoesMap.has(String(f.id))).length;
    if (comSessao > 0 && comSessao < total) {
      candidatos.push({
        id: 'em-cartaz',
        rotulo: 'Em cartaz',
        quantidade: comSessao,
        predicado: (f) => sessoesMap.has(String(f.id))
      });
    }

    const recentes2022 = base.filter((f) => Number(f.dataAno) >= 2022).length;
    if (recentes2022 > 0 && recentes2022 < total) {
      candidatos.push({
        id: 'recentes-2022',
        rotulo: '2022+',
        quantidade: recentes2022,
        predicado: (f) => Number(f.dataAno) >= 2022
      });
    }

    const anos8090 = base.filter((f) => {
      const ano = Number(f.dataAno);
      return ano >= 1980 && ano <= 1999;
    }).length;
    if (anos8090 > 0 && anos8090 < total) {
      candidatos.push({
        id: 'anos-80-90',
        rotulo: 'Anos 80–90',
        quantidade: anos8090,
        predicado: (f) => {
          const ano = Number(f.dataAno);
          return ano >= 1980 && ano <= 1999;
        }
      });
    }

    const anos2000 = base.filter((f) => Number(f.dataAno) >= 2000 && Number(f.dataAno) <= 2021).length;
    if (anos2000 > 0 && anos2000 < total) {
      candidatos.push({
        id: 'anos-2000',
        rotulo: anos8090 > 0 ? 'Anos 2000+' : 'Até 2021',
        quantidade: anos2000,
        predicado: (f) => Number(f.dataAno) >= 2000 && Number(f.dataAno) <= 2021
      });
    }

    const contagemPaises = new Map<string, number>();
    for (const f of base) {
      const paises = (f.pais || '')
        .split('/')
        .map((p) => p.trim())
        .filter(Boolean);
      for (const p of new Set(paises)) {
        contagemPaises.set(p, (contagemPaises.get(p) || 0) + 1);
      }
    }

    const paisesOrdenados = Array.from(contagemPaises.entries())
      .filter(([, qtd]) => qtd >= 2 && qtd < total)
      .sort((a, b) => b[1] - a[1]);

    for (const [pais, qtd] of paisesOrdenados) {
      const paisNorm = this.normalizar(pais);
      candidatos.push({
        id: `pais-${paisNorm}`,
        rotulo: pais,
        quantidade: qtd,
        predicado: (f) => this.normalizar(f.pais || '').includes(paisNorm)
      });
    }

    const curtos = base.filter((f) => Boolean(f.duracaoMin && f.duracaoMin <= 105)).length;
    if (curtos > 0 && curtos < total) {
      candidatos.push({
        id: 'ate-105',
        rotulo: 'Até 105 min',
        quantidade: curtos,
        predicado: (f) => Boolean(f.duracaoMin && f.duracaoMin <= 105)
      });
    }

    return [...chips, ...candidatos.slice(0, 4)];
  });

  readonly filmesExibidos = computed<Filme[]>(() => {
    const base = this.filmesBase();
    const sessoesMap = this.sessoesPorFilme();
    const chipAtivo = this.filtrosRapidos().find((c) => c.id === this.filtroRapido());

    let filtrados = base;

    if (chipAtivo && chipAtivo.id !== 'todos') {
      filtrados = filtrados.filter(chipAtivo.predicado);
    }

    if (this.termoBusca().trim().length > 0) {
      const consulta = this.termoBusca();
      filtrados = filtrados.filter((f) => {
        const sessoesFilme = sessoesMap.get(String(f.id)) || [];
        const textosSessao = sessoesFilme.map((s) => `${s.cinema} ${s.cidade} ${s.estado}`).join(' ');
        const alvo = `${f.titulo} ${f.diretor || ''} ${f.pais || ''} ${f.dataAno} ${f.resenha || ''} ${textosSessao}`;
        return correspondeBusca(alvo, consulta);
      });
    }

    const ord = this.ordenacao();
    if (ord === 'recentes') {
      return [...filtrados].sort((a, b) => Number(b.dataAno) - Number(a.dataAno));
    }
    if (ord === 'classicos') {
      return [...filtrados].sort((a, b) => Number(a.dataAno) - Number(b.dataAno));
    }
    if (ord === 'az') {
      return [...filtrados].sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
    }
    return filtrados;
  });

  readonly temFiltroAtivo = computed(
    () =>
      this.termoBusca().trim().length > 0 ||
      this.filtroRapido() !== 'todos' ||
      this.ordenacao() !== 'curadoria'
  );

  readonly rotuloFiltroAtivo = computed(() => {
    const chip = this.filtrosRapidos().find((c) => c.id === this.filtroRapido());
    return chip && chip.id !== 'todos' ? chip.rotulo : '';
  });

  atualizarTermoBusca(valor: string): void {
    this.termoBusca.set(valor);
  }

  selecionarFiltroRapido(id: string): void {
    this.filtroRapido.set(this.filtroRapido() === id ? 'todos' : id);
  }

  selecionarOrdenacao(ord: OrdenacaoCategoria): void {
    this.ordenacao.set(ord);
  }

  limparBusca(): void {
    this.termoBusca.set('');
    this.campoBuscaInput()?.nativeElement.focus();
  }

  limparFiltros(): void {
    this.termoBusca.set('');
    this.filtroRapido.set('todos');
    this.ordenacao.set('curadoria');
    this.campoBuscaInput()?.nativeElement.focus();
  }

  aoPressionarTeclaBusca(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      if (this.termoBusca()) {
        event.preventDefault();
        this.termoBusca.set('');
      } else {
        this.campoBuscaInput()?.nativeElement.blur();
      }
    }
  }

  aoPressionarTeclaGlobal(event: KeyboardEvent): void {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    const alvo = event.target as HTMLElement | null;
    if (
      alvo &&
      (alvo.tagName === 'INPUT' ||
        alvo.tagName === 'TEXTAREA' ||
        alvo.tagName === 'SELECT' ||
        alvo.isContentEditable)
    ) {
      return;
    }
    const inputEl = this.campoBuscaInput()?.nativeElement;
    if (inputEl) {
      event.preventDefault();
      inputEl.focus();
      inputEl.select();
    }
  }

  abrirTrailer(filme: Filme): void {
    this.filmeTrailerAtivo.set(filme);
  }

  fecharTrailer(): void {
    this.filmeTrailerAtivo.set(null);
  }

  private normalizar(texto: string): string {
    return normalizarBusca(texto);
  }
}
