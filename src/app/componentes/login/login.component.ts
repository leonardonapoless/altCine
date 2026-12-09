import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { UsuarioService } from '../../servicos/usuario.service';
import { VALIDACAO_DIRECTIVES } from '../../validadores/validacao.directives';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, ...VALIDACAO_DIRECTIVES],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  nomeUsuario = '';
  senha = '';
  mostrarSenha = false;
  enviando = false;
  mensagem = '';
  erro = '';

  alternarMostrarSenha(): void {
    this.mostrarSenha = !this.mostrarSenha;
  }

  entrar(form?: NgForm): void {
    if (this.enviando) {
      return;
    }

    this.erro = '';
    this.mensagem = '';

    if (form?.invalid || !this.nomeUsuario.trim() || !this.senha.trim()) {
      form?.control.markAllAsTouched();
      this.erro = 'Preencha usuário e senha válidos para continuar.';
      return;
    }

    this.enviando = true;
    this.usuarioService.login(this.nomeUsuario, this.senha).subscribe({
      next: (usuario) => {
        this.enviando = false;
        if (!usuario) {
          this.erro = 'Usuário ou senha inválidos.';
          this.cdr.detectChanges();
          return;
        }
        this.mensagem = 'Login realizado com sucesso! Bem-vindo, ' + usuario.nomeUsuario + '.';
        this.cdr.detectChanges();
        const redirect = this.route.snapshot.queryParamMap.get('redirect');
        const destino = redirect && redirect.startsWith('/') && redirect[1] !== '/' ? redirect : '/';
        this.router.navigateByUrl(destino);
      },
      error: () => {
        this.enviando = false;
        this.erro = 'Erro ao validar usuário. Tente novamente.';
        this.cdr.detectChanges();
      }
    });
  }
}
