// src/app/(authed)/lancamentos/_lib/data-presets.test.ts
// Testes dos atalhos de data (helper puro, ambiente node). `hoje` é SEMPRE
// injetado fixo para não depender do relógio, e as datas são construídas com o
// construtor local new Date(y, m, d) — mês 0-based — para casar com o cálculo
// em dia LOCAL (sem drift de fuso).
import { describe, it, expect } from 'vitest'
import {
  intervaloPreset,
  presetDoIntervalo,
  rotuloIntervalo,
  PRESET_LABELS,
  type DataPreset,
} from './data-presets'

// 9 de dezembro de 2026 (mês 11 0-based), meio do mês — sem virar borda.
const HOJE = new Date(2026, 11, 9)

describe('intervaloPreset — intervalos relativos a um hoje fixo (2026-12-09)', () => {
  it('hoje → [hoje, hoje]', () => {
    expect(intervaloPreset('hoje', HOJE)).toEqual({
      dataInicio: '2026-12-09',
      dataFim: '2026-12-09',
    })
  })

  it('ontem → [hoje-1, hoje-1]', () => {
    expect(intervaloPreset('ontem', HOJE)).toEqual({
      dataInicio: '2026-12-08',
      dataFim: '2026-12-08',
    })
  })

  it('7d → [hoje-6, hoje]', () => {
    expect(intervaloPreset('7d', HOJE)).toEqual({
      dataInicio: '2026-12-03',
      dataFim: '2026-12-09',
    })
  })

  it('14d → [hoje-13, hoje]', () => {
    expect(intervaloPreset('14d', HOJE)).toEqual({
      dataInicio: '2026-11-26',
      dataFim: '2026-12-09',
    })
  })

  it('30d → [hoje-29, hoje]', () => {
    expect(intervaloPreset('30d', HOJE)).toEqual({
      dataInicio: '2026-11-10',
      dataFim: '2026-12-09',
    })
  })
})

describe('intervaloPreset — virada de mês (sem drift de fuso)', () => {
  // 3 de dezembro de 2026: 7d volta para novembro.
  const inicioDezembro = new Date(2026, 11, 3)

  it('7d a partir de 2026-12-03 começa em 2026-11-27', () => {
    expect(intervaloPreset('7d', inicioDezembro)).toEqual({
      dataInicio: '2026-11-27',
      dataFim: '2026-12-03',
    })
  })

  it('ontem no dia 1º do mês volta para o último dia do mês anterior', () => {
    // 1º de março de 2026 → ontem é 28/02/2026 (2026 não é bissexto).
    const primeiroMarco = new Date(2026, 2, 1)
    expect(intervaloPreset('ontem', primeiroMarco)).toEqual({
      dataInicio: '2026-02-28',
      dataFim: '2026-02-28',
    })
  })

  it('30d a partir de 2026-01-05 volta para dezembro do ano anterior', () => {
    const inicioJaneiro = new Date(2026, 0, 5)
    expect(intervaloPreset('30d', inicioJaneiro)).toEqual({
      dataInicio: '2025-12-07',
      dataFim: '2026-01-05',
    })
  })
})

describe('presetDoIntervalo — reconhece o atalho de um par de datas', () => {
  it('reconhece cada preset pelo seu intervalo', () => {
    const presets: DataPreset[] = ['hoje', 'ontem', '7d', '14d', '30d']
    for (const p of presets) {
      const { dataInicio, dataFim } = intervaloPreset(p, HOJE)
      expect(presetDoIntervalo(dataInicio, dataFim, HOJE)).toBe(p)
    }
  })

  it('devolve null para intervalo personalizado', () => {
    expect(presetDoIntervalo('2026-12-01', '2026-12-05', HOJE)).toBeNull()
  })

  it('devolve null quando algum lado está vazio', () => {
    expect(presetDoIntervalo('', '2026-12-09', HOJE)).toBeNull()
    expect(presetDoIntervalo('2026-12-09', '', HOJE)).toBeNull()
  })
})

describe('rotuloIntervalo — rótulo discreto do chip', () => {
  it('par completo → "dd/mm–dd/mm"', () => {
    expect(rotuloIntervalo('2026-12-03', '2026-12-09')).toBe('03/12–09/12')
  })

  it('mesmo dia → "dd/mm"', () => {
    expect(rotuloIntervalo('2026-12-09', '2026-12-09')).toBe('09/12')
  })

  it('só início → "a partir de dd/mm"', () => {
    expect(rotuloIntervalo('2026-12-03', '')).toBe('a partir de 03/12')
  })

  it('só fim → "até dd/mm"', () => {
    expect(rotuloIntervalo('', '2026-12-09')).toBe('até 09/12')
  })

  it('vazio → string vazia', () => {
    expect(rotuloIntervalo('', '')).toBe('')
  })
})

describe('PRESET_LABELS — rótulos pt-BR', () => {
  it('tem um rótulo para cada preset', () => {
    expect(PRESET_LABELS).toEqual({
      hoje: 'Hoje',
      ontem: 'Ontem',
      '7d': 'Últimos 7 dias',
      '14d': 'Últimos 14 dias',
      '30d': 'Últimos 30 dias',
    })
  })
})
