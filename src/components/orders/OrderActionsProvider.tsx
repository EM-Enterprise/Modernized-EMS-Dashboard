'use client'

import { createContext, type ReactNode, useContext, useState } from 'react'
import { FilePlus2, FileText, type LucideIcon, RefreshCw, UserPlus } from 'lucide-react'
import { toast } from 'react-toastify'
import { useScopedI18n } from '@/src/i18n/client-localization'
import CreateCustomerDialog from './CreateCustomerDialog'
import type { OrderDetailsData } from './order-details'

export type OrderAction = {
  label: string
  icon: LucideIcon
  onClick: () => void
  disabled?: boolean
}

export type OrderActions = Record<'draftInvoice' | 'createCustomer' | 'parkInvoice' | 'refreshStatus', OrderAction>

// Extend this union when implementing another action dialog. A single value keeps dialogs mutually exclusive.
type ActiveDialog = 'createCustomer' | null

type OrderActionContextProps = { actions: OrderActions; existingCustomerId: number | undefined }
const OrderActionsContext = createContext<OrderActionContextProps | null>(null)

export function useOrderActions() {
  const context = useContext(OrderActionsContext)
  if (!context) throw new Error('useOrderActions must be used within OrderActionsProvider')
  return context
}

/** Owns action state and dialog lifecycles for one order. Form state stays inside each dialog. */
export function OrderActionsProvider({ order, children }: { order: OrderDetailsData; children: ReactNode }) {
  const t = useScopedI18n('OrderActions')
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null)
  const [existingCustomerId, setExistingCustomerId] = useState<OrderActionContextProps['existingCustomerId']>()
  const closeDialog = () => setActiveDialog(null)
  const placeholder = (label: string) => toast.info(t('placeholder', { action: label, number: order.number }))

  const actions: OrderActions = {
    draftInvoice: { label: t('draftInvoice'), icon: FilePlus2, onClick: () => placeholder(t('draftInvoice')) },
    createCustomer: { label: t('createCustomer'), icon: UserPlus, onClick: () => setActiveDialog('createCustomer'), disabled: existingCustomerId !== undefined },
    parkInvoice: { label: t('parkInvoice'), icon: FileText, onClick: () => placeholder(t('parkInvoice')) },
    refreshStatus: { label: t('refreshStatus'), icon: RefreshCw, onClick: () => placeholder(t('refreshStatus')) },
  }

  return (
    <OrderActionsContext.Provider value={{ actions, existingCustomerId: existingCustomerId }}>
      {children}
      {activeDialog === 'createCustomer' && (
        <CreateCustomerDialog
          order={order}
          onClose={closeDialog}
          onCreated={(id) => {
            setExistingCustomerId(id)
            closeDialog()
          }}
        />
      )}
    </OrderActionsContext.Provider>
  )
}
