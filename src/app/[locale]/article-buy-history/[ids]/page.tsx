import { notFound } from 'next/navigation'
import PurchaseHistory from '@/src/components/articles/PurchaseHistory'
import PageHeading from '@/src/components/Shared/PageHeading'
import { getScopedI18n } from '@/src/i18n/server-localization'
import { defaultHistoryRange, historyRangeSchema, parseArticleIds } from '@/src/lib/articles/purchase-history'
import { getHellocashArticles } from '@/src/lib/orders/invoice-parking/articles'

export default async function ArticleBuyHistoryPage({ params, searchParams }: { params: Promise<{ ids: string }>; searchParams: Promise<{ from?: string | string[]; to?: string | string[] }> }) {
  const { ids: rawIds } = await params
  const ids = parseArticleIds(decodeURIComponent(rawIds))
  if (!ids) notFound()

  const t = await getScopedI18n('Articles')
  const query = await searchParams
  const defaults = defaultHistoryRange()
  const parsed = historyRangeSchema.safeParse({ from: query.from ?? defaults.from, to: query.to ?? defaults.to })
  const range = parsed.success ? parsed.data : defaults

  const articles = await getHellocashArticles()
  const names: Map<number, string> = new Map(articles.map((article) => [article.id, article.name]))
  const historyArticles = ids.map((id) => ({ id, name: names.get(id) || t('articleFallback', { id }) }))

  return (
    <>
      <PageHeading title={t('historyTitle')} description={t('historyDescription')} showBreadcrumbs={false} />
      <PurchaseHistory key={`${ids.join(',')}:${range.from}:${range.to}:${parsed.success}`} articles={historyArticles} range={range} invalidRange={!parsed.success} />
    </>
  )
}
