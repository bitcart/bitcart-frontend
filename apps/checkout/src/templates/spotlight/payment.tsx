import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"
import { CopyIcon, SearchIcon, WalletIcon } from "lucide-react"
import { useState, type ReactNode } from "react"

import {
  AmountBreakdown,
  ExtensionSlot,
  LightningNodeInfo,
  ManualPaymentDivider,
  MethodHint,
  PartialPaymentProgress,
  PayingWith,
  PaymentAddress,
  PaymentAmountHeading,
  PaymentDeadline,
  PaymentQr,
  RecommendedFee,
  SenderAddress,
  WalletButton,
  useCheckout,
  useCheckoutCopyStatus,
  useWalletAction,
} from "#/checkout"

import { Palette } from "./palette"

type Command = {
  id: string
  label: string
  description: string
  icon: ReactNode
  run: () => void
}

export const SpotlightPayment = () => {
  const { t } = useLingui()
  const { invoice, payment, changeMethod, environment } = useCheckout("payment")
  const copy = useCheckoutCopyStatus()
  const [query, setQuery] = useState("")
  const unit = payment.symbol.toUpperCase()
  const openWallet = useWalletAction()

  //* Copy commands confirm on the copied value itself, which shares `copy` with them.
  const payCommands: Command[] = [
    {
      id: "copy-address",
      label: payment.lightning ? t`Copy Lightning Invoice` : t`Copy Address`,
      description: payment.address,
      icon: <CopyIcon className="size-4" />,
      run: () => copy.copy("address", payment.address),
    },

    ...(!payment.lightning && !invoice.isAnyAmount
      ? [
          {
            id: "copy-amount",
            label: t`Copy Amount`,
            description: `${payment.amount} ${unit}`,
            icon: <CopyIcon className="size-4" />,
            run: () => copy.copy("amount", payment.amount),
          },
        ]
      : []),

    ...(openWallet
      ? [
          {
            id: "open-wallet",
            label: t`Pay with wallet`,
            description: t`Launch wallet application`,
            icon: <WalletIcon className="size-4" />,
            run: openWallet,
          },
        ]
      : []),
  ]

  const commands: Command[] = [
    ...(environment.terminal ? [] : payCommands),

    ...(changeMethod
      ? [
          {
            id: "switch",
            label: t`Switch Currency`,
            description: t`Choose a different payment method`,
            icon: <SearchIcon className="size-4" />,
            run: changeMethod,
          },
        ]
      : []),
  ]

  const normalizedQuery = query.trim().toLowerCase()

  const matchingCommands = normalizedQuery
    ? commands.filter(({ label }) =>
        normalizedQuery.split(/\s+/u).every((word) => label.toLowerCase().includes(word)),
      )
    : []

  return (
    <Palette
      query={query}
      onQueryChange={setQuery}
      onEscape={changeMethod}
      searchLabel={t`Type a command...`}
      listLabel={t`Actions`}
      options={matchingCommands.map((command) => ({
        value: command.id,
        label: command.label,

        //* The palette keeps its query after a pick, which would leave the command list open.
        onSelect: () => {
          setQuery("")
          command.run()
        },

        content: (
          <>
            <span className="text-muted-foreground">{command.icon}</span>

            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium">{command.label}</div>
              <div className="text-[11px] text-muted-foreground truncate">
                {command.description}
              </div>
            </div>
          </>
        ),
      }))}
    >
      <PayingWith copy={copy} className="border-b border-border" />
      <PartialPaymentProgress showAmountDue={false} className="mx-5 mt-4" />
      <AmountBreakdown className="mx-5 mt-4" />

      <div className="px-5 pt-4">
        <PaymentAmountHeading copy={copy} showsPrice namesStore />
        <PaymentDeadline className="text-xs mt-1" />
        <SenderAddress className="mt-4" />
      </div>

      <div
        className={cn(
          "p-5 flex flex-col gap-5 items-center",

          //! A terminal's QR fills the card, so it stacks above the details at every width.
          { "sm:flex-row sm:items-stretch": !environment.terminal },
        )}
      >
        {!environment.terminal && (
          <div className="w-full sm:hidden">
            <WalletButton className="rounded-lg w-full" />
            <ManualPaymentDivider className="mt-4" />
          </div>
        )}

        <PaymentQr
          className={cn("p-3 rounded-xl shrink-0", {
            "max-sm:hidden sm:self-start": !environment.terminal,
          })}
        />

        {/* On desktop the column is as tall as the QR: its three blocks spread evenly, and Pay with wallet ends at the QR's bottom. */}
        <div className="flex-1 min-w-0 w-full sm:flex sm:flex-col sm:justify-between">
          <div>
            {!environment.terminal && (
              <span
                className={cn(`
                  text-[11px] text-muted-foreground tracking-wider font-medium mb-1 block uppercase
                  max-sm:hidden
                `)}
              >
                {payment.lightning ? t`Lightning invoice` : t`Address`}
              </span>
            )}

            <PaymentAddress copy={copy} isStartAlignedFromSm={!environment.terminal} />

            <RecommendedFee
              className={cn("text-xs text-muted-foreground mt-1 text-center", {
                "sm:text-left": !environment.terminal,
              })}
            />

            <LightningNodeInfo
              copy={copy}
              isStartAlignedFromSm={!environment.terminal}
              className="mt-2"
            />
          </div>

          <div className="mt-3">
            <MethodHint />
          </div>

          <div className="pt-3 max-sm:hidden">
            <WalletButton className="rounded-lg w-full" />
          </div>
        </div>
      </div>

      <ExtensionSlot name="checkout:payment-extra" className="px-5 pb-4" />

      {changeMethod && !environment.terminal && (
        <p className="text-[10px] text-muted-foreground px-5 pb-3">
          {t`Press Esc or type "switch" to pay with another currency`}
        </p>
      )}
    </Palette>
  )
}
