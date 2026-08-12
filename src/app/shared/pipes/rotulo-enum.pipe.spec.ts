import { describe, expect, it } from 'vitest';
import { RotuloEnumPipe } from './rotulo-enum.pipe';

describe('RotuloEnumPipe', () => {
  const pipe = new RotuloEnumPipe();

  it('traduz enums conhecidos para português', () => {
    expect(pipe.transform('NAO_AVALIADO')).toBe('Não avaliado');
    expect(pipe.transform('LIMITE_TEMPO')).toBe('Limite de tempo');
    expect(pipe.transform('EM_REVISAO')).toBe('Em revisão');
  });

  it('humaniza enums novos sem expor underscores', () => {
    expect(pipe.transform('NOVA_RESTRICAO')).toBe('Nova restrição');
  });

  it('usa um marcador para valores ausentes', () => {
    expect(pipe.transform(null)).toBe('-');
  });
});
