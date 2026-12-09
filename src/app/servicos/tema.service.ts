import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TemaService {
  private readonly chaveTema = 'altcine-tema';
  modoEscuro = false;

  get temaEscuro(): boolean {
    return this.modoEscuro;
  }

  carregarTema(): void {
    this.modoEscuro = false;
    this.aplicarTema();
  }

  alternarTema(): void {
    this.definirTema(false);
  }

  definirTema(escuro: boolean): void {
    this.modoEscuro = false;
    this.salvarTema(false);
    this.aplicarTema();
  }

  private lerTemaSalvo(): string | null {
    try {
      if (typeof localStorage === 'undefined') {
        return null;
      }
      return localStorage.getItem(this.chaveTema);
    } catch {
      return null;
    }
  }

  private salvarTema(escuro: boolean): void {
    try {
      if (typeof localStorage === 'undefined') {
        return;
      }
      localStorage.setItem(this.chaveTema, escuro ? 'escuro' : 'claro');
    } catch {
      return;
    }
  }

  private aplicarTema(): void {
    if (typeof document === 'undefined') {
      return;
    }
    if (this.modoEscuro) {
      document.body.classList.add('tema-escuro');
      document.documentElement.setAttribute('data-bs-theme', 'dark');
    } else {
      document.body.classList.remove('tema-escuro');
      document.documentElement.setAttribute('data-bs-theme', 'light');
    }
  }
}
