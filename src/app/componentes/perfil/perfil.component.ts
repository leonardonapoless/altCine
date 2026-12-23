import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Plano } from '../../Plano';
import { Review } from '../../Review';
import { Usuario } from '../../Usuario';
import { PlanoService } from '../../servicos/plano.service';
import { ReviewService } from '../../servicos/review.service';
import { UsuarioService } from '../../servicos/usuario.service';
import { VALIDACAO_DIRECTIVES } from '../../validadores/validacao.directives';
import {
  PasswordRequirements,
  evaluatePasswordStrength,
  isValidHttpUrl,
  isValidPassword
} from '../../validadores/validacao.util';

@Component({
  selector: 'app-perfil',
  imports: [FormsModule, RouterLink, ...VALIDACAO_DIRECTIVES],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.css'
})
export class PerfilComponent implements OnInit {
  private usuarioService = inject(UsuarioService);
  private planoService = inject(PlanoService);
  private reviewService = inject(ReviewService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  readonly avatarPadrao = 'img/assets/boy.svg';
  private readonly tiposImagemPermitidos = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
  private readonly tamanhoMaxBytes = 5 * 1024 * 1024;

  usuarioLogado: Usuario | null = null;
  planos: Plano[] = [];
  minhasReviews: Review[] = [];

  nomeCompleto = '';
  nomeUsuario = '';
  email = '';

  carregando = false;
  salvando = false;
  mensagem = '';
  erro = '';

  editandoAvatar = false;
  avatarPreview = '';
  avatarUrlInput = '';
  avatarPreviewErro = false;
  salvandoAvatar = false;
  mensagemAvatar = '';
  erroAvatar = '';

  alterandoSenha = false;
  senhaAtual = '';
  novaSenha = '';
  confirmarNovaSenha = '';
  salvandoSenha = false;
  mensagemSenha = '';
  erroSenha = '';

  confirmandoExclusaoConta = false;
  excluindoConta = false;
  erroExclusaoConta = '';

  reviewConfirmandoId: string | null = null;
  excluindoReviewId: string | null = null;
  mensagemReview = '';
  erroReview = '';
  mostrarSenha = false;

  get isAdmin(): boolean {
    return this.usuarioService.isAdmin(this.usuarioLogado);
  }

  get requisitosNovaSenha(): PasswordRequirements {
    return evaluatePasswordStrength(this.novaSenha);
  }

  ngOnInit(): void {
    const sessao = this.usuarioService.getUsuarioLogado();
    if (!sessao) {
      this.usuarioLogado = null;
      return;
    }

    this.usuarioLogado = sessao;
    this.preencherFormulario(sessao);

    this.planoService.getPlanos().subscribe({
      next: (planos) => {
        this.planos = planos;
        this.cdr.detectChanges();
      },
      error: () => {
        this.planos = [];
      }
    });

    if (sessao.id) {
      this.carregando = true;
      this.usuarioService.getUsuarioById(sessao.id).subscribe({
        next: (usuario) => {
          this.usuarioLogado = usuario;
          this.preencherFormulario(usuario);
          this.carregando = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.usuarioLogado = sessao;
          this.preencherFormulario(sessao);
          this.carregando = false;
          this.cdr.detectChanges();
        }
      });

      this.reviewService.getReviewsPorUsuario(sessao.id).subscribe({
        next: (reviews) => {
          this.minhasReviews = reviews;
          this.cdr.detectChanges();
        },
        error: () => {
          this.minhasReviews = [];
          this.cdr.detectChanges();
        }
      });
    }
  }

  obterNomePlano(idPlano: string): string {
    const encontrado = this.planos.find((p) => p.id === idPlano);
    return encontrado ? encontrado.nome : idPlano;
  }

  estrelas(nota: number): string {
    const total = Math.max(0, Math.min(5, Math.round(nota || 0)));
    return '★'.repeat(total) + '☆'.repeat(5 - total);
  }

  iconeTomate(nivel: number): string {
    const n = Math.max(1, Math.min(5, Math.round(Number(nivel) || 1)));
    return `img/assets/tomate-${n}.svg`;
  }

  rotuloNota(nota: number): string {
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

  classeNivelTomate(nota: number): string {
    const nivel = Math.max(1, Math.min(5, Math.round(Number(nota) || 1)));
    return `tomate-nivel-${nivel}`;
  }

  mediaInteira(): number {
    if (this.minhasReviews.length === 0) {
      return 5;
    }
    const soma = this.minhasReviews.reduce((acc, r) => acc + (Number(r.nota) || 0), 0);
    return Math.max(1, Math.min(5, Math.round(soma / this.minhasReviews.length)));
  }

  tomateDestaqueMedia(): string {
    return this.iconeTomate(this.mediaInteira());
  }

  avatarAtual(): string {
    return this.usuarioLogado?.avatar || this.avatarPadrao;
  }

  hasCustomAvatar(): boolean {
    return Boolean(this.usuarioLogado?.avatar && this.usuarioLogado.avatar !== this.avatarPadrao);
  }

  hasAvatarChanged(): boolean {
    return Boolean(this.avatarPreview && this.avatarPreview !== this.avatarAtual());
  }

  abrirEditorAvatar(): void {
    this.editandoAvatar = true;
    this.avatarPreview = this.avatarAtual();
    this.avatarUrlInput = this.avatarAtual().startsWith('http') ? this.avatarAtual() : '';
    this.avatarPreviewErro = false;
    this.erroAvatar = '';
    this.mensagemAvatar = '';
    this.cdr.detectChanges();
  }

  fecharEditorAvatar(): void {
    this.editandoAvatar = false;
    this.avatarUrlInput = '';
    this.erroAvatar = '';
    this.avatarPreviewErro = false;
    this.avatarPreview = this.avatarAtual();
    this.cdr.detectChanges();
  }

  aoSelecionarArquivoAvatar(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';

    this.erroAvatar = '';
    this.mensagemAvatar = '';
    this.avatarPreviewErro = false;

    if (!file) {
      return;
    }

    if (!this.tiposImagemPermitidos.includes(file.type)) {
      this.erroAvatar = 'Selecione uma imagem PNG, JPG, WebP ou GIF.';
      this.cdr.detectChanges();
      return;
    }

    if (file.size > this.tamanhoMaxBytes) {
      this.erroAvatar = 'A imagem deve ter no máximo 5 MB.';
      this.cdr.detectChanges();
      return;
    }

    this.lerERedimensionarImagem(file);
  }

  aplicarUrlAvatar(): void {
    this.erroAvatar = '';
    this.mensagemAvatar = '';
    this.avatarPreviewErro = false;

    const limpa = this.avatarUrlInput.trim();
    if (!isValidHttpUrl(limpa)) {
      this.erroAvatar = 'Informe uma URL válida começando com http:// ou https://.';
      this.cdr.detectChanges();
      return;
    }

    this.avatarPreview = limpa;
    this.cdr.detectChanges();
  }

  aoErrarPreviewAvatar(): void {
    if (this.avatarPreview && this.avatarPreview !== this.avatarPadrao) {
      this.avatarPreviewErro = true;
      this.erroAvatar = 'Não foi possível carregar a imagem informada.';
      this.cdr.detectChanges();
    }
  }

  aoErrarAvatarExibido(evento: Event): void {
    const img = evento.target as HTMLImageElement;
    if (img && !img.src.endsWith(this.avatarPadrao)) {
      img.src = this.avatarPadrao;
    }
  }

  salvarAvatar(): void {
    const id = this.usuarioLogado?.id;
    if (!id || this.salvandoAvatar || this.avatarPreviewErro || !this.hasAvatarChanged()) {
      return;
    }

    this.salvandoAvatar = true;
    this.erroAvatar = '';
    this.mensagemAvatar = '';

    this.usuarioService.atualizarUsuario(id, { avatar: this.avatarPreview }).subscribe({
      next: (atualizado) => {
        this.usuarioLogado = atualizado;
        this.avatarPreview = this.avatarAtual();
        this.editandoAvatar = false;
        this.salvandoAvatar = false;
        this.mensagemAvatar = 'Foto de perfil atualizada com sucesso!';
        this.cdr.detectChanges();
      },
      error: () => {
        this.salvandoAvatar = false;
        this.erroAvatar = 'Não foi possível salvar a foto de perfil no momento.';
        this.cdr.detectChanges();
      }
    });
  }

  removerAvatar(): void {
    const id = this.usuarioLogado?.id;
    if (!id || this.salvandoAvatar) {
      return;
    }

    if (!this.hasCustomAvatar()) {
      this.avatarPreview = this.avatarPadrao;
      this.avatarUrlInput = '';
      this.avatarPreviewErro = false;
      this.erroAvatar = '';
      this.cdr.detectChanges();
      return;
    }

    this.salvandoAvatar = true;
    this.erroAvatar = '';
    this.mensagemAvatar = '';

    this.usuarioService.atualizarUsuario(id, { avatar: this.avatarPadrao }).subscribe({
      next: (atualizado) => {
        this.usuarioLogado = atualizado;
        this.avatarPreview = this.avatarPadrao;
        this.avatarUrlInput = '';
        this.avatarPreviewErro = false;
        this.editandoAvatar = false;
        this.salvandoAvatar = false;
        this.mensagemAvatar = 'Foto removida. Avatar padrão restaurado.';
        this.cdr.detectChanges();
      },
      error: () => {
        this.salvandoAvatar = false;
        this.erroAvatar = 'Não foi possível remover a foto no momento.';
        this.cdr.detectChanges();
      }
    });
  }

  private lerERedimensionarImagem(file: File): void {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrlBruto = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrlBruto) {
        this.erroAvatar = 'Não foi possível ler o arquivo selecionado.';
        this.cdr.detectChanges();
        return;
      }

      const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
      const ctx = canvas?.getContext?.('2d') || null;
      if (!canvas || !ctx || typeof Image === 'undefined') {
        this.definirPreviewArquivo(dataUrlBruto);
        return;
      }

      const img = new Image();
      let finalizado = false;
      const finalizarCom = (url: string) => {
        if (finalizado) {
          return;
        }
        finalizado = true;
        this.definirPreviewArquivo(url);
      };

      img.onload = () => {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) {
          finalizarCom(dataUrlBruto);
          return;
        }
        const lado = Math.min(w, h);
        const sx = (w - lado) / 2;
        const sy = (h - lado) / 2;
        canvas.width = 256;
        canvas.height = 256;
        ctx.fillStyle = '#f7f6e6';
        ctx.fillRect(0, 0, 256, 256);
        ctx.drawImage(img, sx, sy, lado, lado, 0, 0, 256, 256);
        try {
          finalizarCom(canvas.toDataURL('image/jpeg', 0.85));
        } catch {
          finalizarCom(dataUrlBruto);
        }
      };

      img.onerror = () => finalizarCom(dataUrlBruto);
      img.src = dataUrlBruto;
    };
    reader.onerror = () => {
      this.erroAvatar = 'Não foi possível ler o arquivo selecionado.';
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(file);
  }

