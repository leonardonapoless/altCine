import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  computed,
  inject,
  input,
  signal,
  viewChild
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Review } from '../../../Review';
import { ReviewService } from '../../../servicos/review.service';
import { UsuarioService } from '../../../servicos/usuario.service';

const REVIEWS_INICIAIS: Review[] = [
  {
    id: 'r1',
    filmeId: 'f1',
    usuarioId: 'u4',
    autorHandle: '@croiftop',
    autorNome: 'Lucas Borém',
    avatar: 'https://cinemaqui.com.br/wp-content/uploads/2012/03/drive-still-dest.jpg.webp',
    tituloFilme: 'Sometimes I Think About Dying',
    data: '23/05/2024',
    nota: 5,
    texto:
      'Humor desconfortável, planos fixos e uma das melhores atuações da Daisy Ridley fora de blockbusters. A câmera da Rachel Lambert transforma cada pausa constrangedora na copa e cada conversa sobre bolo de aniversário em um pequeno estudo sobre isolamento contemporâneo. O mais bonito é como o filme nunca força uma catarse artificial, deixando o afeto surgir nos gestos mínimos.'
  },
  {
    id: 'r2',
    filmeId: 'f7',
    usuarioId: 'u5',
    autorHandle: '@rBlue',
    autorNome: 'Ravi Mattar',
    avatar: 'https://i.imgflip.com/1otk96.jpg',
    tituloFilme: 'Marte Um',
    data: '14/09/2024',
    nota: 5,
    texto:
      'Vi no Cine Humberto Mauro e saí destruído. A direção de atores da Filmes de Plástico não erra uma. Gabriel Martins filma Contagem com um carinho imenso pelos detalhes da casa, das conversas na mesa da cozinha e do rádio ligado ao fundo, dando dignidade e respiro dramático para cada integrante da família Martins.'
  },
  {
    id: 'r3',
    filmeId: 'f4',
    usuarioId: 'u6',
    autorHandle: '@ratodebueiro',
    autorNome: 'Leonardo Nápoles',
    avatar: 'https://i.imgflip.com/4t0m5.jpg',
    tituloFilme: 'Aftersun',
    data: '02/11/2024',
    nota: 5,
    texto:
      'Aquela transição da fita MiniDV pra pista de dança com Under Pressure me quebra toda vez que revejo. Charlotte Wells monta o filme como quem tenta reconstruir uma lembrança que escorrega pelos dedos, alternando o calor solar do resort com fragmentos granulados até bater o peso inteiro daquilo que o pai escondia fora de quadro.'
  }
];

@Component({
  selector: 'app-review-banner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './review-banner.component.html',
  styleUrl: './review-banner.component.css'
})
export class ReviewBannerComponent implements OnInit {
  readonly somenteTeaser = input<boolean>(false);

  private readonly reviewService = inject(ReviewService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly feedTopo = viewChild<ElementRef<HTMLElement>>('feedTopo');

  readonly porPagina = 10;
  readonly reviews = signal<Review[]>(REVIEWS_INICIAIS);
  readonly paginaAtual = signal<number>(1);
  readonly expandidos = signal<ReadonlySet<string>>(new Set());
  private readonly animacoes = new WeakMap<HTMLElement, Animation>();

  readonly totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.reviews().length / this.porPagina))
  );

  readonly paginasLista = computed<number[]>(() =>
    Array.from({ length: this.totalPaginas() }, (_, idx) => idx + 1)
  );

  readonly reviewsVisiveis = computed<Review[]>(() => {
    const inicio = (this.paginaAtual() - 1) * this.porPagina;
    return this.reviews().slice(inicio, inicio + this.porPagina);
  });

  reviewKey(review: Review): string {
    return String(review.id ?? `${review.autorHandle}-${review.tituloFilme}`);
  }

  iconeTomate(nota: number): string {
    const nivel = Math.min(5, Math.max(1, Math.round(nota || 5)));
    return `img/assets/tomate-${nivel}.svg`;
  }

  estaExpandido(review: Review): boolean {
    return this.expandidos().has(this.reviewKey(review));
  }

  alternarExpandido(review: Review, janela?: HTMLElement): void {
    const chave = this.reviewKey(review);
    const vaiAbrir = !this.expandidos().has(chave);

    const alturaAtual = janela ? Math.round(janela.getBoundingClientRect().height) : 0;
    const alturaDestino = janela ? (vaiAbrir ? janela.scrollHeight : 78) : 0;

    this.expandidos.update((atual) => {
      const proximo = new Set(atual);
      if (vaiAbrir) {
        proximo.add(chave);
      } else {
        proximo.delete(chave);
      }
      return proximo;
    });

    if (!janela || alturaAtual === alturaDestino || typeof janela.animate !== 'function') {
      return;
    }

    const reduzido =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduzido) {
      return;
    }

    this.animacoes.get(janela)?.cancel();
    janela.style.willChange = 'height';
    const anim = janela.animate(
      [{ height: `${alturaAtual}px` }, { height: `${alturaDestino}px` }],
      { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
    this.animacoes.set(janela, anim);

    const limpar = () => {
      if (this.animacoes.get(janela) === anim) {
        this.animacoes.delete(janela);
        janela.style.willChange = '';
      }
    };
    anim.onfinish = limpar;
    anim.oncancel = limpar;
  }

  irParaPagina(pagina: number): void {
    const alvo = Math.min(this.totalPaginas(), Math.max(1, pagina));
    if (alvo === this.paginaAtual()) return;
    this.paginaAtual.set(alvo);
    this.expandidos.set(new Set());
    this.feedTopo()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  aoErrarAvatar(ev: Event): void {
    const img = ev.target as HTMLImageElement;
    if (img && !img.src.includes('boy.svg')) {
      img.src = 'img/assets/boy.svg';
    }
  }

  ngOnInit(): void {
    if (this.somenteTeaser()) {
      return;
    }
    const usuarioId = String(this.usuarioService.getUsuarioLogado()?.id || '');
    if (usuarioId) {
      this.reviews.update((lista) =>
        lista.filter((review) => String(review.usuarioId) !== usuarioId)
      );
    }

    this.reviewService
      .getReviews()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (lista) => {
          if (lista && lista.length > 0) {
            const filtrada = usuarioId
              ? lista.filter((review) => String(review.usuarioId) !== usuarioId)
              : lista;
            this.reviews.set(filtrada);
            this.paginaAtual.set(1);
          }
        },
        error: () => {}
      });
  }
}
