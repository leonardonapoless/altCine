import { describe, expect, it } from 'vitest';
import {
  correspondeBusca,
  evaluatePasswordStrength,
  extrairYoutubeId,
  isValidCalendarDate,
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

describe('validacao.util', () => {
  it('valida senhas fortes e avalia requisitos corretamente', () => {
    expect(isValidPassword('123456')).toBe(false);
    expect(isValidPassword('abcdefgh')).toBe(false);
    expect(isValidPassword('Abcdefgh')).toBe(false);
    expect(isValidPassword('Abcdef12')).toBe(false);
    expect(isValidPassword('Abc 1234!')).toBe(false);
    expect(isValidPassword('AltCine@2026')).toBe(true);

    const req = evaluatePasswordStrength('AltCine@2026');
    expect(req.isValid).toBe(true);
    expect(req.level).toBe('strong');
    expect(req.score).toBe(5);
  });

  it('valida email, nome completo e usuario com regex e validator', () => {
    expect(isValidEmail('cinefilo@altcine.com.br')).toBe(true);
    expect(isValidEmail('invalido@localhost')).toBe(false);
    expect(isValidFullName('José da Silva-Neto')).toBe(true);
    expect(isValidFullName('12345')).toBe(false);
    expect(isValidUsername('cinefilo_bh')).toBe(true);
    expect(isValidUsername('.invalido.')).toBe(false);
  });

  it('valida campos de filmes, sessoes e CEP/endereco', () => {
    expect(isValidImageSource('img/capa-sometimes.jpg')).toBe(true);
    expect(isValidImageSource('https://exemplo.com/poster.jpg')).toBe(true);
    expect(isValidImageSource('ftp://invalido.com/a.jpg')).toBe(false);

    expect(extrairYoutubeId('https://www.youtube.com/watch?v=z9gIOmX1G-s')).toBe('z9gIOmX1G-s');
    expect(isValidYoutubeId('https://youtu.be/z9gIOmX1G-s')).toBe(true);
    expect(isValidYoutubeId('curto')).toBe(false);

    expect(isValidStateCode('MG')).toBe(true);
    expect(isValidStateCode('XX')).toBe(false);
    expect(isValidSessionTime('19h30')).toBe(true);
    expect(isValidSessionTime('21:15')).toBe(true);
    expect(isValidSessionTime('25h99')).toBe(false);

    expect(isValidCalendarDate('29', '02', '2024')).toBe(true);
    expect(isValidCalendarDate('31', '02', '2024')).toBe(false);

    expect(isValidPostalOrAddress('30130-010')).toBe(true);
    expect(isValidPostalOrAddress('Savassi, BH')).toBe(true);
    expect(isValidPostalOrAddress('12')).toBe(false);
  });

  it('correspondeBusca normaliza acentos, aliases e escapa caracteres regex', () => {
    expect(correspondeBusca('Belo Horizonte - UNA Cine Belas Artes', 'bh belas')).toBe(true);
    expect(correspondeBusca('Que Horas Ela Volta?', 'horas (volta)?')).toBe(true);
    expect(correspondeBusca('São Paulo - CineSesc', 'sp cinesesc')).toBe(true);
    expect(correspondeBusca('Marte Um', 'paris')).toBe(false);
  });
});
