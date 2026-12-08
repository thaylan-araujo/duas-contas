// src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx
// Server Component — conteúdo da aba "Contas fixas" do hub Lançamentos.
// A aba é SÓ CADASTRO (quick 261208-fbi): não mostra mais o bloco de "contas do
// mês", que DUPLICAVA o que já aparece na Visão Geral (leitura) e nas outras abas
// de Lançamentos (com marcar pago). Compõe componentes EXISTENTES:
// - CRUD de FixedAccount (FixedAccountTable + NewFixedAccountButton) + o botão
//   standalone GerarContasMesButton (gatilho de gerar o mês, idempotente).
// - "Gastos do ano" (AnnualExpenseTable + NewAnnualExpenseButton).
// NÃO inclui metas (foram para /metas). Não edita nenhum _lib/.
import { loadDashboardData } from '../../visao-geral/_lib/loader'
import { loadContasFixasData } from '../../contas-fixas/_lib/loader'
import { FixedAccountTable } from '../../contas-fixas/_components/FixedAccountTable'
import { AnnualExpenseTable } from '../../contas-fixas/_components/AnnualExpenseTable'
import { GerarContasMesButton } from '../../contas-fixas/_components/GerarContasMesButton'
import {
  NewFixedAccountButton,
  NewAnnualExpenseButton,
} from '../../contas-fixas/_components/NewEntityButtons'

interface ContasFixasTabContentProps {
  userId: string
  currentMonth: string
}

export async function ContasFixasTabContent({
  userId,
  currentMonth,
}: ContasFixasTabContentProps) {
  // Carrega o CRUD de contas fixas / gastos do ano + o flag temFixasCadastradas
  // (do dashboard Casa → empresaId null), que controla a exibição do botão
  // "Gerar contas do mês". A LISTA do mês não é mais montada aqui.
  const [dashboard, contasFixasData] = await Promise.all([
    loadDashboardData(userId, currentMonth, null),
    loadContasFixasData(userId),
  ])

  const { temFixasCadastradas } = dashboard
  const { fixedAccounts, annualExpenses, categories } = contasFixasData

  // Duas seções com título e respiro: Contas fixas cadastradas → Gastos do ano.
  // `gap-8` dá o respiro da aba Lançamentos; cada seção é um cartão
  // `rounded-card border border-border bg-card` sem sombra.
  return (
    <div className="flex flex-col gap-8">
      {/* 1. Contas fixas cadastradas (+ gerar contas do mês) */}
      <section className="rounded-card border border-border bg-card p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-text-primary">
              Contas fixas cadastradas
            </h2>
            <p className="text-sm text-text-secondary">
              Entram sozinhas no planejamento todo mês
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {temFixasCadastradas && (
              <GerarContasMesButton month={currentMonth} />
            )}
            <NewFixedAccountButton categories={categories} />
          </div>
        </div>
        <FixedAccountTable accounts={fixedAccounts} categories={categories} />
        <p className="mt-3 text-xs text-text-secondary">
          As contas fixas do mês aparecem na Visão Geral e em Lançamentos.
        </p>
      </section>

      {/* 2. Gastos do ano */}
      <section className="rounded-card border border-border bg-card p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-text-primary">
              Gastos do ano
            </h2>
            <p className="text-sm text-text-secondary">
              Guarde um pouco por mês e não leve susto quando vencer
            </p>
          </div>
          <NewAnnualExpenseButton />
        </div>
        <AnnualExpenseTable expenses={annualExpenses} />
      </section>
    </div>
  )
}