  private definirPreviewArquivo(dataUrl: string): void {
    this.avatarPreview = dataUrl;
    this.avatarUrlInput = '';
    this.avatarPreviewErro = false;
    this.cdr.detectChanges();
  }

  alternarMostrarSenha(): void {
    this.mostrarSenha = !this.mostrarSenha;
    this.cdr.detectChanges();
  }

  abrirAlterarSenha(): void {
    this.alterandoSenha = true;
    this.senhaAtual = '';
    this.novaSenha = '';
    this.confirmarNovaSenha = '';
    this.erroSenha = '';
    this.mensagemSenha = '';
    this.cdr.detectChanges();
  }

  cancelarAlterarSenha(): void {
    this.alterandoSenha = false;
    this.mostrarSenha = false;
    this.senhaAtual = '';
    this.novaSenha = '';
    this.confirmarNovaSenha = '';
    this.erroSenha = '';
    this.cdr.detectChanges();
  }

  alterarSenha(form: NgForm): void {
    this.erroSenha = '';
    this.mensagemSenha = '';

    if (!this.usuarioLogado?.id || this.salvandoSenha) {
      return;
    }

    if (form.invalid) {
      form.control.markAllAsTouched();
      this.erroSenha = 'Revise os campos de senha antes de continuar.';
      return;
    }

    if (this.usuarioLogado.senha && this.senhaAtual !== this.usuarioLogado.senha) {
      this.erroSenha = 'Senha atual incorreta.';
      return;
    }

    if (!isValidPassword(this.novaSenha)) {
      this.erroSenha =
        'A nova senha deve ter 8+ caracteres com maiúscula, minúscula, número, símbolo e sem espaços.';
      return;
    }

    if (this.novaSenha !== this.confirmarNovaSenha) {
      this.erroSenha = 'A confirmação não confere com a nova senha.';
      return;
    }

    if (this.novaSenha === this.senhaAtual) {
      this.erroSenha = 'A nova senha deve ser diferente da senha atual.';
      return;
    }

    this.salvandoSenha = true;
    this.usuarioService.atualizarUsuario(this.usuarioLogado.id, { senha: this.novaSenha }).subscribe({
      next: (atualizado) => {
        this.usuarioLogado = atualizado;
        this.senhaAtual = '';
        this.novaSenha = '';
        this.confirmarNovaSenha = '';
        this.alterandoSenha = false;
        this.mostrarSenha = false;
        this.salvandoSenha = false;
        this.mensagemSenha = 'Senha atualizada com sucesso!';
        this.cdr.detectChanges();
      },
      error: () => {
        this.salvandoSenha = false;
        this.erroSenha = 'Não foi possível atualizar a senha no momento.';
        this.cdr.detectChanges();
      }
    });
  }

