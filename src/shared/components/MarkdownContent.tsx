import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { JSX } from 'react'

const components: Components = {
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
}

const styles = [
  '[&_p]:mb-2 [&_p:last-child]:mb-0',
  '[&_strong]:font-semibold',
  '[&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-5',
  '[&_ol]:mb-2 [&_ol]:list-decimal [&_ol]:pl-5',
  '[&_li]:mb-1',
  '[&_h1]:mb-2 [&_h1]:text-lg [&_h1]:font-bold',
  '[&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-bold',
  '[&_h3]:mb-2 [&_h3]:text-base [&_h3]:font-semibold',
  '[&_a]:underline',
  '[&_code]:rounded [&_code]:bg-black/5 [&_code]:px-1 [&_code]:text-sm',
  '[&_pre]:mb-2 [&_pre]:overflow-x-auto [&_pre]:rounded [&_pre]:bg-black/5 [&_pre]:p-2',
  '[&_blockquote]:mb-2 [&_blockquote]:border-l-4 [&_blockquote]:border-[#2A2119] [&_blockquote]:pl-3 [&_blockquote]:italic',
  '[&_table]:mb-2 [&_table]:block [&_table]:overflow-x-auto [&_table]:text-sm',
  '[&_th]:border [&_th]:border-[#2A2119] [&_th]:px-2 [&_th]:py-1 [&_th]:text-left',
  '[&_td]:border [&_td]:border-[#2A2119] [&_td]:px-2 [&_td]:py-1',
  'break-words',
].join(' ')

export function MarkdownContent({ content }: { content: string }): JSX.Element {
  return (
    <div className={styles}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
