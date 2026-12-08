'use client';

import { cn } from '@/lib/utils';

export interface SegmentedControlProps {
  /** Abas a exibir — o pai define os rótulos (ex.: Despesa | Receita). */
  options: Array<{ value: string; label: string }>;
  /** Valor da aba ativa (controlado pelo pai). */
  value: string;
  /** Chamado ao clicar numa aba, com o `value` escolhido. */
  onChange: (value: string) => void;
  /** Rótulo acessível do grupo de abas. */
  ariaLabel: string;
  /** Classes extras mescladas no contêiner (trilho). */
  className?: string;
}

/**
 * Segmented control fiel ao print 06 do Organizze (em azul no lugar do verde):
 * um trilho cinza contínuo com N abas; a aba ativa vira um cartão branco com
 * texto azul, as inativas ficam em cinza. Genérico e controlado — não carrega
 * nenhuma regra de negócio (tipo de lançamento, pró-labore etc.); quem define
 * as opções é o pai. Cada aba tem área de toque ≥44px e `aria-pressed`.
 */
export function SegmentedControl({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: SegmentedControlProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'flex gap-1 rounded-lg border border-border bg-bg p-1',
        className,
      )}
    >
      {options.map((option) => {
        const isActive = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              'min-h-[44px] flex-1 rounded-md px-3 text-sm font-medium transition-colors',
              isActive
                ? 'bg-card text-casa shadow-sm'
                : 'text-text-secondary hover:text-text-primary',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
