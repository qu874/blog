import { marked } from 'marked'

export function renderMarkdown(raw: string): string {
  return marked.parse(raw) as string
}
