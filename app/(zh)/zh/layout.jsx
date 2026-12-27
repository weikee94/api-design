import { getPageMap } from 'nextra/page-map'
import { DocsShell } from '../../_components/docs-shell'

export const metadata = {
  title: {
    default: 'Grokking API Design — 笔记',
    template: '%s — Grokking API Design'
  },
  description: 'Grokking API Design 课程的学习笔记：简短要点、对比表格和图示。'
}

export default async function RootLayout({ children }) {
  return (
    <DocsShell lang="zh" pageMap={await getPageMap('/zh')}>
      {children}
    </DocsShell>
  )
}
