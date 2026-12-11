'use client'

import { useEffect, useRef, useState } from 'react'
import { CheckIcon, XIcon } from 'lucide-react'
import { toast } from 'react-toastify'
import { Badge } from '@/src/components/shadcn/badge'
import { SimpleButton as Button } from '@/src/components/shadcn/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/src/components/shadcn/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/src/components/Shared/Dialog'
import { useScopedI18n } from '@/src/i18n/client-localization'
import { loadInvoiceMappings, parkInvoiceAction } from '@/src/lib/orders/parkInvoiceAction'
import { cn } from '@/src/lib/Shared/utils'

export default function ParkInvoiceDialog({ orderId, onClose, onCreated }: { orderId: number; onClose: () => void; onCreated: () => void }) {
  const t = useScopedI18n('OrderActions.invoiceDialog')
  const [data, setData] = useState<Awaited<ReturnType<typeof loadInvoiceMappings>> | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [uncertain, setUncertain] = useState(false)
  const [allowUnmapped, setAllowUnmapped] = useState(false)
  const submittingRef = useRef(false)

  useEffect(() => {
    let cancelled = false
    loadInvoiceMappings(orderId)
      .then((result) => {
        if (!cancelled) {
          setData(result)
        }
      })
      .catch(() => {
        if (!cancelled) setError(t('loadFailed'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [orderId, attempt])

  const unmappedProducts = data ? data.orderItems.length - data.mappings.length : 0
  const canSubmit = !!data?.orderItems.length && !loading && !submitting && !uncertain && (unmappedProducts === 0 || allowUnmapped)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!canSubmit || !data || submittingRef.current) return
    submittingRef.current = true
    setSubmitting(true)
    setError('')
    try {
      const result = await parkInvoiceAction({ orderId, mappings: data.mappings, allowUnmapped })
      if (result.success) {
        toast.success(t('success'))
        onCreated()
      } else {
        setError(t(result.error))
        setUncertain(!!result.uncertain || result.error === 'duplicate')
      }
    } catch {
      setError(t('failed'))
      setUncertain(true)
    } finally {
      setSubmitting(false)
      submittingRef.current = false
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !submittingRef.current) onClose()
      }}>
      <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className='space-y-4'>
          {loading && (
            <div className='flex h-16 items-center justify-center gap-3 text-sm text-muted-foreground'>
              <div className='size-5 animate-spin rounded-full border-2 border-neutral-600 border-t-transparent dark:border-neutral-400 dark:border-t-transparent'></div>
              <p role='status'>{t('loading')}...</p>
            </div>
          )}
          {data && (
            <ul className='space-y-3'>
              {data.orderItems.map((item) => {
                const hellocashArticleId = data.mappings.find((mapping) => mapping?.woocommerce_product_id === item.id)?.hellocash_article_id
                const isMapped = !!hellocashArticleId
                return (
                  <li key={item.id} className='space-y-2 rounded-md border p-3'>
                    <div className='flex flex-wrap items-center justify-between gap-2'>
                      <span className='text-sm font-medium'>
                        {item.quantity} × {item.name}
                      </span>

                      <Badge
                        variant='outline'
                        tabIndex={0}
                        className={cn(
                          'gap-1.5',
                          isMapped ? 'border-success/30 bg-success/10 text-success-700 dark:text-success-300' : 'border-destructive/30 bg-destructive/5 text-destructive-700 dark:text-destructive-300',
                        )}>
                        {isMapped ? <CheckIcon /> : <XIcon />}
                        {t(!isMapped ? 'unmapped' : 'mapped')}
                      </Badge>
                    </div>
                    {item.sku && <p className='text-xs text-muted-foreground'>SKU: {item.sku}</p>}
                    {!isMapped && (
                      <Select
                        value={!hellocashArticleId ? 'none' : String(hellocashArticleId)}
                        disabled={submitting || uncertain}
                        onValueChange={(value) => {
                          setData({
                            ...data,
                            mappings: data.mappings.map((mapping) =>
                              mapping?.woocommerce_product_id === item.id ? { ...mapping, hellocash_article_id: value === 'none' ? undefined : Number(value) } : mapping,
                            ),
                          })
                          setAllowUnmapped(false)
                          setError('')
                        }}>
                        <SelectTrigger aria-label={t('selectProduct', { name: item.name })} className='w-full'>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='none'>{t('noLink')}</SelectItem>
                          {data.articles.map((product) => (
                            <SelectItem key={product.id} value={String(product.id)}>
                              {product.name} {product.code ? `(${product.code})` : `#${product.id}`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
          {data && !data.orderItems.length && <p>{t('empty')}</p>}
          {unmappedProducts > 0 && (
            <label className='flex items-start gap-2 text-sm'>
              <input
                type='checkbox'
                checked={allowUnmapped}
                disabled={submitting || uncertain}
                onChange={(event) => {
                  setAllowUnmapped(event.target.checked)
                  setError('')
                }}
                className='mt-1'
              />
              {t('confirmUnmapped', { count: unmappedProducts })}
            </label>
          )}
          {error && (
            <p role='alert' className='text-sm text-destructive'>
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type='button' variant='outline' disabled={submitting} onClick={onClose}>
              {t('cancel')}
            </Button>
            {!data && !loading && (
              <Button
                type='button'
                onClick={() => {
                  setLoading(true)
                  setError('')
                  setAttempt((value) => value + 1)
                }}>
                {t('retry')}
              </Button>
            )}
            <Button type='submit' disabled={!canSubmit} isLoading={submitting}>
              {t(submitting ? 'submitting' : 'submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
