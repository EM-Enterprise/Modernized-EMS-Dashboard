'use client'
import { createContext, type ReactNode, useContext, useState, useTransition } from 'react'
import { FilePlus2, FileText, type LucideIcon, RefreshCw, UserPlus } from 'lucide-react'
import { toast } from 'react-toastify'
import { useScopedI18n } from '@/src/i18n/client-localization'
import { OrderStatus } from '@/src/lib/orders/(status)/getOrderStatus'
import { refreshOrderStatus } from '@/src/lib/orders/(status)/refreshOrderStatusAction'
import CreateCustomerDialog from './CreateCustomerDialog'
import type { OrderDetailsData } from './order-details'
import ParkInvoiceDialog from './ParkInvoiceDialog'

export type OrderAction = {
  label: string
  icon: LucideIcon
  onClick: () => void
  disabled?: boolean
}

export type OrderActions = Record<'draftInvoice' | 'createCustomer' | 'parkInvoice' | 'refreshStatus', OrderAction>

// Extend this union when implementing another action dialog. A single value keeps dialogs mutually exclusive.
type ActiveDialog = 'createCustomer' | 'parkInvoice' | null

type OrderActionContextProps = { actions: OrderActions; orderStatus: OrderStatus; isRefreshing: boolean }
const OrderActionsContext = createContext<OrderActionContextProps | null>(null)

export function useOrderActions() {
  const context = useContext(OrderActionsContext)
  if (!context) throw new Error('useOrderActions must be used within OrderActionsProvider')
  return context
}

/** Owns action state and dialog lifecycles for one order. Form state stays inside each dialog. */
export function OrderActionsProvider({ order, orderStatus: initialOrderStatus, children }: { order: OrderDetailsData; orderStatus: OrderStatus; children: ReactNode }) {
  const t = useScopedI18n('OrderActions')
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null)
  const [orderStatus, setOrderStatus] = useState(initialOrderStatus)
  const [isRefreshing, startRefresh] = useTransition()
  const closeDialog = () => setActiveDialog(null)
  const placeholder = (label: string) => toast.info(t('placeholder', { action: label, number: order.number }))
  const refresh = () =>
    startRefresh(async () => {
      try {
        const updatedOrderStatus = await refreshOrderStatus(order.id)
        setOrderStatus(updatedOrderStatus)
      } catch {
        setOrderStatus({ billing: { state: 'unavailable' }, shipping: { state: 'unavailable' }, invoice: { state: 'unavailable' } })
        toast.error(t('registerRefreshFailed'))
      }
    })

  const actions: OrderActions = {
    draftInvoice: { label: t('draftInvoice'), icon: FilePlus2, onClick: () => placeholder(t('draftInvoice')) },
    createCustomer: {
      label: t('createCustomer'),
      icon: UserPlus,
      onClick: () => setActiveDialog('createCustomer'),
      disabled: isRefreshing || orderStatus.billing.state === 'found' || orderStatus.shipping.state === 'found',
    },
    parkInvoice: { label: t('parkInvoice'), icon: FileText, onClick: () => setActiveDialog('parkInvoice'), disabled: isRefreshing || orderStatus.invoice.state === 'found' },
    refreshStatus: { label: t(isRefreshing ? 'refreshing' : 'refreshStatus'), icon: RefreshCw, onClick: refresh, disabled: isRefreshing },
  }

  return (
    <OrderActionsContext.Provider value={{ actions, orderStatus, isRefreshing }}>
      {children}
      {activeDialog === 'parkInvoice' && (
        <ParkInvoiceDialog
          orderId={order.id}
          onClose={closeDialog}
          onCreated={() => {
            refresh()
            closeDialog()
          }}
        />
      )}
      {activeDialog === 'createCustomer' && (
        <CreateCustomerDialog
          order={order}
          orderStatus={orderStatus}
          onClose={closeDialog}
          onCreated={() => {
            refresh()
            closeDialog()
          }}
        />
      )}
    </OrderActionsContext.Provider>
  )
}