  obterPlanoAtual(): Plano | null {
    const id = this.usuarioLogado?.planoId;
    if (!id) {
      return null;
    }
    return this.planos.find((p) => p.id === id) || null;
  }

  beneficiosAtivos(): string[] {
    return (this.obterPlanoAtual()?.beneficios || [])
      .filter((b) => b.incluido)
      .map((b) => b.texto);
  }

  mediaNotas(): string {
    if (this.minhasReviews.length === 0) {
      return '-';
    }
    const soma = this.minhasReviews.reduce((acc, r) => acc + (r.nota || 0), 0);
    return (soma / this.minhasReviews.length).toFixed(1);
  }

  sair(): void {
    this.usuarioService.sair();
    this.router.navigate(['/']);
  }

  salvarPerfil(form: NgForm): void {
    this.erro = '';
    this.mensagem = '';

    if (form.invalid || !this.usuarioLogado?.id || this.salvando) {
      form.control.markAllAsTouched();
      this.erro = 'Revise os campos inválidos antes de salvar.';
      return;
    }

    const atualId = this.usuarioLogado.id;
    const usuarioLimpo = this.nomeUsuario.trim().toLowerCase();
    const emailLimpo = this.email.trim().toLowerCase();

    this.salvando = true;
    this.usuarioService.getUsuarios().subscribe({
      next: (usuarios) => {
        const duplicado = usuarios.some(
          (u) =>
            u.id !== atualId &&
            (u.nomeUsuario.trim().toLowerCase() === usuarioLimpo ||
              u.email.trim().toLowerCase() === emailLimpo)
        );
        if (duplicado) {
          this.salvando = false;
          this.erro = 'Nome de usuário ou e-mail já está em uso por outra conta.';
          this.cdr.detectChanges();
          return;
        }
        this.executarAtualizacao(atualId);
      },
      error: () => {
        this.executarAtualizacao(atualId);
      }
    });
  }

