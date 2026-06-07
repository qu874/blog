import { readdirSync, readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import fm from 'front-matter'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const postsDir = join(root, 'posts')
const publicDataDir = join(root, 'public', 'data')
const publicPostsDir = join(root, 'public', 'posts')

if (!existsSync(postsDir)) {
  console.log('posts/ directory does not exist, creating...')
  mkdirSync(postsDir, { recursive: true })
}

const files = readdirSync(postsDir).filter(f => f.endsWith('.md'))

if (files.length === 0) {
  console.log('No posts found, generating empty index.')
  mkdirSync(publicDataDir, { recursive: true })
  writeFileSync(join(publicDataDir, 'posts.json'), '[]')
  process.exit(0)
}

const posts = files.map(filename => {
  const content = readFileSync(join(postsDir, filename), 'utf-8')
  const { attributes } = fm(content)

  const dateMatch = filename.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.md$/)
  const dateFromFile = dateMatch ? dateMatch[1] : null
  const slugFromFile = dateMatch ? dateMatch[2] : filename.replace(/\.md$/, '')

  return {
    slug: attributes.slug || slugFromFile,
    title: attributes.title || slugFromFile,
    date: attributes.date || dateFromFile || '',
    tags: Array.isArray(attributes.tags) ? attributes.tags : [],
    author: attributes.author || '32737',
    summary: attributes.summary || '',
    path: `posts/${filename}`
  }
})

// 按日期倒序
posts.sort((a, b) => b.date.localeCompare(a.date))

// 写索引
mkdirSync(publicDataDir, { recursive: true })
writeFileSync(join(publicDataDir, 'posts.json'), JSON.stringify(posts, null, 2))

// 复制 markdown 文件
if (existsSync(publicPostsDir)) {
  rmSync(publicPostsDir, { recursive: true })
}
mkdirSync(publicPostsDir, { recursive: true })
files.forEach(f => {
  cpSync(join(postsDir, f), join(publicPostsDir, f))
})

console.log(`Built index with ${posts.length} post(s).`)
