import { describe, expect, it } from 'vitest'
import {
  saudacaoPorHora,
  obterPrimeiroNome,
  obterIniciais,
  rotuloMesAno,
} from './shell'

// Helpers PUROS da barra superior/menu (Fase 27, Fatia 1). A hora e o mês
// chegam SEMPRE por parâmetro — nenhum helper lê o relógio por dentro.

describe('saudacaoPorHora', () => {
  // Faixas: 5–11 = Bom dia, 12–17 = Boa tarde, 18–4 = Boa noite.
  // Cobrimos todas as bordas (4,5,11,12,17,18,23,0) pois são onde a troca ocorre.
  it('faixa manhã (5–11) → "Bom dia", incluindo bordas 5 e 11', () => {
    expect(saudacaoPorHora(5)).toBe('Bom dia')
    expect(saudacaoPorHora(8)).toBe('Bom dia')
    expect(saudacaoPorHora(11)).toBe('Bom dia')
  })

  it('faixa tarde (12–17) → "Boa tarde", incluindo bordas 12 e 17', () => {
    expect(saudacaoPorHora(12)).toBe('Boa tarde')
    expect(saudacaoPorHora(15)).toBe('Boa tarde')
    expect(saudacaoPorHora(17)).toBe('Boa tarde')
  })

  it('faixa noite (18–4) → "Boa noite", incluindo bordas 18, 23, 0 e 4', () => {
    expect(saudacaoPorHora(18)).toBe('Boa noite')
    expect(saudacaoPorHora(23)).toBe('Boa noite')
    expect(saudacaoPorHora(0)).toBe('Boa noite')
    expect(saudacaoPorHora(4)).toBe('Boa noite')
  })

  it('cobre todas as horas 0..23 retornando sempre uma das três saudações', () => {
    for (let h = 0; h <= 23; h++) {
      expect(['Bom dia', 'Boa tarde', 'Boa noite']).toContain(saudacaoPorHora(h))
    }
  })
})

describe('obterPrimeiroNome', () => {
  it('deriva o primeiro nome antes do "." no local-part, capitalizado', () => {
    expect(obterPrimeiroNome('thaylan.araujo@x.com')).toBe('Thaylan')
  })

  it('aceita "_" como separador do local-part', () => {
    expect(obterPrimeiroNome('maria_silva@x.com')).toBe('Maria')
  })

  it('local-part sem separador → usa o local-part inteiro, capitalizado', () => {
    expect(obterPrimeiroNome('thaylan@x.com')).toBe('Thaylan')
  })

  it('já capitalizado permanece correto (não duplica caixa)', () => {
    expect(obterPrimeiroNome('Joao.Pedro@x.com')).toBe('Joao')
  })

  it('email vazio, nulo, indefinido ou sem "@" → fallback neutro "Olá"', () => {
    expect(obterPrimeiroNome('')).toBe('Olá')
    expect(obterPrimeiroNome(null)).toBe('Olá')
    expect(obterPrimeiroNome(undefined)).toBe('Olá')
    expect(obterPrimeiroNome('semarroba')).toBe('Olá')
  })
})

describe('obterIniciais', () => {
  it('duas partes → 1ª letra de cada, maiúsculas (ex.: "thaylan.araujo" → "TA")', () => {
    expect(obterIniciais('thaylan.araujo@x.com')).toBe('TA')
  })

  it('aceita "_" como separador', () => {
    expect(obterIniciais('maria_silva@x.com')).toBe('MS')
  })

  it('uma parte só → 1 letra maiúscula (ex.: "thaylan" → "T")', () => {
    expect(obterIniciais('thaylan@x.com')).toBe('T')
  })

  it('três ou mais partes → apenas as 2 primeiras iniciais', () => {
    expect(obterIniciais('ana.paula.souza@x.com')).toBe('AP')
  })

  it('email vazio, nulo, indefinido ou sem "@" → "?"', () => {
    expect(obterIniciais('')).toBe('?')
    expect(obterIniciais(null)).toBe('?')
    expect(obterIniciais(undefined)).toBe('?')
    expect(obterIniciais('semarroba')).toBe('?')
  })
})

describe('rotuloMesAno', () => {
  // 'YYYY-MM' → "<Mês por extenso pt-BR> <ano>", primeira letra maiúscula.
  // Parse explícito dos componentes: NÃO depende de timezone.
  it('"2026-12" → "Dezembro 2026"', () => {
    expect(rotuloMesAno('2026-12')).toBe('Dezembro 2026')
  })

  it('"2026-01" → "Janeiro 2026"', () => {
    expect(rotuloMesAno('2026-01')).toBe('Janeiro 2026')
  })

  it('"2024-02" → "Fevereiro 2024"', () => {
    expect(rotuloMesAno('2024-02')).toBe('Fevereiro 2024')
  })

  it('capitaliza a inicial do mês (date-fns + locale ptBR retorna minúsculo)', () => {
    const rotulo = rotuloMesAno('2026-07')
    expect(rotulo).toBe('Julho 2026')
    expect(rotulo[0]).toBe(rotulo[0].toUpperCase())
  })
})
