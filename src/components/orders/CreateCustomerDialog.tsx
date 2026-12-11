'use client'

import { useId, useMemo, useState } from 'react'
import { SimpleButton as Button } from '@/src/components/shadcn/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/src/components/shadcn/form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/src/components/shadcn/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/src/components/Shared/Dialog'
import Field from '@/src/components/Shared/form/Field'
import FormFieldError from '@/src/components/Shared/form/FormFieldError'
import useRHF from '@/src/hooks/Shared/form/useRHF'
import { useCurrentLocale, useI18n, useScopedI18n } from '@/src/i18n/client-localization'
import { OrderStatus } from '@/src/lib/orders/(status)/getOrderStatus'
import { createCustomerAction } from '@/src/lib/orders/createCustomerAction'
import { buildCreateCustomer, customerCountries, getExtendedCustomerSchema, sameCustomerAddress } from '@/src/lib/orders/extendedCustomerSchema'
import { cn } from '@/src/lib/Shared/utils'
import type { OrderDetailsData } from './order-details'

const customerFields = [
  { name: 'first_name', className: 'sm:col-span-5' },
  { name: 'last_name', className: 'sm:col-span-5' },
  { name: 'company_name', className: 'sm:col-span-12' },
  { name: 'email', className: 'sm:col-span-8' },
  { name: 'phone_number', className: 'sm:col-span-4' },
  { name: 'street', className: 'sm:col-span-8' },
  { name: 'house_number', className: 'sm:col-span-4' },
  { name: 'postal_code', className: 'sm:col-span-4' },
  { name: 'city', className: 'sm:col-span-8' },
  { name: 'state', className: 'sm:col-span-6' },
  { name: 'country_code', className: 'sm:col-span-6' },
] as const

