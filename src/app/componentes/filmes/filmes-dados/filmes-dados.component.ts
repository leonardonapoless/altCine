import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Filme } from '../../../Filme';
import { Review } from '../../../Review';
import { Usuario } from '../../../Usuario';
import { FilmeService } from '../../../servicos/filme.service';
import { ReviewService } from '../../../servicos/review.service';
import { UsuarioService } from '../../../servicos/usuario.service';
import { YoutubePlayerComponent } from '../../youtube-player/youtube-player.component';
import { FilmesItemComponent } from '../filmes-item/filmes-item.component';
import { TextoNaoVazioDirective } from '../../../validadores/validacao.directives';

@Component({
  selector: 'app-filmes-dados',
  imports: [RouterLink, FormsModule, YoutubePlayerComponent, FilmesItemComponent, TextoNaoVazioDirective],
  templateUrl: './filmes-dados.component.html',
  styleUrl: './filmes-dados.component.css'
})
export class FilmesDadosComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private filmeService = inject(FilmeService);
  private reviewService = inject(ReviewService);
  private usuarioService = inject(UsuarioService);
  private cdr = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  catalogo: Filme[] = [
    {
      id: 'f1',
      titulo: 'Sometimes I Think About Dying',
      diretor: 'Rachel Lambert',
      pais: 'Estados Unidos',
      duracaoMin: 91,
      classificacao: '14',
      categoria: 'INTERNACIONAL',
      dataDia: '23',
      dataMes: '05',
      dataAno: '2024',
      capa: 'https://m.media-amazon.com/images/M/MV5BYzY2OTIzMjUtNmNlZC00YTg0LTgwZWUtN2UwMmMwZjdiODI3XkEyXkFqcGc@._V1_FMjpg_UX1200_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/z9gIOmX1G-s/maxresdefault.jpg',
      youtubeId: 'z9gIOmX1G-s',
      resenha:
        'Sometimes I Think About Dying é sobre o desconforto geral do depressivo inserido em cenários mundanos. Daisy Ridley interpreta uma mulher que trabalha em um escritório comum, vive em uma cidade pacata e devaneia sobre a morte com um humor melancólico e seco.'
    },
    {
      id: 'f2',
      titulo: 'O Farol',
      diretor: 'Robert Eggers',
      pais: 'Estados Unidos / Brasil',
      duracaoMin: 109,
      classificacao: '16',
      categoria: 'INTERNACIONAL',
      dataDia: '02',
      dataMes: '01',
      dataAno: '2020',
      capa: 'https://m.media-amazon.com/images/M/MV5BMTI4MjFhMjAtNmQxYi00N2IxLWJjMGEtYWY1YmU3OTQ0Zjk3XkEyXkFqcGc@._V1_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/Hyag7lR8CPA/maxresdefault.jpg',
      youtubeId: 'Hyag7lR8CPA',
      resenha:
        'Filmado em película 35mm preto e branco com proporção 1.19:1, O Farol tranca Willem Dafoe e Robert Pattinson em um rochedo isolado da Nova Inglaterra em uma co-produção com o brasileiro Rodrigo Teixeira (RT Features).'
    },
    {
      id: 'f3',
      titulo: 'Vidas Passadas',
      diretor: 'Celine Song',
      pais: 'Estados Unidos / Coreia do Sul',
      duracaoMin: 106,
      classificacao: '12',
      categoria: 'INTERNACIONAL',
      dataDia: '25',
      dataMes: '01',
      dataAno: '2024',
      capa: 'https://m.media-amazon.com/images/M/MV5BYjQyMTNhNjUtN2VmYy00NWRhLTkwOTctMGVmNTBmNDIxYjZhXkEyXkFqcGc@._V1_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/WJTnve_kdu0/maxresdefault.jpg',
      youtubeId: 'WJTnve_kdu0',
      resenha:
        'Nora e Hae Sung, dois amigos de infância profundamente conectados, são separados quando a família de Nora emigra da Coreia do Sul. Vinte anos depois, eles se reencontram em Nova York.'
    },
    {
      id: 'f4',
      titulo: 'Aftersun',
      diretor: 'Charlotte Wells',
      pais: 'Reino Unido / Estados Unidos',
      duracaoMin: 102,
      classificacao: '14',
      categoria: 'INTERNACIONAL',
      dataDia: '01',
      dataMes: '12',
      dataAno: '2022',
      capa: 'https://m.media-amazon.com/images/M/MV5BZWU5Y2MyZjQtNGVjYi00ZDRkLTk1MGYtYmNlMzI0MTFmNDU2XkEyXkFqcGc@._V1_FMjpg_UX1200_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/Yzfx9o3X-40/maxresdefault.jpg',
      youtubeId: 'Yzfx9o3X-40',
      resenha:
        'Sophie reflete sobre a alegria compartilhada e a melancolia privada de férias que passou com seu pai vinte anos atrás.'
    },
    {
      id: 'f5',
      titulo: 'Anatomia de uma Queda',
      diretor: 'Justine Triet',
      pais: 'França',
      duracaoMin: 151,
      classificacao: '14',
      categoria: 'INTERNACIONAL',
      dataDia: '25',
      dataMes: '01',
      dataAno: '2024',
      capa: 'https://m.media-amazon.com/images/M/MV5BYTk3MjFkZmQtMThiYi00N2JhLTk2YzItZTE5ZGUxZTIyZDVkXkEyXkFqcGc@._V1_FMjpg_UX1200_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/T8EwBIf4UXU/maxresdefault.jpg',
      youtubeId: 'T8EwBIf4UXU',
      resenha:
        'Sandra vive isolada com o marido e o filho em um chalé nos Alpes franceses. Quando o marido morre em circunstâncias misteriosas, a investigação transforma o casamento em tribunal.'
    },
    {
      id: 'f6',
      titulo: 'Dias Perfeitos',
      diretor: 'Wim Wenders',
      pais: 'Japão / Alemanha',
      duracaoMin: 124,
      classificacao: '12',
      categoria: 'INTERNACIONAL',
      dataDia: '29',
      dataMes: '02',
      dataAno: '2024',
      capa: 'https://m.media-amazon.com/images/M/MV5BNGVmODFkM2MtOTEzMy00MjFjLThjZmYtODMxZmI1MzcyNDkyXkEyXkFqcGc@._V1_FMjpg_UX1200_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/QzZBbX5A1FA/maxresdefault.jpg',
      youtubeId: 'QzZBbX5A1FA',
      resenha:
        'Hirayama parece totalmente satisfeito com sua vida simples limpando banheiros públicos em Tóquio. Fora da rotina estruturada, ele cultiva sua paixão por fitas cassete, livros e fotografia.'
    },
    {
      id: 'f7',
      titulo: 'Marte Um',
      diretor: 'Gabriel Martins',
      pais: 'Brasil',
      duracaoMin: 115,
      classificacao: '16',
      categoria: 'NACIONAL',
      dataDia: '25',
      dataMes: '08',
      dataAno: '2022',
      capa: 'https://m.media-amazon.com/images/M/MV5BNDAxMGNkMWMtYzFiYy00OGI5LWExYWYtNTE5ZDRiMDdhYTU3XkEyXkFqcGc@._V1_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/UVugNbfmLQo/maxresdefault.jpg',
      youtubeId: 'UVugNbfmLQo',
      resenha:
        'Os Martins são uma família negra de Contagem que tenta manter o equilíbrio diante das tensões cotidianas, enquanto o caçula Deivinho sonha com uma viagem a Marte.'
    },
    {
      id: 'f8',
      titulo: 'Retrato de uma Jovem em Chamas',
      diretor: 'Céline Sciamma',
      pais: 'França',
      duracaoMin: 122,
      classificacao: '14',
      categoria: 'THROWBACKS',
      dataDia: '09',
      dataMes: '01',
      dataAno: '2020',
      capa: 'https://m.media-amazon.com/images/M/MV5BZjJlYWJlYmMtNjMyMS00ZDgxLTlmNjAtOTJhMzBiZWM5N2VmXkEyXkFqcGc@._V1_FMjpg_UX1200_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/R-fQPTwma9o/maxresdefault.jpg',
      youtubeId: 'R-fQPTwma9o',
      resenha:
        'Na Bretanha do século XVIII, a pintora Marianne é encarregada de pintar o retrato de casamento de Héloïse em segredo.'
    },
    {
      id: 'f9',
      titulo: 'Bacurau',
      diretor: 'Kleber Mendonça Filho e Juliano Dornelles',
      pais: 'Brasil / França',
      duracaoMin: 131,
      classificacao: '16',
      categoria: 'NACIONAL',
      dataDia: '29',
      dataMes: '08',
      dataAno: '2019',
      capa: 'https://m.media-amazon.com/images/M/MV5BNDE4OTMyOGQtODNiNy00YjIzLWFjNTAtMmY2Yjg3ZWJiY2YxXkEyXkFqcGc@._V1_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/1DPdE1MBcQc/maxresdefault.jpg',
      youtubeId: '1DPdE1MBcQc',
      resenha:
        'Após a morte de Dona Carmelita aos 94 anos, os moradores percebem que Bacurau desapareceu dos mapas digitais e precisa se unir para resistir.'
    },
    {
      id: 'f10',
      titulo: 'Zona de Interesse',
      diretor: 'Jonathan Glazer',
      pais: 'Reino Unido / Polônia',
      duracaoMin: 105,
      classificacao: '14',
      categoria: 'INTERNACIONAL',
      dataDia: '15',
      dataMes: '02',
      dataAno: '2024',
      capa: 'https://m.media-amazon.com/images/M/MV5BNjk4MTQ3MGEtZmI4OS00N2NhLWI5ZjgtYWE5ZWVkZGExYTQ1XkEyXkFqcGc@._V1_FMjpg_UX1200_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/r-vfg3KkV54/maxresdefault.jpg',
      youtubeId: 'r-vfg3KkV54',
      resenha:
        'Jonathan Glazer observa o jardim idílico da família de Rudolf Höss do lado de fora do muro de Auschwitz, expondo a banalidade burocrática do horror.'
    },
    {
      id: 'f11',
      titulo: 'Retratos Fantasmas',
      diretor: 'Kleber Mendonça Filho',
      pais: 'Brasil',
      duracaoMin: 93,
      classificacao: '12',
      categoria: 'NACIONAL',
      dataDia: '24',
      dataMes: '08',
      dataAno: '2023',
      capa: 'https://m.media-amazon.com/images/M/MV5BNGM0Yzc5MGMtYTMzYS00MDczLThlMmMtZmQ2M2NiNDgwMGIzXkEyXkFqcGc@._V1_FMjpg_UX1200_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/Vi19G7_HfxQ/sddefault.jpg',
      youtubeId: 'Vi19G7_HfxQ',
      resenha:
        'Uma carta de amor arqueológica ao centro do Recife e aos antigos cinemas de rua que moldaram o imaginário urbano do século XX.'
    },
    {
      id: 'f12',
      titulo: 'Que Horas Ela Volta?',
      diretor: 'Anna Muylaert',
      pais: 'Brasil',
      duracaoMin: 112,
      classificacao: '12',
      categoria: 'NACIONAL',
      dataDia: '27',
      dataMes: '08',
      dataAno: '2015',
      capa: 'https://m.media-amazon.com/images/M/MV5BMzU0MzE5Mjk3OF5BMl5BanBnXkFtZTgwMjM3NjQzNjE@._V1_FMjpg_UX1200_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/rHNARG8Mmhw/maxresdefault.jpg',
      youtubeId: 'rHNARG8Mmhw',
      resenha:
        'Val trabalha há anos como babá em São Paulo até que a chegada de sua filha Jéssica para prestar vestibular abala as fronteiras invisíveis da casa.'
    },
    {
      id: 'f13',
      titulo: 'Pedágio',
      diretor: 'Carolina Markowicz',
      pais: 'Brasil / Portugal',
      duracaoMin: 101,
      classificacao: '16',
      categoria: 'NACIONAL',
      dataDia: '30',
      dataMes: '11',
      dataAno: '2023',
      capa: 'https://m.media-amazon.com/images/M/MV5BMTlhODM4NmQtMTJlMy00ZGUyLWE2YjAtZjYyMzUyZDlmNTc0XkEyXkFqcGc@._V1_FMjpg_UX1200_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/XfKBMN2RJqg/maxresdefault.jpg',
      youtubeId: 'XfKBMN2RJqg',
      resenha:
        'Suellen, cobradora de pedágio em Cubatão, usa seu posto na rodovia para facilitar assaltos a fim de pagar um absurdo retiro para o filho.'
    },
    {
      id: 'f14',
      titulo: 'Pacarrete',
      diretor: 'Allan Deberton',
      pais: 'Brasil',
      duracaoMin: 97,
      classificacao: '12',
      categoria: 'NACIONAL',
      dataDia: '26',
      dataMes: '11',
      dataAno: '2020',
      capa: 'https://m.media-amazon.com/images/M/MV5BNjQ1NTJmMjItNTljMS00YjI5LWFhMzMtNzBjMzVmNDE5YTMzXkEyXkFqcGc@._V1_FMjpg_UX1200_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/J414mkEnDf0/sddefault.jpg',
      youtubeId: 'J414mkEnDf0',
      resenha:
        'Em Russas, no interior do Ceará, uma professora de dança aposentada luta para apresentar um balé clássico na festa de 200 anos da cidade.'
    },
    {
      id: 'f15',
      titulo: 'Paris, Texas',
      diretor: 'Wim Wenders',
      pais: 'Alemanha Ocidental / França / EUA',
      duracaoMin: 145,
      classificacao: '14',
      categoria: 'THROWBACKS',
      dataDia: '19',
      dataMes: '09',
      dataAno: '1984',
      capa: 'https://m.media-amazon.com/images/M/MV5BYWY5YzE4YmUtZWFhMS00YjYxLWI5ZGUtNDEyNmMzNDVjMGEwXkEyXkFqcGc@._V1_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/9e590FeeGCM/maxresdefault.jpg',
      youtubeId: '9e590FeeGCM',
      resenha:
        'Travis Henderson emerge mudo do deserto texano após quatro anos desaparecido em uma jornada inesquecível de reencontro familiar.'
    },
    {
      id: 'f16',
      titulo: 'Amor à Flor da Pele',
      diretor: 'Wong Kar-wai',
      pais: 'Hong Kong / França',
      duracaoMin: 98,
      classificacao: '12',
      categoria: 'THROWBACKS',
      dataDia: '29',
      dataMes: '09',
      dataAno: '2000',
      capa: 'https://m.media-amazon.com/images/M/MV5BN2Q4NjllMDgtOTk2Zi00YzM1LWJmOTMtNmRiZDgyZGJmMjQzXkEyXkFqcGc@._V1_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/m8GuedsQnWQ/maxresdefault.jpg',
      youtubeId: 'm8GuedsQnWQ',
      resenha:
        'Na Hong Kong de 1962, Chow Mo-wan e Su Li-zhen alugam apartamentos vizinhos e descobrem que seus respectivos cônjuges mantêm um caso.'
    },
    {
      id: 'f17',
      titulo: 'Cidade dos Sonhos',
      diretor: 'David Lynch',
      pais: 'Estados Unidos / França',
      duracaoMin: 147,
      classificacao: '16',
      categoria: 'THROWBACKS',
      dataDia: '12',
      dataMes: '10',
      dataAno: '2001',
      capa: 'https://m.media-amazon.com/images/M/MV5BNjliY2UwMjQtYjVlNi00NzExLTg1MDMtMjE2OTYwYjI0NTcxXkEyXkFqcGc@._V1_FMjpg_UX1200_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/jbZJ487oJlY/maxresdefault.jpg',
      youtubeId: 'jbZJ487oJlY',
      resenha:
        'Após um acidente em Mulholland Drive, uma mulher sem memória e uma jovem atriz mergulham em um labirinto onírico em Hollywood.'
    },
    {
      id: 'f18',
      titulo: 'Amores Expressos',
      diretor: 'Wong Kar-wai',
      pais: 'Hong Kong',
      duracaoMin: 102,
      classificacao: '14',
      categoria: 'THROWBACKS',
      dataDia: '14',
      dataMes: '07',
      dataAno: '1994',
      capa: 'https://m.media-amazon.com/images/M/MV5BNDQ4ZmYxODctZDVlZC00OTcxLWJjOGItZjRlMzk4MDA1Yjg1XkEyXkFqcGc@._V1_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/C3NDz_7KP2g/maxresdefault.jpg',
      youtubeId: 'C3NDz_7KP2g',
      resenha:
        'Dois policiais de coração partido cruzam a madrugada elétrica de Hong Kong ao som de California Dreamin.'
    },
    {
      id: 'f19',
      titulo: 'La Haine - O Ódio',
      diretor: 'Mathieu Kassovitz',
      pais: 'França',
      duracaoMin: 98,
      classificacao: '16',
      categoria: 'THROWBACKS',
      dataDia: '31',
      dataMes: '05',
      dataAno: '1995',
      capa: 'https://m.media-amazon.com/images/M/MV5BMThlMDA3NDYtZGM2Zi00NmJhLThlYWItZjViZTkzZWU1ZWRiXkEyXkFqcGc@._V1_FMjpg_UX1200_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/FKwcXt3JIaU/maxresdefault.jpg',
      youtubeId: 'FKwcXt3JIaU',
      resenha:
        'Vinte e quatro horas na vida de Vinz, Saïd e Hubert nos subúrbios de Paris após uma noite de revolta contra a violência policial.'
    }
  ];

  filme: Filme = this.catalogo[0];
  isNotFound = false;
  usuarioLogado: Usuario | null = null;

  reviews: Review[] = [];
  carregandoReviews = false;
  readonly niveisTomate = [1, 2, 3, 4, 5];
  notaReview = 5;
  notaHover = 0;
  textoReview = '';
  salvandoReview = false;
  editandoReviewId: string | null = null;
  confirmarExcluirReviewId: string | null = null;
  excluindoReviewId: string | null = null;
  mensagemReview = '';
  erroReview = '';

  private filmeIdAtual = 'f1';
  private routeInitialized = false;

  ngOnInit(): void {
    this.usuarioService.usuarioAtual$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((usuario) => {
        this.usuarioLogado = usuario;
        if (this.routeInitialized) {
          if (usuario) {
            this.carregarReviews(this.filmeIdAtual);
          } else {
            this.reviews = [];
            this.carregandoReviews = false;
          }
        }
        this.cdr.detectChanges();
      });

    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        this.routeInitialized = true;
        const paramId = (params.get('id') || 'f1').trim();
        const idNormalizado = /^\d+$/.test(paramId) ? `f${paramId}` : paramId;
        this.filmeIdAtual = idNormalizado;

        this.isNotFound = false;
        this.editandoReviewId = null;
        this.confirmarExcluirReviewId = null;
        this.excluindoReviewId = null;
        this.notaReview = 5;
        this.textoReview = '';
        this.mensagemReview = '';
        this.erroReview = '';

        const local = this.catalogo.find((item) => String(item.id) === idNormalizado);
        if (local) {
          this.filme = local;
          this.cdr.detectChanges();
        }

        this.filmeService.getFilmeById(idNormalizado).subscribe({
          next: (remoto) => {
            if (this.filmeIdAtual !== idNormalizado) {
              return;
            }
            if (remoto && remoto.id) {
              this.filme = remoto;
              this.isNotFound = false;
            } else if (!local) {
              this.isNotFound = true;
            }
            this.cdr.detectChanges();
          },
          error: (erro) => {
            if (this.filmeIdAtual !== idNormalizado) {
              return;
            }
            if (erro?.status === 404 || !local) {
              this.isNotFound = true;
            }
            this.cdr.detectChanges();
          }
        });

        if (this.usuarioLogado) {
          this.carregarReviews(idNormalizado);
        } else {
          this.reviews = [];
        }
      });
  }

  estrelas(nota: number): string {
    const total = Math.max(0, Math.min(5, Math.round(Number(nota) || 0)));
    return '★'.repeat(total) + '☆'.repeat(5 - total);
  }

  selecionarNota(valor: number): void {
    this.notaReview = valor;
    this.notaHover = 0;
  }

  definirHoverNota(valor: number): void {
    this.notaHover = valor;
  }

  limparHoverNota(): void {
    this.notaHover = 0;
  }

  notaExibida(): number {
    return this.notaHover || Number(this.notaReview) || 5;
  }

  iconeTomate(nivel: number): string {
    const n = Math.max(1, Math.min(5, Math.round(Number(nivel) || 1)));
    return `img/assets/tomate-${n}.svg`;
  }

  iconeCategoria(categoria?: string): string {
    if (categoria === 'NACIONAL') {
      return 'img/assets/flag-brazil.svg';
    }
    if (categoria === 'THROWBACKS') {
      return 'img/assets/throwback.svg';
    }
    return 'img/assets/world.svg';
  }

  rotuloTomate(nota: number): string {
    const nivel = Math.max(1, Math.min(5, Math.round(Number(nota) || 1)));
    if (nivel === 1) {
      return 'Tomate Podre';
    }
    if (nivel === 2) {
      return 'Meio Amassado';
    }
    if (nivel === 3) {
      return 'No Ponto';
    }
    if (nivel === 4) {
      return 'Bem Maduro';
    }
    return 'Shiny Obra-Prima';
  }

  rotuloNota(nota: number): string {
    return this.rotuloTomate(nota);
  }

  rotuloCurtoTomate(nota: number): string {
    const nivel = Math.max(1, Math.min(5, Math.round(Number(nota) || 1)));
    if (nivel === 1) {
      return 'Podre';
    }
    if (nivel === 2) {
      return 'Amassado';
    }
    if (nivel === 3) {
      return 'No Ponto';
    }
    if (nivel === 4) {
      return 'Maduro';
    }
    return 'Obra-Prima';
  }

  classeNivelTomate(nota: number): string {
    const nivel = Math.max(1, Math.min(5, Math.round(Number(nota) || 1)));
    return `tomate-nivel-${nivel}`;
  }

  mediaTomates(): number {
    if (this.reviews.length === 0) {
      return 0;
    }
    const soma = this.reviews.reduce((acc, r) => acc + (Number(r.nota) || 0), 0);
    return soma / this.reviews.length;
  }

  mediaInteira(): number {
    if (this.reviews.length === 0) {
      return 5;
    }
    return Math.max(1, Math.min(5, Math.round(this.mediaTomates())));
  }

  mediaTomatesTexto(): string {
    if (this.reviews.length === 0) {
      return '-';
    }
    return this.mediaTomates().toFixed(1);
  }

  tomateDestaqueMedia(): string {
    return this.iconeTomate(this.mediaInteira());
  }

  filmesRelacionados(): Filme[] {
    const atualId = String(this.filme?.id || '');
    const mesmaCat = this.catalogo.filter(
      (f) => String(f.id) !== atualId && f.categoria === this.filme?.categoria
    );
    if (mesmaCat.length >= 3) {
      return mesmaCat.slice(0, 3);
    }
    const outros = this.catalogo.filter(
      (f) => String(f.id) !== atualId && !mesmaCat.some((m) => m.id === f.id)
    );
    return [...mesmaCat, ...outros].slice(0, 3);
  }

  aoErrarCapaRelacionado(evento: Event, item: Filme): void {
    FilmeService.aplicarCapaFallback(evento, item);
  }

  isReviewTooShort(): boolean {
    return this.textoReview.trim().length < 10;
  }

  iniciarEdicaoReview(rev: Review): void {
    if (!rev.id) {
      return;
    }
    this.editandoReviewId = rev.id;
    this.confirmarExcluirReviewId = null;
    this.notaReview = Number(rev.nota) || 5;
    this.textoReview = rev.texto || '';
    this.mensagemReview = '';
    this.erroReview = '';
  }

  cancelarEdicaoReview(form: NgForm): void {
    this.editandoReviewId = null;
    this.notaReview = 5;
    this.textoReview = '';
    this.erroReview = '';
    form.resetForm({ nota: 5, texto: '' });
  }

  solicitarExclusaoReview(id: string): void {
    this.erroReview = '';
    this.mensagemReview = '';
    this.confirmarExcluirReviewId = id;
  }

  cancelarExclusaoReview(): void {
    this.confirmarExcluirReviewId = null;
  }

  confirmarExclusaoReview(id: string): void {
    if (this.excluindoReviewId) {
      return;
    }
    this.erroReview = '';
    this.mensagemReview = '';
    this.excluindoReviewId = id;

    this.reviewService.excluirReview(id).subscribe({
      next: () => {
        this.reviews = this.reviews.filter((r) => r.id !== id);
        if (this.editandoReviewId === id) {
          this.editandoReviewId = null;
          this.notaReview = 5;
          this.textoReview = '';
        }
        this.confirmarExcluirReviewId = null;
        this.excluindoReviewId = null;
        this.mensagemReview = 'Review excluído com sucesso.';
        this.cdr.detectChanges();
      },
      error: () => {
        this.excluindoReviewId = null;
        this.erroReview = 'Não foi possível excluir o review no momento.';
        this.cdr.detectChanges();
      }
    });
  }

  salvarReview(form: NgForm): void {
    this.erroReview = '';
    this.mensagemReview = '';

    if (!this.usuarioLogado?.id || !this.filme?.id || this.salvandoReview) {
      return;
    }

    const textoLimpo = this.textoReview.trim();
    const notaNumero = Number(this.notaReview);

    if (form.invalid || textoLimpo.length < 10 || notaNumero < 1 || notaNumero > 5) {
      form.control.markAllAsTouched();
      this.erroReview = 'Revise a nota e escreva pelo menos 10 caracteres.';
      return;
    }

    this.salvandoReview = true;

    if (this.editandoReviewId) {
      const idAlvo = this.editandoReviewId;
      this.reviewService.atualizarReview(idAlvo, { nota: notaNumero, texto: textoLimpo }).subscribe({
        next: (atualizada) => {
          this.reviews = this.reviews.map((r) => (r.id === idAlvo ? atualizada : r));
          this.editandoReviewId = null;
          this.salvandoReview = false;
          this.notaReview = 5;
          this.textoReview = '';
          form.resetForm({ nota: 5, texto: '' });
          this.mensagemReview = 'Review atualizado com sucesso!';
          this.cdr.detectChanges();
        },
        error: () => {
          this.salvandoReview = false;
          this.erroReview = 'Não foi possível atualizar o review no momento.';
          this.cdr.detectChanges();
        }
      });
      return;
    }

    const novaReview: Review = {
      filmeId: String(this.filme.id),
      usuarioId: String(this.usuarioLogado.id),
      autorHandle: '@' + this.usuarioLogado.nomeUsuario,
      autorNome: this.usuarioLogado.nomeCompleto,
      avatar: this.usuarioLogado.avatar || 'img/assets/boy.svg',
      tituloFilme: this.filme.titulo,
      data: this.dataFormatadaHoje(),
      nota: notaNumero,
      texto: textoLimpo
    };

    this.reviewService.incluirReview(novaReview).subscribe({
      next: (criada) => {
        this.reviews = [criada, ...this.reviews];
        this.salvandoReview = false;
        this.notaReview = 5;
        this.textoReview = '';
        form.resetForm({ nota: 5, texto: '' });
        this.mensagemReview = 'Review publicado com sucesso!';
        this.cdr.detectChanges();
      },
      error: () => {
        this.salvandoReview = false;
        this.erroReview = 'Não foi possível publicar o review no momento.';
        this.cdr.detectChanges();
      }
    });
  }

  private carregarReviews(filmeId: string): void {
    this.carregandoReviews = true;
    this.reviewService.getReviewsPorFilme(filmeId).subscribe({
      next: (lista) => {
        if (!this.usuarioLogado || this.filmeIdAtual !== filmeId) {
          return;
        }
        this.reviews = lista || [];
        this.carregandoReviews = false;
        this.cdr.detectChanges();
      },
      error: () => {
        if (!this.usuarioLogado || this.filmeIdAtual !== filmeId) {
          return;
        }
        this.reviews = [];
        this.carregandoReviews = false;
        this.cdr.detectChanges();
      }
    });
  }

  private dataFormatadaHoje(): string {
    const agora = new Date();
    const dia = String(agora.getDate()).padStart(2, '0');
    const mes = String(agora.getMonth() + 1).padStart(2, '0');
    const ano = agora.getFullYear();
    return `${dia}/${mes}/${ano}`;
  }

  aoErrarCapa(evento: Event): void {
    FilmeService.aplicarCapaFallback(evento, this.filme);
  }
}
