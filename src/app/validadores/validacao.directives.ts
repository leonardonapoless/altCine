import { Directive, Input, OnChanges, SimpleChanges, forwardRef } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';
import {
  isValidEmail,
  isValidFullName,
  isValidImageSource,
  isValidPassword,
  isValidPostalOrAddress,
  isValidSessionTime,
  isValidStateCode,
  isValidUsername,
  isValidYoutubeId
} from './validacao.util';

function provider(classe: unknown) {
  return {
    provide: NG_VALIDATORS,
    useExisting: forwardRef(() => classe),
    multi: true
  };
}

@Directive({
  selector: '[appValidEmail]',
  standalone: true,
  providers: [provider(EmailValidatorDirective)]
})
export class EmailValidatorDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    const valor = String(control.value ?? '');
    if (!valor.trim()) {
      return null;
    }
    return isValidEmail(valor) ? null : { invalidEmail: true };
  }
}

@Directive({
  selector: '[appNomeCompleto]',
  standalone: true,
  providers: [provider(NomeCompletoDirective)]
})
export class NomeCompletoDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    const valor = String(control.value ?? '');
    if (!valor.trim()) {
      return null;
    }
    return isValidFullName(valor) ? null : { nomeCompleto: true };
  }
}

@Directive({
  selector: '[appNomeUsuario]',
  standalone: true,
  providers: [provider(NomeUsuarioDirective)]
})
export class NomeUsuarioDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    const valor = String(control.value ?? '');
    if (!valor.trim()) {
      return null;
    }
    return isValidUsername(valor) ? null : { nomeUsuario: true };
  }
}

@Directive({
  selector: '[appSenhaForte]',
  standalone: true,
  providers: [provider(SenhaForteDirective)]
})
export class SenhaForteDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    const valor = String(control.value ?? '');
    if (!valor) {
      return null;
    }
    return isValidPassword(valor) ? null : { senhaForte: true };
  }
}

@Directive({
  selector: '[appConfirmarSenha]',
  standalone: true,
  providers: [provider(ConfirmarSenhaDirective)]
})
export class ConfirmarSenhaDirective implements Validator, OnChanges {
  @Input('appConfirmarSenha') senhaOriginal = '';
  private onChange?: () => void;

  ngOnChanges(changes: SimpleChanges): void {
    if ('senhaOriginal' in changes && this.onChange) {
      this.onChange();
    }
  }

  registerOnValidatorChange(fn: () => void): void {
    this.onChange = fn;
  }

  validate(control: AbstractControl): ValidationErrors | null {
    const valor = String(control.value ?? '');
    if (!valor) {
      return null;
    }
    return valor === (this.senhaOriginal || '') ? null : { senhaDiferente: true };
  }
}

@Directive({
  selector: '[appTextoNaoVazio]',
  standalone: true,
  providers: [provider(TextoNaoVazioDirective)]
})
export class TextoNaoVazioDirective implements Validator {
  @Input('appTextoNaoVazio') minTrim: number | string = 1;

  validate(control: AbstractControl): ValidationErrors | null {
    const valor = String(control.value ?? '');
    if (valor.length === 0) {
      return null;
    }
    const min = Number(this.minTrim) || 1;
    return valor.trim().length >= min ? null : { textoVazio: { min } };
  }
}

@Directive({
  selector: '[appImagemFonte]',
  standalone: true,
  providers: [provider(ImagemFonteDirective)]
})
export class ImagemFonteDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    const valor = String(control.value ?? '');
    if (!valor.trim()) {
      return null;
    }
    return isValidImageSource(valor) ? null : { imagemFonte: true };
  }
}

@Directive({
  selector: '[appYoutubeId]',
  standalone: true,
  providers: [provider(YoutubeIdDirective)]
})
export class YoutubeIdDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    const valor = String(control.value ?? '');
    if (!valor.trim()) {
      return null;
    }
    return isValidYoutubeId(valor) ? null : { youtubeId: true };
  }
}

@Directive({
  selector: '[appUfBr]',
  standalone: true,
  providers: [provider(UfBrDirective)]
})
export class UfBrDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    const valor = String(control.value ?? '');
    if (!valor.trim()) {
      return null;
    }
    return isValidStateCode(valor) ? null : { ufBr: true };
  }
}

@Directive({
  selector: '[appHorarioSessao]',
  standalone: true,
  providers: [provider(HorarioSessaoDirective)]
})
export class HorarioSessaoDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    const valor = String(control.value ?? '');
    if (!valor.trim()) {
      return null;
    }
    return isValidSessionTime(valor) ? null : { horarioSessao: true };
  }
}

@Directive({
  selector: '[appCepOuEndereco]',
  standalone: true,
  providers: [provider(CepOuEnderecoDirective)]
})
export class CepOuEnderecoDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    const valor = String(control.value ?? '');
    if (!valor.trim()) {
      return null;
    }
    return isValidPostalOrAddress(valor) ? null : { cepOuEndereco: true };
  }
}

export const VALIDACAO_DIRECTIVES = [
  EmailValidatorDirective,
  NomeCompletoDirective,
  NomeUsuarioDirective,
  SenhaForteDirective,
  ConfirmarSenhaDirective,
  TextoNaoVazioDirective,
  ImagemFonteDirective,
  YoutubeIdDirective,
  UfBrDirective,
  HorarioSessaoDirective,
  CepOuEnderecoDirective
] as const;
