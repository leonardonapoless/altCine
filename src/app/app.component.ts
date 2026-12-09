import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { FooterComponent } from './componentes/footer/footer.component';
import { HeaderComponent } from './componentes/header/header.component';
import { TemaService } from './servicos/tema.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'altCine';
  rotaAtual = signal('/');
  private ultimoCaminho = '';
  private destroyRef = inject(DestroyRef);
  private router = inject(Router);
  private temaService = inject(TemaService);

  modoAtual = computed<'home' | 'busca' | 'detalhe' | 'planos' | 'auth'>(() => {
    const url = this.rotaAtual();
    const caminho = url.split('?')[0].split('#')[0];
    if (caminho.startsWith('/filmes/') && caminho.length > '/filmes/'.length) {
      return 'detalhe';
    }
    if (url.startsWith('/login') || url.startsWith('/cadastro')) {
      return 'auth';
    }
    if (url.startsWith('/planos')) {
      return 'planos';
    }
    if (
      url.startsWith('/filmes') ||
      url.startsWith('/nacional') ||
      url.startsWith('/internacional') ||
      url.startsWith('/throwbacks') ||
      url.startsWith('/perfil') ||
      url.startsWith('/gerenciar')
    ) {
      return 'busca';
    }
    return 'home';
  });

  mostrarFooter = computed(() => {
    const modo = this.modoAtual();
    return modo === 'home' || modo === 'busca' || modo === 'detalhe';
  });

  classeFundo = computed(() => {
    const url = this.rotaAtual();
    if (url.startsWith('/planos')) {
      return 'd-flex flex-column min-vh-100 fundo-planos';
    }
    if (url.startsWith('/login')) {
      return 'd-flex flex-column min-vh-100 fundo-login';
    }
    if (url.startsWith('/cadastro')) {
      return 'd-flex flex-column min-vh-100 fundo-cadastro';
    }
    return 'd-flex flex-column min-vh-100 pagina-altcine';
  });

  ngOnInit(): void {
    this.temaService.carregarTema();
    this.rotaAtual.set(this.router.url);
    this.ultimoCaminho = this.router.url.split('?')[0].split('#')[0];
    this.router.events
      .pipe(
        filter((evento): evento is NavigationEnd => evento instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((evento) => {
        const caminho = evento.urlAfterRedirects.split('?')[0].split('#')[0];
        if (
          typeof window !== 'undefined' &&
          this.ultimoCaminho &&
          caminho !== this.ultimoCaminho &&
          !evento.urlAfterRedirects.includes('#')
        ) {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
        }
        this.ultimoCaminho = caminho;
        this.rotaAtual.set(evento.urlAfterRedirects);
      });
  }
}
