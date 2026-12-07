import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { DataTable } from '@/components/core/DataTable'
import ConfirmationModal from '@/components/core/Modal/ConfirmationModal'
import Typography from '@/components/core/Typography'
import SectionHeader from '@/components/project_components/SectionHeader'
import strings from '@/locales/en.json'
import {
  useCards,
  useDeleteCard,
  useSetDefaultCard
} from '@/module/billing/cards/hooks'
import type { CardDocument } from '@/module/billing/cards/types'
import { AddCardModal } from '@/module/billing/components/AddCardModal'
import { createBillingHistoryColumns } from '@/module/billing/components/billingHistoryColumns'
import { CardDetailsModal } from '@/module/billing/components/CardDetailsModal'
import { CurrentPlanCard } from '@/module/billing/components/CurrentPlanCard'
import { PaymentMethodsSection } from '@/module/billing/components/PaymentMethodsSection'
import { PlansSection } from '@/module/billing/components/PlansSection'
import { StripeElementsWrapper } from '@/module/billing/components/StripeElementsWrapper'
import { UsageStatsCard } from '@/module/billing/components/UsageStatsCard'
import { useInvoices } from '@/module/billing/invoices/hooks'
import {
  formatInvoiceDate,
  formatPeriodDate,
  getInvoiceDescription,
  getInvoicePeriod,
  getInvoiceStatusDisplay
} from '@/module/billing/invoices/utils'
import { BillingInterval } from '@/module/billing/subscriptions/constants'
import {
  useCancelSubscription,
  useResumeSubscription,
  useSubscription,
  useUpdateAutoRecharge,
  useVerifySubscriptionSession
} from '@/module/billing/subscriptions/hooks'
import type { BillingHistoryItem } from '@/module/billing/types'
import { MODAL_STATE } from '@/module/common/constants/common'
import { useQueryClient } from '@tanstack/react-query'

const { billing } = strings

/**
 * Transform Invoice to BillingHistoryItem
 */
const transformInvoiceToBillingHistoryItem = (
  invoice: import('@/module/billing/invoices/types').Invoice
): BillingHistoryItem => {
  const amountCents =
    invoice.amount_paid ?? invoice.total ?? invoice.amount_due ?? 0
  const period = getInvoicePeriod(invoice)
  return {
    id: invoice.id,
    date: formatInvoiceDate(invoice.created),
    amount: amountCents / 100,
    currency: (invoice.currency ?? 'usd').toUpperCase(),
    status: getInvoiceStatusDisplay(invoice.status),
    statusRaw: invoice.status,
    invoice: invoice.id,
    description: getInvoiceDescription(invoice),
    startDate: period ? formatPeriodDate(period.start) : '—',
    endDate: period ? formatPeriodDate(period.end) : '—',
    invoiceUrl: invoice.hosted_invoice_url ?? null,
    pdfUrl: invoice.invoice_pdf ?? null,
    number: invoice.number ?? null
  }
}

