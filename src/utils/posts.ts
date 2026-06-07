import type { PostMeta, PostGroup, CalendarDay } from '@/types'

let cachedPosts: PostMeta[] | null = null

export async function loadPosts(): Promise<PostMeta[]> {
  if (cachedPosts) return cachedPosts
  const resp = await fetch(`${import.meta.env.BASE_URL}data/posts.json`)
  cachedPosts = await resp.json()
  return cachedPosts!
}

export async function getPostBySlug(slug: string): Promise<PostMeta | undefined> {
  const posts = await loadPosts()
  return posts.find(p => p.slug === slug)
}

export async function getPostsByTag(tag: string): Promise<PostMeta[]> {
  const posts = await loadPosts()
  return posts.filter(p => p.tags.includes(tag))
}

export async function getAllTags(): Promise<string[]> {
  const posts = await loadPosts()
  const set = new Set<string>()
  posts.forEach(p => p.tags.forEach(t => set.add(t)))
  return [...set].sort()
}

export async function getPostGroups(): Promise<PostGroup[]> {
  const posts = await loadPosts()
  const map = new Map<string, PostMeta[]>()
  posts.forEach(p => {
    const [y, m] = p.date.split('-')
    const key = `${y}-${m}`
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(p)
  })
  return [...map.entries()]
    .map(([key, posts]) => {
      const [y, m] = key.split('-')
      return { year: +y, month: +m, posts }
    })
    .sort((a, b) => b.year - a.year || b.month - a.month)
}

export async function getCalendarData(year: number, month: number): Promise<CalendarDay[]> {
  const posts = await loadPosts()
  const countMap = new Map<string, number>()
  posts.forEach(p => {
    if (p.date.startsWith(`${year}-${String(month).padStart(2, '0')}`)) {
      countMap.set(p.date, (countMap.get(p.date) || 0) + 1)
    }
  })
  return [...countMap.entries()].map(([date, count]) => ({ date, count }))
}
