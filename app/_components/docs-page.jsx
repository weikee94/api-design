import { generateStaticParamsFor, importPage } from 'nextra/pages'
import { useMDXComponents as getMDXComponents } from '../../mdx-components'

const Wrapper = getMDXComponents().wrapper
const allParams = generateStaticParamsFor('mdxPath')

// `prefix` is the folder inside content/ that a route tree serves:
// [] for English, ['zh'] for Chinese.
export function docsPage(prefix) {
  const load = async (props) => {
    const params = await props.params
    const result = await importPage([...prefix, ...(params.mdxPath ?? [])])
    return { params, result }
  }

  return {
    async generateStaticParams() {
      return (await allParams())
        .filter(({ mdxPath }) =>
          prefix.length ? mdxPath[0] === prefix[0] : mdxPath[0] !== 'zh'
        )
        .map(({ mdxPath }) => ({ mdxPath: mdxPath.slice(prefix.length) }))
    },

    async generateMetadata(props) {
      return (await load(props)).result.metadata
    },

    async Page(props) {
      const { params, result } = await load(props)
      const { default: MDXContent, toc, metadata } = result
      return (
        <Wrapper toc={toc} metadata={metadata}>
          <MDXContent {...props} params={params} />
        </Wrapper>
      )
    }
  }
}
