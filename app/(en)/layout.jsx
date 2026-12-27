import { getPageMap } from 'nextra/page-map'
import { DocsShell } from '../_components/docs-shell'

export const metadata = {
  title: {
    default: 'Grokking API Design — Notes',
    template: '%s — Grokking API Design'
  },
  description:
    'Study notes for the Grokking API Design course: terse bullets, comparison tables and diagrams.'
}

export default async function RootLayout({ children }) {
  // content/zh is served by its own route tree, so keep it out of this sidebar.
  const pageMap = (await getPageMap()).filter((item) => item.name !== 'zh')

  return (
    <DocsShell lang="en" pageMap={pageMap}>
      {children}
    </DocsShell>
  )
}
