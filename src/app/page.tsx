import { redirect } from 'next/navigation'

// Raiz do app: o middleware manda o não-logado para /login; o logado é
// redirecionado aqui para a Visão Geral (home do app, só Casa).
export default function RootPage() {
  redirect('/visao-geral')
}
