import { ArticlesTable } from '@/src/components/articles/ArticlesTable'
import PageHeading from '@/src/components/Shared/PageHeading'
import { getScopedI18n } from '@/src/i18n/server-localization'
import { getHellocashArticles } from '@/src/lib/orders/invoice-parking/articles'

export default async function ArticlesPage() {
  const t = await getScopedI18n('Articles')
  const articles = await getHellocashArticles()

  return (
    <>
      <PageHeading title={t('title')} description={t('description')} />
      <ArticlesTable articles={articles} />
    </>
  )
}
