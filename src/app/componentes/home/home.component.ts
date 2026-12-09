import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Filme } from '../../Filme';
import { FilmeService } from '../../servicos/filme.service';
import { UsuarioService } from '../../servicos/usuario.service';
import { FilmeDestaqueComponent } from './filme-destaque/filme-destaque.component';
import { HistoriaCardComponent } from './historia-card/historia-card.component';
import { ReviewBannerComponent } from './review-banner/review-banner.component';

@Component({
  selector: 'app-home',
  imports: [
    FilmeDestaqueComponent,
    HistoriaCardComponent,
    ReviewBannerComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  private filmeService = inject(FilmeService);
  private cdr = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);
  private usuarioService = inject(UsuarioService);

  filmesDestaque: Filme[] = [
    {
      id: 'f1',
      titulo: 'Sometimes I Think About Dying',
      categoria: 'INTERNACIONAL',
      dataDia: '23',
      dataMes: '05',
      dataAno: '2024',
      capa: 'https://m.media-amazon.com/images/M/MV5BYzY2OTIzMjUtNmNlZC00YTg0LTgwZWUtN2UwMmMwZjdiODI3XkEyXkFqcGc@._V1_FMjpg_UX1200_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/z9gIOmX1G-s/maxresdefault.jpg',
      youtubeId: 'z9gIOmX1G-s',
      mostrarSeloJornal: true,
      linhasVazias: false,
      mostrarSetaPlay: true,
      resenha:
        'Sometimes I Think About Dying é sobre o desconforto geral do depressivo inserido em cenários mundanos. Daisy Ridley interpreta uma mulher que trabalha em um escritório comum, vive em uma cidade pacata e odeia tudo isso. Ela devaneia sobre a morte.\n' +
        'A coisa que impressiona na direção da Rachel Lambert é a forma que ela sempre coloca todos os personagens em enquadramentos incômodos com os diálogos mais fúteis e constrangedores. Toda a mise en scène é estruturada a partir disso e é uma delícia de acompanhar.\n' +
        'Um filme direto ao ponto que faz questão de mostrar outra perspectiva de mundo além da neurotípica que estamos acostumados.'
    },
    {
      id: 'f20',
      titulo: 'Minotaur',
      diretor: 'Andrey Zvyagintsev',
      pais: 'França / Letônia / Alemanha',
      duracaoMin: 135,
      classificacao: '16',
      categoria: 'INTERNACIONAL',
      dataDia: '21',
      dataMes: '05',
      dataAno: '2026',
      capa: 'https://m.media-amazon.com/images/M/MV5BMjRjMjUwM2QtMzk1OC00MGU4LTlmZTEtNTJjYWIzNDFlMDZhXkEyXkFqcGc@._V1_FMjpg_UX1200_.jpg',
      trailerImg: 'https://i.ytimg.com/vi/4ydcWHJ7Klo/maxresdefault.jpg',
      youtubeId: '4ydcWHJ7Klo',
      mostrarSeloJornal: false,
      linhasVazias: false,
      mostrarSetaPlay: true,
      resenha:
        'Vencedor do Grand Prix em Cannes 2026, Minotaur marca o retorno de Andrey Zvyagintsev (Leviatã, Sem Amor) com um thriller político e doméstico ambientado na Rússia de 2022, em plena mobilização militar.\n' +
        'Inspirado livremente em A Mulher Infiel, de Claude Chabrol, o filme acompanha Gleb (Dmitriy Mazurov), um executivo pressionado a entregar funcionários para o front enquanto descobre que a esposa, Galina (Iris Lebedeva), mantém um caso.\n' +
        'Com fotografia gélida e tensão sufocante, Zvyagintsev transforma o colapso conjugal e a engrenagem burocrática do Estado em um labirinto moral onde cada tentativa de manter o controle empurra o protagonista para a violência.'
    }
  ];

  anuncios = [1, 2, 3];
  limiteFilmes = 2;
  filmeTrailerAtivo: Filme | null = null;
  usuarioLogado = false;
  assinante = false;

  get filmesVisiveis(): Filme[] {
    return this.usuarioLogado ? this.filmesDestaque.slice(0, this.limiteFilmes) : this.filmesDestaque.slice(0, 2);
  }

  get filmesTopo(): Filme[] {
    return this.filmesVisiveis.slice(0, 2);
  }

  get filmesExtras(): Filme[] {
    return this.usuarioLogado ? this.filmesVisiveis.slice(2) : [];
  }

  verMaisFilmes(): void {
    this.limiteFilmes += 4;
  }

  get exibirAnuncios(): boolean {
    return !this.usuarioLogado || this.usuarioService.getUsuarioLogado()?.planoId === 'normie';
  }

  ngOnInit(): void {
    this.usuarioService.usuarioAtual$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((usuario) => {
      this.usuarioLogado = Boolean(usuario);
      this.assinante = Boolean(usuario && usuario.planoId !== 'normie');
      this.filmesDestaque = usuario ? this.todosFilmes : this.todosFilmes.filter((f) => f.destaqueHome).slice(0, 2);
      this.cdr.detectChanges();
    });
    this.filmeService.getFilmes().subscribe({
      next: (filmes) => {
        this.todosFilmes = filmes;
        const destaques = filmes
          .filter((f) => f.destaqueHome)
          .sort((a, b) => (a.destaqueOrdem || 0) - (b.destaqueOrdem || 0));
        this.filmesDestaque = this.usuarioLogado ? filmes : destaques.slice(0, 2);
        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }

  private todosFilmes: Filme[] = [];

  abrirTrailer(filme: Filme): void {
    this.filmeTrailerAtivo = filme;
  }

  fecharTrailer(): void {
    this.filmeTrailerAtivo = null;
  }
}
