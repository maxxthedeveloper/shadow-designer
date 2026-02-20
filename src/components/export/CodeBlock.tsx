import { useCallback, useState } from 'react'

interface CodeBlockProps {
  code: string
  language: string
}

export function CodeBlock({ code, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }, [code])

  return (
    <div className="code-block">
      <div className="code-block-header">
        <span>{language}</span>
        <button className="btn btn-secondary" onClick={handleCopy} style={{ padding: '2px 8px', fontSize: 11, background: 'transparent', border: '1px solid #334155', color: '#94a3b8' }}>
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  )
}