  solicitarExclusaoReview(id: string): void {
    this.erroReview = '';
    this.mensagemReview = '';
    this.reviewConfirmandoId = id;
  }

  cancelarExclusaoReview(): void {
    this.reviewConfirmandoId = null;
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
        this.minhasReviews = this.minhasReviews.filter((r) => r.id !== id);
        this.reviewConfirmandoId = null;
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

  solicitarExclusaoConta(): void {
    this.erroExclusaoConta = '';
    this.confirmandoExclusaoConta = true;
  }

  cancelarExclusaoConta(): void {
    this.confirmandoExclusaoConta = false;
  }

  confirmarExclusaoConta(): void {
    const id = this.usuarioLogado?.id;
    if (!id || this.excluindoConta) {
      return;
    }
    this.erroExclusaoConta = '';
    this.excluindoConta = true;

    this.usuarioService.excluirUsuario(id).subscribe({
      next: () => {
        this.excluindoConta = false;
        this.confirmandoExclusaoConta = false;
        this.router.navigate(['/']);
      },
      error: () => {
        this.excluindoConta = false;
        this.erroExclusaoConta = 'Não foi possível excluir a conta no momento.';
        this.cdr.detectChanges();
      }
    });
  }

  private executarAtualizacao(id: string): void {
    const dados: Partial<Usuario> = {
      nomeCompleto: this.nomeCompleto.trim(),
      nomeUsuario: this.nomeUsuario.trim().toLowerCase(),
      email: this.email.trim().toLowerCase()
    };

    this.usuarioService.atualizarUsuario(id, dados).subscribe({
      next: (atualizado) => {
        this.usuarioLogado = atualizado;
        this.preencherFormulario(atualizado);
        this.salvando = false;
        this.mensagem = 'Conta atualizada com sucesso!';
        this.cdr.detectChanges();
      },
      error: () => {
        this.salvando = false;
        this.erro = 'Não foi possível atualizar os dados da conta.';
        this.cdr.detectChanges();
      }
    });
  }

  private preencherFormulario(usuario: Usuario): void {
    this.nomeCompleto = usuario.nomeCompleto || '';
    this.nomeUsuario = usuario.nomeUsuario || '';
    this.email = usuario.email || '';
  }
}
