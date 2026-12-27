'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

// The Chinese notes mirror the English ones under /zh, file name for file name,
// so switching language is just adding or removing that prefix.
export function LanguageSwitch({ lang }) {
  const pathname = usePathname()
  const zh = lang === 'zh'
  const href = zh
    ? pathname.replace(/^\/zh(?=\/|$)/, '') || '/'
    : `/zh${pathname === '/' ? '' : pathname}`

  return (
    <Link href={href} hrefLang={zh ? 'en' : 'zh-CN'} lang={zh ? 'en' : 'zh-CN'}>
      {zh ? 'English' : '中文'}
    </Link>
  )
}
