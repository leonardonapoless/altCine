import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { UsuarioService } from '../../servicos/usuario.service';
import { VALIDACAO_DIRECTIVES } from '../../validadores/validacao.directives';
import {
  RequisitosSenha,
  avaliarForcaSenha,
  validarEmailRobusto,
  validarNomeCompleto,
  validarNomeUsuario,
  validarSenhaForte
} from '../../validadores/validacao.util';

@Component({
  selector: 'app-cadastro',
  imports: [FormsModule, RouterLink, ...VALIDACAO_DIRECTIVES],
  templateUrl: './cadastro.component.html',
  styleUrl: './cadastro.component.css'
})
export class CadastroComponent implements OnInit {
  private usuarioService = inject(UsuarioService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  nomeCompleto = '';
  nomeUsuario = '';
  email = '';
  senha = '';
  confirmarSenha = '';
  mostrarSenha = false;
  planoId = 'normie';
  enviando = false;
  erro = '';

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const planoQuery = (params.get('plano') || '').trim().toLowerCase();
      if (planoQuery) {
        this.planoId = planoQuery;
        return;
      }
      try {
        if (typeof localStorage !== 'undefined') {
          const salvo = localStorage.getItem('altcine-plano-selecionado');
          if (salvo) {
            this.planoId = salvo;
          }
        }
      } catch {}
    });
  }

  get requisitosSenha(): RequisitosSenha {
    return avaliarForcaSenha(this.senha);
  }

  alternarMostrarSenha(): void {
    this.mostrarSenha = !this.mostrarSenha;
  }

  dadosValidos(): boolean {
    return (
      validarNomeCompleto(this.nomeCompleto) &&
      validarNomeUsuario(this.nomeUsuario) &&
      validarEmailRobusto(this.email) &&
      validarSenhaForte(this.senha) &&
      this.confirmarSenha === this.senha
    );
  }

  cadastrar(form?: NgForm): void {
    if (this.enviando) {
      return;
    }

    this.erro = '';

    if (form?.invalid || !this.dadosValidos()) {
      form?.control.markAllAsTouched();
      this.erro =
        'Preencha todos os campos corretamente. A senha deve ter 8+ caracteres com maiúscula, minúscula, número e símbolo.';
      return;
    }

    this.enviando = true;
    const usuarioLimpo = this.nomeUsuario.trim().toLowerCase();
    const emailLimpo = this.email.trim().toLowerCase();

    this.usuarioService.getUsuarios().subscribe({
      next: (existentes) => {
        const duplicado = existentes.some(
          (u) =>
            u.nomeUsuario.trim().toLowerCase() === usuarioLimpo ||
            u.email.trim().toLowerCase() === emailLimpo
        );
        if (duplicado) {
          this.enviando = false;
          this.erro = 'Nome de usuário ou e-mail já cadastrado.';
          this.cdr.detectChanges();
          return;
        }
        this.enviarNovoUsuario();
      },
      error: () => {
        this.enviarNovoUsuario();
      }
    });
  }

  private enviarNovoUsuario(): void {
    this.usuarioService
      .incluirUsuario({
        nomeCompleto: this.nomeCompleto,
        nomeUsuario: this.nomeUsuario,
        email: this.email,
        senha: this.senha,
        planoId: this.planoId || 'normie',
        avatar: 'img/assets/boy.svg'
      })
      .subscribe({
        next: () => {
          this.enviando = false;
          this.router.navigate(['/perfil']);
        },
        error: () => {
          this.enviando = false;
          this.erro = 'Não foi possível criar a conta no momento.';
          this.cdr.detectChanges();
        }
      });
  }
}
