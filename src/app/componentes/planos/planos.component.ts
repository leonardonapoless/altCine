import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Plano } from '../../Plano';
import { PlanoService } from '../../servicos/plano.service';
import { UsuarioService } from '../../servicos/usuario.service';
import { Usuario } from '../../Usuario';

@Component({
  selector: 'app-planos',
  imports: [RouterLink],
  templateUrl: './planos.component.html',
  styleUrl: './planos.component.css'
})
export class PlanosComponent implements OnInit {
  private planoService = inject(PlanoService);
  private usuarioService = inject(UsuarioService);
  private cdr = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  planoSelecionado = '';
  planoIdSelecionado = 'normie';
  usuarioLogado: Usuario | null = null;

  planos: Plano[] = [
    {
      id: 'normie',
      nome: 'Normie',
      preco: 'GRATUITO',
      ordem: 1,
      classeCard: 'plano-normie',
      classeFundo: 'plano-normie-fundo',
      classeAltura: 'altura-normie',
      fonteMedula: false,
      precoContorno: false,
      bordaTopoTitulo: false,
      semMarcadores: true,
      beneficios: [
        { texto: 'Notícias e resenhas da semana', incluido: true },
        { texto: 'Busca de cinemas e horários', incluido: true },
        { texto: 'Lista de sugestões do catálogo', incluido: true },
        { texto: 'Envio de sugestões no rodapé', incluido: true },
        { texto: 'Acesso com anúncios padrão', incluido: true }
      ]
    },
    {
      id: 'apreciador',
      nome: 'Apreciador',
      preco: 'R$ 24,90',
      ordem: 2,
      classeCard: 'plano-apreciador',
      classeFundo: 'plano-apreciador-fundo',
      classeAltura: 'altura-apreciador',
      fonteMedula: false,
      precoContorno: true,
      bordaTopoTitulo: false,
      semMarcadores: false,
      beneficios: [
        { texto: 'Acesso completo a resenhas e sessões', incluido: true },
        { texto: 'Selo de membro no perfil', incluido: true },
        { texto: 'Navegação sem anúncios', incluido: true },
        { texto: 'Pré-estreias e clube de debates', incluido: false }
      ]
    },
    {
      id: 'cinefilo',
      nome: 'CINÉFILO',
      preco: 'R$ 49,90',
      ordem: 3,
      classeCard: 'plano-cinefilo',
      classeFundo: 'plano-cinefilo-fundo',
      classeAltura: 'altura-cinefilo',
      fonteMedula: true,
      precoContorno: true,
      bordaTopoTitulo: true,
      semMarcadores: false,
      beneficios: [
        { texto: 'Benefícios completos sem anúncios', incluido: true },
        { texto: 'Acesso a dossiês e análises raras', incluido: true },
        { texto: 'Voto nas curadorias do mês', incluido: true },
        { texto: 'Pré-estreias e clube de debates', incluido: true }
      ]
    }
  ];

  ngOnInit(): void {
    this.usuarioService.usuarioAtual$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((usuario) => {
        this.usuarioLogado = usuario;
        this.cdr.detectChanges();
      });

    this.planoService.getPlanos().subscribe({
      next: (lista) => {
        if (lista && lista.length > 0) {
          this.planos = lista;
          this.cdr.detectChanges();
        }
      },
      error: () => {}
    });
  }

  isPlanoAtivo(plano: Plano): boolean {
    return (
      this.planoSelecionado === plano.nome ||
      (!this.planoSelecionado && this.usuarioLogado?.planoId === plano.id)
    );
  }

  rotuloBotaoPlano(plano: Plano): string {
    if (this.planoSelecionado === plano.nome) {
      return 'Plano selecionado';
    }
    if (this.usuarioLogado?.planoId === plano.id) {
      return 'Seu plano atual';
    }
    if (plano.id === 'normie') {
      return 'Começar grátis';
    }
    if (plano.id === 'apreciador') {
      return 'Escolher Apreciador';
    }
    return 'Virar Cinéfilo';
  }

  selecionarPlano(plano: Plano): void {
    this.planoSelecionado = plano.nome;
    this.planoIdSelecionado = plano.id;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('altcine-plano-selecionado', plano.id);
      }
    } catch {}

    const usuario = this.usuarioService.getUsuarioLogado();
    if (usuario && usuario.id) {
      this.usuarioService.atualizarPlanoUsuario(String(usuario.id), plano.id).subscribe({
        next: () => {
          this.cdr.detectChanges();
        },
        error: () => {}
      });
    }
  }
}
