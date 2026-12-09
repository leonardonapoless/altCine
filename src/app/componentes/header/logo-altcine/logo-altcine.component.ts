import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-logo-altcine',
  standalone: true,
  templateUrl: './logo-altcine.component.html',
  styleUrl: './logo-altcine.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LogoAltcineComponent {
  private static contadorId = 0;
  readonly uid = `logo-altcine-${++LogoAltcineComponent.contadorId}`;

  @Input() tema: 'auto' | 'claro' | 'escuro' = 'auto';
}