const BillingPage = () => {
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const [cancelOpen, setCancelOpen] = useState(false)
  const [resumeOpen, setResumeOpen] = useState(false)
  const [billingHistoryPage, setBillingHistoryPage] = useState(1)
  const [addCardOpen, setAddCardOpen] = useState(false)
  const [cardDetailsOpen, setCardDetailsOpen] = useState(false)
  const [cardDetailsCard, setCardDetailsCard] = useState<CardDocument | null>(
    null
  )
  const [deleteConfirmCardId, setDeleteConfirmCardId] = useState<string | null>(
    null
  )

  // API Hooks
  const { data: subscription, isLoading: isLoadingSubscription } =
    useSubscription()
  const { data: cards, isLoading: isLoadingCards } = useCards()
  const deleteCardMutation = useDeleteCard()
  const setDefaultCardMutation = useSetDefaultCard()
  const { data: invoicesData, isLoading: isLoadingInvoices } = useInvoices({
    page: billingHistoryPage
  })

  // Mutations
  const {
    mutateAsync: cancelSubscriptionMutation,
    isPending: isCancellingSubscription
  } = useCancelSubscription()
  const {
    mutateAsync: resumeSubscriptionMutation,
    isPending: isResumingSubscription
  } = useResumeSubscription()
  const {
    mutate: updateAutoRechargeMutation,
    isPending: isAutoRechargePending
  } = useUpdateAutoRecharge()

  // Handle subscription session verification from URL
  const sessionId = searchParams.get('session_id')
  const verifySessionQuery = useVerifySubscriptionSession(sessionId)

  useEffect(() => {
    if (sessionId) {
      if (verifySessionQuery.isSuccess) {
        searchParams.delete('session_id')
        setSearchParams(searchParams, { replace: true })
        queryClient.invalidateQueries({
          queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION]
        })
        queryClient.invalidateQueries({
          queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION_USAGE]
        })
      } else if (verifySessionQuery.isError) {
        searchParams.delete('session_id')
        setSearchParams(searchParams, { replace: true })
      }
    }
  }, [
    sessionId,
    verifySessionQuery.isSuccess,
    verifySessionQuery.isError,
    verifySessionQuery.error,
    searchParams,
    setSearchParams,
    queryClient
  ])

  // Get current plan name for PlansSection (to highlight current plan)
  const currentPlanName = useMemo(() => {
    if (!subscription) return null
    // The plan data is directly in subscription.subscriptionId
    return subscription.subscriptionId?.name || null
  }, [subscription])

  // Transform invoices to billing history
  const billingHistory = useMemo(() => {
    if (!invoicesData?.invoices) return []
    return invoicesData.invoices.map(transformInvoiceToBillingHistoryItem)
  }, [invoicesData])

  const handleCancelSubscription = () => {
    setCancelOpen(true)
  }

  const handleAddCard = () => setAddCardOpen(true)

  const handleSetDefaultCard = (cardId: string) => {
    setDefaultCardMutation.mutate(cardId)
  }

  const handleDeleteCard = (cardId: string) => setDeleteConfirmCardId(cardId)

  const handleConfirmDeleteCard = () => {
    if (!deleteConfirmCardId) return
    deleteCardMutation.mutate(deleteConfirmCardId, {
      onSuccess: () => setDeleteConfirmCardId(null)
    })
  }

  const handleViewCard = (card: CardDocument) => {
    setCardDetailsCard(card)
    setCardDetailsOpen(true)
  }

  const handleConfirmCancel = () => {
    cancelSubscriptionMutation(
      {
        cancelAtPeriodEnd: true
      },
      {
        onSuccess: () => {
          setCancelOpen(false)
        }
      }
    )
  }

  const handleResumeSubscription = () => {
    setResumeOpen(true)
  }

  const handleAutoRechargeChange = (enabled: boolean) => {
    updateAutoRechargeMutation(enabled)
  }

  const handleConfirmResume = () => {
    resumeSubscriptionMutation().then(() => setResumeOpen(false))
  }

  const handlePlanChange = () => {
    // Invalidate queries to refresh subscription data after plan change
    queryClient.invalidateQueries({
      queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION]
    })
    queryClient.invalidateQueries({
      queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION_PLANS]
    })
    queryClient.invalidateQueries({
      queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION_USAGE]
    })
  }

  const billingHistoryColumns = useMemo(() => createBillingHistoryColumns(), [])

  return (
    <section className="relative z-10 mx-auto w-full max-w-7xl space-y-6">
      <StripeElementsWrapper>
        <SectionHeader
          title={billing.header.title}
          subtitle={billing.header.subtitle}
        />

        <CurrentPlanCard
          subscription={subscription ?? null}
          isLoading={isLoadingSubscription}
          onCancelPlan={handleCancelSubscription}
          onResumePlan={handleResumeSubscription}
          onAutoRechargeChange={handleAutoRechargeChange}
          isAutoRechargePending={isAutoRechargePending}
        />

        <UsageStatsCard />

        <PlansSection
          currentPlanName={currentPlanName}
          billingInterval={
            subscription?.billingInterval ?? BillingInterval.MONTH
          }
          onPlanChange={handlePlanChange}
        />

        <PaymentMethodsSection
          cards={cards ?? []}
          isLoading={isLoadingCards}
          onAddCard={handleAddCard}
          onSetDefault={handleSetDefaultCard}
          onDelete={handleDeleteCard}
          onView={handleViewCard}
          cardBeingSetDefault={
            setDefaultCardMutation.isPending
              ? ((setDefaultCardMutation.variables as string | undefined) ??
                null)
              : null
          }
          cardBeingDeleted={
            deleteCardMutation.isPending
              ? ((deleteCardMutation.variables as string | undefined) ?? null)
              : null
          }
        />

        <AddCardModal open={addCardOpen} onClose={setAddCardOpen} />

        <CardDetailsModal
          open={cardDetailsOpen}
          onClose={(nextOpen) => {
            if (!nextOpen) setCardDetailsCard(null)
            setCardDetailsOpen(nextOpen)
          }}
          card={cardDetailsCard}
        />

        <ConfirmationModal
          isOpen={deleteConfirmCardId !== null}
          onClose={() => setDeleteConfirmCardId(null)}
          state={MODAL_STATE.WARNING}
          label={billing.modals.deleteCard.title}
          description={billing.modals.deleteCard.description}
          primaryBtnLabel={billing.modals.deleteCard.confirm}
          secondaryBtnLabel={billing.modals.deleteCard.cancel}
          primaryBtnAction={handleConfirmDeleteCard}
          secondaryBtnAction={() => setDeleteConfirmCardId(null)}
          loading={deleteCardMutation.isPending}
        />

        <div className="card-hover rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
          <Typography variant="subtitle" className="mb-4 text-white">
            {billing.history.title}
          </Typography>
          <DataTable
            columns={billingHistoryColumns}
            data={billingHistory}
            loading={isLoadingInvoices}
            page={billingHistoryPage}
            setPage={setBillingHistoryPage}
            headerContainerClassName="border-b border-zinc-800"
            headerClassName="text-base font-bold text-gray-300"
          />
        </div>

        <ConfirmationModal
          isOpen={cancelOpen}
          onClose={() => setCancelOpen(false)}
          state={MODAL_STATE.WARNING}
          label={billing.modals.cancelSubscription.title}
          description={billing.modals.cancelSubscription.description}
          primaryBtnLabel={billing.modals.cancelSubscription.confirm}
          secondaryBtnLabel={billing.modals.cancelSubscription.cancel}
          primaryBtnAction={handleConfirmCancel}
          secondaryBtnAction={() => setCancelOpen(false)}
          loading={isCancellingSubscription}
        />

        <ConfirmationModal
          isOpen={resumeOpen}
          onClose={() => setResumeOpen(false)}
          state={MODAL_STATE.SUCCESS}
          label={billing.modals.resumeSubscription.title}
          description={billing.modals.resumeSubscription.description}
          primaryBtnLabel={billing.modals.resumeSubscription.confirm}
          secondaryBtnLabel={billing.modals.resumeSubscription.cancel}
          primaryBtnAction={handleConfirmResume}
          secondaryBtnAction={() => setResumeOpen(false)}
          loading={isResumingSubscription}
        />
      </StripeElementsWrapper>
    </section>
  )
}

export default BillingPage
