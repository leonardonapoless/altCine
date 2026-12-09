import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { correspondeBusca, normalizarBusca } from '../../../validadores/validacao.util';

@Component({
  selector: 'app-campo-busca-dropdown',
  imports: [FormsModule],
  templateUrl: './campo-busca-dropdown.component.html',
  styleUrl: './campo-busca-dropdown.component.css'
})
export class CampoBuscaDropdownComponent {
  @Input() idCampo = '';
  @Input() opcoes: string[] = [];
  @Input() valor = '';
  @Input() placeholder = '';
  @Output() valorChange = new EventEmitter<string>();

  aberto = false;

  normalizar(texto: string): string {
    return normalizarBusca(texto);
  }

  opcoesFiltradas(): string[] {
    const termo = this.normalizar(this.valor);
    if (!termo) {
      return this.opcoes;
    }
    const exato = this.opcoes.some((opcao) => this.normalizar(opcao) === termo);
    if (exato) {
      return this.opcoes;
    }
    return this.opcoes.filter((opcao) => correspondeBusca(opcao, this.valor));
  }

  abrir(): void {
    this.aberto = true;
  }

  fechar(): void {
    this.aberto = false;
  }

  alternar(evento: MouseEvent): void {
    evento.preventDefault();
    this.aberto = !this.aberto;
  }

  aoDigitar(novoValor: string): void {
    this.valor = novoValor;
    this.aberto = true;
    this.valorChange.emit(novoValor);
  }

  selecionar(opcao: string, evento: MouseEvent): void {
    evento.preventDefault();
    this.valor = opcao;
    this.aberto = false;
    this.valorChange.emit(opcao);
  }
}
