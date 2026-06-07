export interface PostMeta {
  slug: string
  title: string
  date: string
  tags: string[]
  author: string
  summary: string
  path: string
}

export interface PostGroup {
  year: number
  month: number
  posts: PostMeta[]
}

export interface CalendarDay {
  date: string
  count: number
}
