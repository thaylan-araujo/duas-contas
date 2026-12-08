// src/app/(authed)/lancamentos/_lib/tag-visual.test.ts
// Testes PUROS da paleta de cor das tags (Fase 34, Fatia 2). Ambiente node (sem
// DOM), espelhando lista-visual.test.ts. Só apresentação: classes estáticas,
// determinismo e fallback neutro — nenhuma query/serviço/Prisma.
import { describe, it, expect } from 'vitest'
import {
  corDaTag,
  TAG_CORES,
  TAG_CORES_MAP,
  NEUTRO,
} from './tag-visual'

// União de todas as classes permitidas (neutro + mapa). Nenhuma classe retornada
// por corDaTag pode estar fora deste conjunto (garante classes estáticas/literais).
const CLASSES_PERMITIDAS = new Set<string>([
  NEUTRO.bgLight,
  NEUTRO.text,
  ...Object.values(TAG_CORES_MAP).flatMap((d) => [d.bgLight, d.text]),
])

describe('corDaTag', () => {
  it('devolve o descritor NEUTRO para undefined', () => {
    expect(corDaTag(undefined)).toEqual(NEUTRO)
  })

  it('devolve o descritor NEUTRO para null', () => {
    expect(corDaTag(null)).toEqual(NEUTRO)
  })

  it('devolve o descritor NEUTRO para uma chave desconhecida', () => {
    expect(corDaTag('xyz')).toEqual(NEUTRO)
  })

  it('devolve o descritor NEUTRO para string vazia', () => {
    expect(corDaTag('')).toEqual(NEUTRO)
  })

  it('devolve o descritor do token azul para "casa"', () => {
    expect(corDaTag('casa')).toEqual(TAG_CORES_MAP.casa)
    expect(corDaTag('casa').bgLight).toBe('bg-casa-light')
    expect(corDaTag('casa').text).toBe('text-casa')
  })

  it('devolve o descritor do dourado para "dourado"', () => {
    expect(corDaTag('dourado')).toEqual(TAG_CORES_MAP.dourado)
    expect(corDaTag('dourado').bgLight).toBe('bg-dourado-light')
    expect(corDaTag('dourado').text).toBe('text-dourado')
  })

  it('é determinístico: a mesma chave sempre devolve o mesmo descritor', () => {
    expect(corDaTag('casa')).toBe(corDaTag('casa'))
    expect(corDaTag('qualquer-desconhecida')).toBe(NEUTRO)
  })

  it('toda classe retornada pertence à lista permitida (estática, nunca interpolada)', () => {
    const chaves = [...TAG_CORES, 'casa', 'dourado', 'xyz', '', undefined, null]
    for (const chave of chaves) {
      const d = corDaTag(chave)
      expect(CLASSES_PERMITIDAS.has(d.bgLight)).toBe(true)
      expect(CLASSES_PERMITIDAS.has(d.text)).toBe(true)
    }
  })
})

describe('TAG_CORES', () => {
  it('inclui casa e dourado', () => {
    expect(TAG_CORES).toContain('casa')
    expect(TAG_CORES).toContain('dourado')
  })

  it('tem pelo menos casa + dourado + 2 neutros (>= 4 opções)', () => {
    expect(TAG_CORES.length).toBeGreaterThanOrEqual(4)
  })

  it('cada chave oferecida existe no mapa de descritores', () => {
    for (const chave of TAG_CORES) {
      expect(TAG_CORES_MAP[chave]).toBeDefined()
    }
  })
})

describe('TAG_CORES_MAP', () => {
  it('só contém classes que começam com bg- e text- (nunca interpolação parcial)', () => {
    for (const d of Object.values(TAG_CORES_MAP)) {
      expect(d.bgLight.startsWith('bg-')).toBe(true)
      expect(d.text.startsWith('text-')).toBe(true)
    }
  })
})
