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
import { correspondeBusca } from '../../../validadores/validacao.util';

interface InfoPaginaCategoria {
  titulo: string;
  descricao: string;
  icone: string;
  iconeInvertido: boolean;
  placeholderBusca: string;
}

export type OrdenacaoCategoria = 'curadoria' | 'recentes' | 'classicos' | 'az';

@Component({
  selector: 'app-categoria-vitrine',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, FilmeDestaqueComponent],
  templateUrl: './categoria-vitrine.component.html',
  styleUrl: './categoria-vitrine.component.css'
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
      descricao: 'Filmes brasileiros fora do circuito comercial.',
      icone: 'img/assets/flag-brazil.svg',
      iconeInvertido: false,
      placeholderBusca: 'Buscar por título, diretor ou ano...'
    },
    INTERNACIONAL: {
      titulo: 'CINEMA INTERNACIONAL',
      descricao: 'Produções independentes de festivais pelo mundo.',
      icone: 'img/assets/world.svg',
      iconeInvertido: false,
      placeholderBusca: 'Buscar por título, diretor ou país...'
    },
    THROWBACKS: {
      titulo: 'THROWBACKS',
      descricao: 'Clássicos e cult dos anos 80, 90 e 2000.',
      icone: 'img/assets/throwback.svg',
      iconeInvertido: true,
      placeholderBusca: 'Buscar por título, diretor ou ano...'
    }
  };

  readonly opcoesOrdenacao: ReadonlyArray<{ valor: OrdenacaoCategoria; rotulo: string }> = [
    { valor: 'curadoria', rotulo: 'Padrão' },
    { valor: 'recentes', rotulo: 'Mais recentes' },
    { valor: 'classicos', rotulo: 'Mais antigos' },
    { valor: 'az', rotulo: 'A-Z' }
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

  readonly filmesExibidos = computed<Filme[]>(() => {
    const sessoesMap = this.sessoesPorFilme();
    let filtrados = this.filmesBase();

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

  readonly hasActiveFilter = computed(
    () =>
      this.termoBusca().trim().length > 0 ||
      this.filtroRapido() !== 'todos' ||
      this.ordenacao() !== 'curadoria'
  );

  atualizarTermoBusca(valor: string): void {
    this.termoBusca.set(valor);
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

  abrirTrailer(filme: Filme): void {
    this.filmeTrailerAtivo.set(filme);
  }

  fecharTrailer(): void {
    this.filmeTrailerAtivo.set(null);
  }
}
