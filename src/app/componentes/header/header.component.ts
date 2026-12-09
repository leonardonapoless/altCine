import { ChangeDetectorRef, Component, DestroyRef, Input, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { Usuario } from '../../Usuario';
import { TemaService } from '../../servicos/tema.service';
import { UsuarioService } from '../../servicos/usuario.service';
import { LogoAltcineComponent } from './logo-altcine/logo-altcine.component';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, LogoAltcineComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit {
  @Input() modo: 'home' | 'busca' | 'detalhe' | 'planos' | 'auth' = 'home';
  menuAberto = false;
  usuarioLogado: Usuario | null = null;
  avatarHeaderErro = false;
  temaService = inject(TemaService);
  private router = inject(Router);
  private usuarioService = inject(UsuarioService);
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.router.events
      .pipe(
        filter((ev): ev is NavigationStart => ev instanceof NavigationStart),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        if (this.menuAberto) {
          this.menuAberto = false;
          this.cdr.markForCheck();
        }
      });

    this.usuarioService.usuarioAtual$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((usuario) => {
        this.usuarioLogado = usuario;
        this.avatarHeaderErro = false;
        this.cdr.markForCheck();
      });
  }

  temAvatarCustomizado(): boolean {
    return Boolean(this.usuarioLogado?.avatar && this.usuarioLogado.avatar !== 'img/assets/boy.svg');
  }

  ehAdmin(): boolean {
    return this.usuarioService.ehAdmin(this.usuarioLogado);
  }

  aoErrarAvatarHeader(): void {
    this.avatarHeaderErro = true;
    this.cdr.markForCheck();
  }

  classeColunaDireita(): string {
    const base = 'd-flex justify-content-end align-items-center gap-3 gap-xl-4 position-relative ';
    if (this.modo === 'home' || this.modo === 'detalhe') {
      return base + 'col-5 col-lg-4 order-1 order-lg-3';
    }
    if (this.modo === 'planos') {
      return base + 'col-6 col-lg-3 order-2 order-lg-3';
    }
    if (this.modo === 'auth') {
      return base + 'col-6';
    }
    return base + 'col-5 col-lg-6';
  }

  alternarMenu(): void {
    this.menuAberto = !this.menuAberto;
  }

  fecharMenu(): void {
    this.menuAberto = false;
  }

  alternarTema(): void {
    this.temaService.alternarTema();
  }

  sair(): void {
    this.usuarioService.sair();
    this.fecharMenu();
  }
}
