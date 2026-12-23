import { ChangeDetectorRef, Component, DestroyRef, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Sugestao } from '../../Sugestao';
import { SugestaoService } from '../../servicos/sugestao.service';
import { UsuarioService } from '../../servicos/usuario.service';
import { TextoNaoVazioDirective } from '../../validadores/validacao.directives';
import { LogoAltcineComponent } from '../header/logo-altcine/logo-altcine.component';

@Component({
  selector: 'app-footer',
  imports: [FormsModule, RouterLink, TextoNaoVazioDirective, LogoAltcineComponent],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent {
  readonly limiteCaracteres = 500;
  readonly minimoCaracteres = 3;

  sugestaoTexto = '';
  enviando = false;
  sugestaoEnviada = false;
  tentouEnviar = false;
  erroEnvio = '';

  private sugestaoService = inject(SugestaoService);
  private usuarioService = inject(UsuarioService);
  private cdr = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);
  private timerSucesso: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.limparTimerSucesso());
  }

  get caracteresLimpos(): number {
    return this.sugestaoTexto.trim().length;
  }

  get isReadyToSend(): boolean {
    return (
      this.caracteresLimpos >= this.minimoCaracteres &&
      this.sugestaoTexto.length <= this.limiteCaracteres
    );
  }

  shouldShowValidationError(invalido: boolean | null, dirty: boolean | null): boolean {
    if (!invalido) {
      return false;
    }
    if (this.tentouEnviar) {
      return true;
    }
    return Boolean(dirty && this.sugestaoTexto.length > 0);
  }

  aoDigitar(): void {
    this.tentouEnviar = false;
    if (this.sugestaoEnviada) {
      this.sugestaoEnviada = false;
      this.limparTimerSucesso();
    }
    if (this.erroEnvio) {
      this.erroEnvio = '';
    }
  }

  aoTeclar(evento: KeyboardEvent, form: NgForm): void {
    if ((evento.ctrlKey || evento.metaKey) && evento.key === 'Enter') {
      evento.preventDefault();
      this.enviarSugestao(form);
    }
  }

  enviarSugestao(form?: NgForm): void {
    if (this.enviando) {
      return;
    }

    const textoLimpo = this.sugestaoTexto.trim();
    if (textoLimpo.length < this.minimoCaracteres || textoLimpo.length > this.limiteCaracteres) {
      this.tentouEnviar = true;
      form?.control.markAllAsTouched();
      this.cdr.detectChanges();
      return;
    }

    this.enviando = true;
    this.tentouEnviar = false;
    this.sugestaoEnviada = false;
    this.erroEnvio = '';
    this.limparTimerSucesso();

    const usuario = this.usuarioService.getUsuarioLogado();
    const novaSugestao: Sugestao = {
      texto: textoLimpo,
      dataCriacao: new Date().toISOString(),
      ...(usuario?.id ? { usuarioId: usuario.id } : {})
    };

    this.sugestaoService.enviarSugestao(novaSugestao).subscribe({
      next: () => {
        this.enviando = false;
        this.sugestaoEnviada = true;
        this.sugestaoTexto = '';
        form?.resetForm({ sugestao: '' });
        this.agendarResetSucesso();
        this.cdr.detectChanges();
      },
      error: () => {
        this.enviando = false;
        this.erroEnvio = 'Não foi possível enviar sua sugestão. Tente novamente.';
        this.cdr.detectChanges();
      }
    });
  }

  private agendarResetSucesso(): void {
    this.limparTimerSucesso();
    this.timerSucesso = setTimeout(() => {
      this.sugestaoEnviada = false;
      this.timerSucesso = null;
      this.cdr.detectChanges();
    }, 4500);
  }

  private limparTimerSucesso(): void {
    if (this.timerSucesso !== null) {
      clearTimeout(this.timerSucesso);
      this.timerSucesso = null;
    }
  }
}
