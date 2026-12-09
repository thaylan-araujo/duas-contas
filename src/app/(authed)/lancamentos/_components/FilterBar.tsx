'use client'
// src/app/(authed)/lancamentos/_components/FilterBar.tsx
// Chip bar de filtros + busca da lista de Lançamentos (Fase 17 lógica, Fase 28
// apresentação). Client component com estado LEVANTADO: recebe `filtros` +
// `onChange` da TransactionList e só reporta mudanças — a filtragem em si é feita
// pela função pura `filtrarLancamentos` (Fase 17), no cliente, sobre os
// lançamentos já carregados do mês. Casa-only: nenhum seletor/filtro de empresa.
// pt-BR; ≥44px.
//
// Fase 28 (fiel prints 04/38): os controles vivem num CHIP BAR único — uma barra
// arredondada discreta (`bg-bg`) com Tipo · Categoria · Status como "chips"
// (dropdowns com chevron) à esquerda e a busca (lupa) à direita; "Limpar" surge
// discreto só com filtro ativo. SÓ a apresentação mudou — contrato de props,
// opções, FILTROS_NEUTROS e temFiltroAtivo seguem inalterados.
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { FiltrosLista } from '../_lib/lista-visual'
import type { Category, Tag } from '@prisma/client'

// Estado neutro padrão: nenhum critério ativo (idêntico ao sem-filtro da Fase 16).
export const FILTROS_NEUTROS: FiltrosLista = {
  tipo: 'TODOS',
  categoriaId: 'TODAS',
  status: 'TODOS',
  q: '',
  tagId: 'TODAS',
  dataInicio: '',
  dataFim: '',
}

/** Verdadeiro se algum critério está ativo (q com texto ou algum select ≠ neutro). */
export function temFiltroAtivo(f: FiltrosLista): boolean {
  return (
    f.q.trim() !== '' ||
    f.tipo !== 'TODOS' ||
    f.categoriaId !== 'TODAS' ||
    f.status !== 'TODOS' ||
    f.tagId !== 'TODAS' ||
    f.dataInicio !== '' ||
    f.dataFim !== ''
  )
}

interface FilterBarProps {
  filtros: FiltrosLista
  onChange: (f: FiltrosLista) => void
  categorias: Category[]
  // Tags da Casa (getTags) — montam o dropdown "Tags" (Fase 34, Fatia 3).
  tags: Tag[]
}

// Trigger de "chip": discreto em `bg-card`, arredondado, borda sutil; quando o
// critério está ativo (≠ neutro), o texto fica em azul de ação (`text-casa`),
// sinalizando o filtro aplicado (equivalente ao "verde" do Organizze, na nossa
// cor). Sempre ≥44px.
function chipTriggerClass(ativo: boolean): string {
  return cn(
    'min-h-[44px] w-auto shrink-0 gap-1 rounded-full border-border bg-card px-4',
    'text-text-secondary',
    ativo && 'font-medium text-casa'
  )
}

