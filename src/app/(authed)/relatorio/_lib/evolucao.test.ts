// src/app/(authed)/relatorio/_lib/evolucao.test.ts
// Testes Vitest dos helpers PUROS do bloco 4 do Relatório (Fatia 33-01 / VISFID-05).
// Sem React/DOM, sem Prisma — só lógica pura (ambiente node), no mesmo espírito de
// consolidado/_lib/projecao.test.ts e visao-geral/_components/maiores-gastos.test.ts.
// Cobrem: tamanho/ordem da janela de meses (N=6, N=3, N=1), virada de ano para trás,
// zero-padding do mês, rótulo "Mês/AA" pt-BR (incl. virada de ano) e mês inválido.
import { describe, it, expect } from 'vitest'
import { montarMesesAte, rotuloMesAno } from './evolucao'

describe('montarMesesAte (janela dos últimos N meses até o âncora — bloco 4)', () => {
  it('N=6 a partir de 2026-12 → jul..dez em ordem cronológica (âncora por último)', () => {
    expect(montarMesesAte('2026-12', 6)).toEqual([
      '2026-07',
      '2026-08',
      '2026-09',
      '2026-10',
      '2026-11',
      '2026-12',
    ])
  })

  it('N=3 a partir de 2027-01 → virada de ano para trás correta (nov/26, dez/26, jan/27)', () => {
    expect(montarMesesAte('2027-01', 3)).toEqual(['2026-11', '2026-12', '2027-01'])
  })

  it('N=1 devolve só o mês âncora', () => {
    expect(montarMesesAte('2026-06', 1)).toEqual(['2026-06'])
  })

  it('cada item vem zero-padded no formato YYYY-MM (nunca 2026-7)', () => {
    const meses = montarMesesAte('2026-09', 4)
    expect(meses).toEqual(['2026-06', '2026-07', '2026-08', '2026-09'])
    for (const m of meses) {
      expect(m).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/)
    }
  })

  it('N menor que 1 é tratado como 1 (clamp defensivo)', () => {
    expect(montarMesesAte('2026-06', 0)).toEqual(['2026-06'])
  })

  it('mês âncora inválido lança Error("Formato de mês inválido")', () => {
    expect(() => montarMesesAte('2026-13', 6)).toThrow('Formato de mês inválido')
    expect(() => montarMesesAte('abc', 6)).toThrow('Formato de mês inválido')
  })
})

describe('rotuloMesAno (rótulo "Mês/AA" pt-BR — UI-SPEC bloco 4)', () => {
  it('2026-12 → dez/26', () => {
    expect(rotuloMesAno('2026-12')).toBe('dez/26')
  })

  it('2027-01 → jan/27 (virada de ano)', () => {
    expect(rotuloMesAno('2027-01')).toBe('jan/27')
  })

  it('sem ponto final na abreviação do mês', () => {
    expect(rotuloMesAno('2026-07')).not.toMatch(/\./)
  })
})
