// src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx
// Server Component — conteúdo da aba "Contas fixas" do hub Lançamentos (Fatia 2 /
// ROADMAP-P11-C3). Compõe componentes EXISTENTES (reuso, sem reescrever):
// - ContasFixasBloco INTERATIVO (sem readOnly) — gerar o mês / marcar pago, incl.
//   o fluxo de valor variável ("a definir") via MarcarPagoDialog.
// - CRUD de FixedAccount (FixedAccountTable + NewFixedAccountButton, com o toggle
//   isVariableAmount no FixedAccountSheet) e "Gastos do ano" (AnnualExpenseTable +
//   NewAnnualExpenseButton), espelhando as seções 3.1/3.2 de contas-fixas/page.tsx.
// NÃO inclui o bloco de metas (foi para /metas na Fatia 1). Não edita nenhum _lib/.
import { loadDashboardData } from '../../visao-geral/_lib/loader'
import { loadContasFixasData } from '../../contas-fixas/_lib/loader'
import { ContasFixasBloco } from '../../visao-geral/_components/ContasFixasBloco'
import { FixedAccountTable } from '../../contas-fixas/_components/FixedAccountTable'
import { AnnualExpenseTable } from '../../contas-fixas/_components/AnnualExpenseTable'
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
  // Dados do bloco "Contas fixas" do mês (sempre contexto Casa aqui → empresaId null)
  // + CRUD de contas fixas / gastos do ano.
  const [dashboard, contasFixasData] = await Promise.all([
    loadDashboardData(userId, currentMonth, null),
    loadContasFixasData(userId),
  ])

  const { contasFixasLinhas, temFixasCadastradas } = dashboard
  const { fixedAccounts, annualExpenses, categories } = contasFixasData

  // Três seções com título e respiro, na ordem D-06: Contas do mês → Contas fixas
  // cadastradas → Gastos do ano. `gap-8` dá o respiro da aba Lançamentos (Fase 28);
  // cada seção é um cartão `rounded-card border border-border bg-card` sem sombra.
  // ContasFixasBloco já traz o próprio cabeçalho/section ("Contas fixas" do mês),
  // por isso não recebe um wrapper extra aqui.
  return (
    <div className="flex flex-col gap-8">
      {/* 1. Contas do mês — INTERATIVO (gerar contas do mês / marcar pago) */}
      <ContasFixasBloco
        month={currentMonth}
        linhas={contasFixasLinhas}
        temFixasCadastradas={temFixasCadastradas}
      />

      {/* 2. Contas fixas cadastradas */}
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
          <NewFixedAccountButton categories={categories} />
        </div>
        <FixedAccountTable accounts={fixedAccounts} categories={categories} />
      </section>

      {/* 3. Gastos do ano */}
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
