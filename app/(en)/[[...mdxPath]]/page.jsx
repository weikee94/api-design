import { docsPage } from '../../_components/docs-page'

const page = docsPage([])

export const generateStaticParams = page.generateStaticParams
export const generateMetadata = page.generateMetadata
export default page.Page