export default function CreateCustomerDialog({ order, orderStatus, onClose, onCreated }: { order: OrderDetailsData; orderStatus: OrderStatus; onClose: () => void; onCreated: (id: number) => void }) {
  const t = useScopedI18n('OrderActions.customerDialog')
  const locale = useCurrentLocale()
  const translator = useI18n()
  const schema = useMemo(() => getExtendedCustomerSchema(translator), [translator])
  const id = useId()
  const [drafts, setDrafts] = useState(() => ({ billing: buildCreateCustomer(order, 'billing'), shipping: buildCreateCustomer(order, 'shipping') }))
  const [identical] = useState(() => sameCustomerAddress(drafts.billing, drafts.shipping))
  const [selected, setSelected] = useState<'billing' | 'shipping'>(orderStatus.billing.state === 'found' && orderStatus.shipping.state !== 'found' ? 'shipping' : 'billing')
  const countryNames = new Intl.DisplayNames([locale], { type: 'region' })

  const { form, baseFieldProps, runServerValidation, isServerValidationPending } = useRHF(
    schema,
    {
      mode: 'onChange',
      delayError: 150,
      defaultValues: () => ({ ...drafts[selected], country_code: customerCountries.find((country) => country === drafts[selected].country_code) }),
    },
    {
      serverAction: createCustomerAction,
      initialActionState: { success: false },
      onSuccess: ({ customerId }) => {
        onCreated(customerId)
        onClose()
      },
      onServerError: () => t('failed'),
    },
  )

  const {
    handleSubmit,
    clearErrors,
    formState: { errors, isSubmitting: isFormSubmitting },
    reset: resetInputs,
    trigger,
    getValues,
    control,
  } = form
  const isSubmitting = isFormSubmitting || isServerValidationPending

  const selectAddress = (source: 'billing' | 'shipping') => {
    const currentDraft = getValues()
    if (selected) setDrafts((previous) => ({ ...previous, [selected]: currentDraft }))
    const draft = selected === source ? currentDraft : drafts[source]
    resetInputs({ ...draft, country_code: customerCountries.find((country) => country === draft.country_code) })
    setSelected(source)
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isSubmitting) onClose()
      }}>
      <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-2xl'>
        <DialogHeader className='border-b border-b-neutral-400/80 pb-3 text-left dark:border-b-neutral-500/80'>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            noValidate
            onSubmit={handleSubmit(runServerValidation)}
            onChange={(event) => {
              clearErrors('root')
              // A company name also resolves the last-name-or-company error.
              if (event.target instanceof HTMLInputElement && event.target.name === 'company_name' && errors.last_name?.type === 'custom') void trigger('last_name')
            }}
            className='space-y-5'>
            <fieldset disabled={isSubmitting} className={cn('space-y-3', identical && 'hidden')}>
              <legend className='mb-2 text-sm font-medium'>{t('chooseAddress')}</legend>
              <div className='grid gap-3 sm:grid-cols-2'>
                {(['billing', 'shipping'] as const).map((source) => {
                  const address = order[source]
                  return (
                    <label key={source} className='flex cursor-pointer items-start gap-3 rounded-md border p-3 has-checked:border-ring dark:has-checked:border-ring'>
                      <input
                        type='radio'
                        name={`${id}-address`}
                        value={source}
                        checked={selected === source}
                        disabled={orderStatus[source].state === 'found'}
                        onChange={() => selectAddress(source)}
                        className='mt-1'
                      />
                      <span className='min-w-0 text-sm'>
                        <span className='block font-medium'>{t(identical ? 'combinedAddress' : source)}</span>
                        {orderStatus[source].state === 'found' && <span className='mt-1 block text-xs text-muted-foreground'>{t('alreadyRegistered')}</span>}
                        <span className='mt-1 block whitespace-pre-line text-muted-foreground'>
                          {[address.name, ...address.lines, address.country].filter(Boolean).join('\n') || t('emptyAddress')}
                        </span>
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>
            {selected && (
              <fieldset disabled={isSubmitting} className='grid grid-cols-1 items-start gap-4 sm:grid-cols-12'>
                <legend className='mb-3 text-sm font-medium'>{t('editAddress')}</legend>
                <FormField
                  control={control}
                  name='salutation'
                  render={({ field }) => (
                    <FormItem className='min-w-0 content-start sm:col-span-2'>
                      <FormLabel>{t('salutation')}</FormLabel>
                      <Select
                        name={field.name}
                        value={field.value ?? 'none'}
                        disabled={isSubmitting}
                        onValueChange={(value) => {
                          field.onChange(value === 'none' ? undefined : value)
                          clearErrors('root')
                        }}>
                        <FormControl>
                          <SelectTrigger ref={field.ref} onBlur={field.onBlur} className='w-full'>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value='none'>{t('salutations.none')}</SelectItem>
                          <SelectItem value='Herr'>{t('salutations.Herr')}</SelectItem>
                          <SelectItem value='Frau'>{t('salutations.Frau')}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {customerFields.map(({ name, className }) =>
                  name === 'country_code' ? (
                    <FormField
                      key={name}
                      control={control}
                      name='country_code'
                      render={({ field }) => (
                        <FormItem className={`min-w-0 content-start ${className}`}>
                          <FormLabel>{t('country_code')}</FormLabel>
                          <Select
                            name={field.name}
                            value={field.value ?? ''}
                            disabled={isSubmitting}
                            onValueChange={(value) => {
                              field.onChange(value)
                              clearErrors('root')
                            }}>
                            <FormControl>
                              <SelectTrigger ref={field.ref} onBlur={field.onBlur} className='w-full'>
                                <SelectValue placeholder={t('chooseCountry')} />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {customerCountries.map((country) => (
                                <SelectItem key={country} value={country}>
                                  {countryNames.of(country.toUpperCase())}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ) : (
                    <FormItem key={name} className={`min-w-0 content-start ${className}`}>
                      <Field {...baseFieldProps} name={name} label={t(name)} type={name === 'email' ? 'email' : name === 'phone_number' ? 'tel' : 'text'} className='w-full' />
                    </FormItem>
                  ),
                )}
              </fieldset>
            )}
            <FormFieldError field='root' errors={errors} showIcon />
            <DialogFooter>
              <Button type='button' variant='outline' disabled={isSubmitting} onClick={onClose}>
                {t('cancel')}
              </Button>
              <Button type='submit' isLoading={isSubmitting}>
                {t(isSubmitting ? 'creating' : 'submit')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
