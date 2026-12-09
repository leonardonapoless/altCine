import { describe, expect, it } from 'vitest';
import {
  avaliarForcaSenha,
  correspondeBusca,
  extrairYoutubeId,
  validarCepOuEndereco,
  validarDataCalendario,
  validarEmailRobusto,
  validarFonteImagem,
  validarHorarioSessao,
  validarNomeCompleto,
  validarNomeUsuario,
  validarSenhaForte,
  validarUfBr,
  validarYoutubeId
} from './validacao.util';

describe('validacao.util', () => {
  it('valida senhas fortes e avalia requisitos corretamente', () => {
    expect(validarSenhaForte('123456')).toBe(false);
    expect(validarSenhaForte('abcdefgh')).toBe(false);
    expect(validarSenhaForte('Abcdefgh')).toBe(false);
    expect(validarSenhaForte('Abcdef12')).toBe(false);
    expect(validarSenhaForte('Abc 1234!')).toBe(false);
    expect(validarSenhaForte('AltCine@2026')).toBe(true);

    const req = avaliarForcaSenha('AltCine@2026');
    expect(req.valida).toBe(true);
    expect(req.nivel).toBe('forte');
    expect(req.pontuacao).toBe(5);
  });

  it('valida email, nome completo e usuario com regex e validator', () => {
    expect(validarEmailRobusto('cinefilo@altcine.com.br')).toBe(true);
    expect(validarEmailRobusto('invalido@localhost')).toBe(false);
    expect(validarNomeCompleto('José da Silva-Neto')).toBe(true);
    expect(validarNomeCompleto('12345')).toBe(false);
    expect(validarNomeUsuario('cinefilo_bh')).toBe(true);
    expect(validarNomeUsuario('.invalido.')).toBe(false);
  });

  it('valida campos de filmes, sessoes e CEP/endereco', () => {
    expect(validarFonteImagem('img/capa-sometimes.jpg')).toBe(true);
    expect(validarFonteImagem('https://exemplo.com/poster.jpg')).toBe(true);
    expect(validarFonteImagem('ftp://invalido.com/a.jpg')).toBe(false);

    expect(extrairYoutubeId('https://www.youtube.com/watch?v=z9gIOmX1G-s')).toBe('z9gIOmX1G-s');
    expect(validarYoutubeId('https://youtu.be/z9gIOmX1G-s')).toBe(true);
    expect(validarYoutubeId('curto')).toBe(false);

    expect(validarUfBr('MG')).toBe(true);
    expect(validarUfBr('XX')).toBe(false);
    expect(validarHorarioSessao('19h30')).toBe(true);
    expect(validarHorarioSessao('21:15')).toBe(true);
    expect(validarHorarioSessao('25h99')).toBe(false);

    expect(validarDataCalendario('29', '02', '2024')).toBe(true);
    expect(validarDataCalendario('31', '02', '2024')).toBe(false);

    expect(validarCepOuEndereco('30130-010')).toBe(true);
    expect(validarCepOuEndereco('Savassi, BH')).toBe(true);
    expect(validarCepOuEndereco('12')).toBe(false);
  });

  it('correspondeBusca normaliza acentos, aliases e escapa caracteres regex', () => {
    expect(correspondeBusca('Belo Horizonte - UNA Cine Belas Artes', 'bh belas')).toBe(true);
    expect(correspondeBusca('Que Horas Ela Volta?', 'horas (volta)?')).toBe(true);
    expect(correspondeBusca('São Paulo - CineSesc', 'sp cinesesc')).toBe(true);
    expect(correspondeBusca('Marte Um', 'paris')).toBe(false);
  });
});