export function FilterBar({ filtros, onChange, categorias, tags }: FilterBarProps) {
  // Só categorias da Casa (empresaId === null) montam as opções do select.
  const categoriasCasa = categorias.filter((c) => c.empresaId === null)
  const ativo = temFiltroAtivo(filtros)

  return (
    <div className="flex items-center gap-2 overflow-x-auto rounded-full bg-bg px-2 py-1.5">
      {/* Tipo (chip) */}
      <Select
        value={filtros.tipo === 'TODOS' ? undefined : filtros.tipo}
        onValueChange={(v) =>
          onChange({ ...filtros, tipo: v as FiltrosLista['tipo'] })
        }
      >
        <SelectTrigger
          aria-label="Filtrar por tipo"
          className={chipTriggerClass(filtros.tipo !== 'TODOS')}
        >
          <SelectValue placeholder="Tipo" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="TODOS">Todos</SelectItem>
          <SelectItem value="ENTRADA">Entrada</SelectItem>
          <SelectItem value="SAIDA">Saída</SelectItem>
        </SelectContent>
      </Select>

      {/* Categoria (só da Casa) (chip) */}
      <Select
        value={filtros.categoriaId === 'TODAS' ? undefined : filtros.categoriaId}
        onValueChange={(v) => onChange({ ...filtros, categoriaId: v })}
      >
        <SelectTrigger
          aria-label="Filtrar por categoria"
          className={chipTriggerClass(filtros.categoriaId !== 'TODAS')}
        >
          <SelectValue placeholder="Categoria" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="TODAS">Todas</SelectItem>
          {categoriasCasa.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Status (chip) */}
      <Select
        value={filtros.status === 'TODOS' ? undefined : filtros.status}
        onValueChange={(v) =>
          onChange({ ...filtros, status: v as FiltrosLista['status'] })
        }
      >
        <SelectTrigger
          aria-label="Filtrar por status"
          className={chipTriggerClass(filtros.status !== 'TODOS')}
        >
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="TODOS">Todos</SelectItem>
          <SelectItem value="PAGO">Pago</SelectItem>
          <SelectItem value="EM_ABERTO">Em aberto</SelectItem>
        </SelectContent>
      </Select>

      {/* Tags (chip) — Fase 34, Fatia 3. Single-tag; "Todas" é o neutro. */}
      <Select
        value={filtros.tagId === 'TODAS' ? undefined : filtros.tagId}
        onValueChange={(v) => onChange({ ...filtros, tagId: v })}
      >
        <SelectTrigger
          aria-label="Filtrar por tag"
          className={chipTriggerClass(filtros.tagId !== 'TODAS')}
        >
          <SelectValue placeholder="Tags" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="TODAS">Todas</SelectItem>
          {tags.map((t) => (
            <SelectItem key={t.id} value={t.id}>
              {t.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Período (De–Até) — dois inputs de data discretos, no estilo do chip bar.
          '' = neutro; preenchidos filtram por intervalo fechado (dia local). */}
      <div
        className={cn(
          'flex min-h-[44px] shrink-0 items-center gap-1 rounded-full border border-border bg-card px-3',
          (filtros.dataInicio !== '' || filtros.dataFim !== '') &&
            'font-medium text-casa'
        )}
      >
        <span className="text-sm text-text-secondary">Período</span>
        <input
          type="date"
          value={filtros.dataInicio}
          max={filtros.dataFim || undefined}
          onChange={(e) => onChange({ ...filtros, dataInicio: e.target.value })}
          aria-label="Filtrar a partir da data"
          className="min-h-[44px] rounded-full bg-transparent px-1 text-sm text-text-primary"
        />
        <span aria-hidden="true" className="text-sm text-text-secondary">
          –
        </span>
        <input
          type="date"
          value={filtros.dataFim}
          min={filtros.dataInicio || undefined}
          onChange={(e) => onChange({ ...filtros, dataFim: e.target.value })}
          aria-label="Filtrar até a data"
          className="min-h-[44px] rounded-full bg-transparent px-1 text-sm text-text-primary"
        />
      </div>

      {/* Limpar — só quando há filtro ativo (discreto) */}
      {ativo && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => onChange(FILTROS_NEUTROS)}
          className="min-h-[44px] shrink-0 rounded-full px-3 text-text-secondary"
        >
          Limpar
        </Button>
      )}

      {/* Busca por descrição — à direita (lupa + campo discreto) */}
      <div className="relative ml-auto min-w-[160px] shrink-0 sm:min-w-[220px]">
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
        />
        <Input
          type="search"
          value={filtros.q}
          onChange={(e) => onChange({ ...filtros, q: e.target.value })}
          placeholder="Buscar lançamento…"
          aria-label="Buscar lançamento"
          className="min-h-[44px] rounded-full border-border bg-card pl-9"
        />
      </div>
    </div>
  )
}
