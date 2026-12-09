import { ChangeDetectorRef, Component, inject } from '@angular/core';

@Component({
  selector: 'app-historia-card',
  imports: [],
  templateUrl: './historia-card.component.html',
  styleUrl: './historia-card.component.css'
})
export class HistoriaCardComponent {
  private cdr = inject(ChangeDetectorRef);
  mostrarMais = false;

  alternarMais(): void {
    this.mostrarMais = !this.mostrarMais;
    this.cdr.detectChanges();
  }
}
