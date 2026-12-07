'use client'
// src/app/(authed)/lancamentos/_components/FilterBar.tsx
// Barra de filtros + busca da lista de Lançamentos (Fase 17, Fatia 2).
// Client component com estado LEVANTADO: recebe `filtros` + `onChange` da
// TransactionList e só reporta mudanças — a filtragem em si é feita pela função
// pura `filtrarLancamentos` (Fatia 1), no cliente, sobre os lançamentos já
// carregados do mês. Casa-only: nenhum seletor/filtro de empresa. pt-BR; ≥44px.
import { Search } from 'lucide-react'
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
import type { Category } from '@prisma/client'

// Estado neutro padrão: nenhum critério ativo (idêntico ao sem-filtro da Fase 16).
export const FILTROS_NEUTROS: FiltrosLista = {
  tipo: 'TODOS',
  categoriaId: 'TODAS',
  status: 'TODOS',
  q: '',
}

/** Verdadeiro se algum critério está ativo (q com texto ou algum select ≠ neutro). */
export function temFiltroAtivo(f: FiltrosLista): boolean {
  return (
    f.q.trim() !== '' ||
    f.tipo !== 'TODOS' ||
    f.categoriaId !== 'TODAS' ||
    f.status !== 'TODOS'
  )
}

interface FilterBarProps {
  filtros: FiltrosLista
  onChange: (f: FiltrosLista) => void
  categorias: Category[]
}

export function FilterBar({ filtros, onChange, categorias }: FilterBarProps) {
  // Só categorias da Casa (empresaId === null) montam as opções do select.
  const categoriasCasa = categorias.filter((c) => c.empresaId === null)
  const ativo = temFiltroAtivo(filtros)

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      {/* Busca por descrição */}
      <div className="relative sm:min-w-[220px] sm:flex-1">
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
          className="min-h-[44px] pl-9"
        />
      </div>

      {/* Tipo */}
      <Select
        value={filtros.tipo}
        onValueChange={(v) =>
          onChange({ ...filtros, tipo: v as FiltrosLista['tipo'] })
        }
      >
        <SelectTrigger
          aria-label="Filtrar por tipo"
          className="min-h-[44px] sm:w-[150px]"
        >
          <SelectValue placeholder="Tipo" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="TODOS">Todos</SelectItem>
          <SelectItem value="ENTRADA">Entrada</SelectItem>
          <SelectItem value="SAIDA">Saída</SelectItem>
        </SelectContent>
      </Select>

      {/* Categoria (só da Casa) */}
      <Select
        value={filtros.categoriaId}
        onValueChange={(v) => onChange({ ...filtros, categoriaId: v })}
      >
        <SelectTrigger
          aria-label="Filtrar por categoria"
          className="min-h-[44px] sm:w-[180px]"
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

      {/* Status */}
      <Select
        value={filtros.status}
        onValueChange={(v) =>
          onChange({ ...filtros, status: v as FiltrosLista['status'] })
        }
      >
        <SelectTrigger
          aria-label="Filtrar por status"
          className="min-h-[44px] sm:w-[150px]"
        >
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="TODOS">Todos</SelectItem>
          <SelectItem value="PAGO">Pago</SelectItem>
          <SelectItem value="EM_ABERTO">Em aberto</SelectItem>
        </SelectContent>
      </Select>

      {/* Limpar — só quando há filtro ativo */}
      {ativo && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => onChange(FILTROS_NEUTROS)}
          className="min-h-[44px]"
        >
          Limpar
        </Button>
      )}
    </div>
  )
}
