import { Footer, Layout, Navbar } from 'nextra-theme-docs'
import { Head, Search } from 'nextra/components'
import { LanguageSwitch } from './language-switch'
import 'nextra-theme-docs/style.css'

// Theme UI strings per language; English uses the theme's own defaults.
const ui = {
  en: { htmlLang: 'en', footer: 'Study notes', layout: {} },
  zh: {
    htmlLang: 'zh-CN',
    footer: '学习笔记',
    layout: {
      search: <Search placeholder="搜索文档…" emptyResult="没有结果" loading="加载中…" />,
      toc: { title: '本页目录', backToTop: '回到顶部' },
      editLink: '编辑此页',
      feedback: { content: '有问题？给我们反馈' },
      themeSwitch: { dark: '深色', light: '浅色', system: '跟随系统' }
    }
  }
}

export function DocsShell({ lang, pageMap, children }) {
  const { htmlLang, footer, layout } = ui[lang]
  const navbar = (
    <Navbar logo={<b>Grokking API Design</b>} projectLink="https://github.com/weikee94/api-design">
      <LanguageSwitch lang={lang} />
    </Navbar>
  )

  return (
    <html lang={htmlLang} dir="ltr" suppressHydrationWarning>
      <Head />
      <body>
        <Layout
          {...layout}
          navbar={navbar}
          pageMap={pageMap}
          docsRepositoryBase="https://github.com/weikee94/api-design/tree/main"
          sidebar={{ defaultMenuCollapseLevel: 1 }}
          footer={
            <Footer>
              {footer} · {new Date().getFullYear()}
            </Footer>
          }
        >
          {children}
        </Layout>
      </body>
    </html>
  )
}
