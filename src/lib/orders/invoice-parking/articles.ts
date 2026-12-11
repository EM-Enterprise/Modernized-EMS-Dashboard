import 'server-only'
import type { ArticleResource } from '@em-enterprise/hellocash-api/schemas'
import { unstable_cache } from 'next/cache'
import getHellocashAPI from '@/src/hooks/Shared/HelloCash'

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const ARTICLE_CACHE_REVALIDATE_SECONDS = 24 * 60 * 60

/**
 * Caches the retrieval of all (simple) hellocash-articles, thus `ArticleResource` articles.
 * @returns An array of all the `ArticleResources` articles
 */
const getAllArticles = unstable_cache(
  async (): Promise<ArticleResource[]> => {
    const { getArticles } = getHellocashAPI()
    const articles: ArticleResource[] = []
    const limit = 100
    const delay = 250

    let offset = 0
    let hasMore = true

    while (hasMore) {
      const { data, pagination } = await getArticles({
        limit,
        offset,
        status: 'all',
      })

      articles.push(...data)

      hasMore = pagination.has_more
      const next = pagination.offset + pagination.limit
      if (hasMore && (!data.length || next <= offset)) throw new Error('Invalid article pagination')
      offset = next

      if (hasMore) {
        await sleep(delay)
      }
    }

    return articles
  },
  ['hellocash-articles'],
  {
    revalidate: ARTICLE_CACHE_REVALIDATE_SECONDS,
  },
)

export async function getHellocashArticles(): Promise<ArticleResource[]> {
  const articles = await getAllArticles()
  return articles.filter((article) => article.status === 'active')
}
