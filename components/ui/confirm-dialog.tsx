"use client"

import * as React from "react"
import { AlertDialog } from "@base-ui/react/alert-dialog"

import { Button } from "@/components/ui/button"

interface Question {
  /** The question, such as "Delete this product?" */
  title: string
  /** What happens after a yes. */
  text: string
  /** Names what the button does, such as "Delete the product". */
  action: string
  /** The way out. It has the focus first, and Escape does the same. */
  keep?: string
  /** For something that can be done again. The button is then not red. */
  harmless?: boolean
}

/**
 * Our own question, in place of the browser's `confirm()`:
 *
 *   const [confirm, question] = useConfirm()
 *   if (!(await confirm({ title: "Delete this product?", … }))) return
 *   …
 *   return <>{question} …</>
 *
 * When it is asked over a window, `question` goes inside that `<Dialog>`. Beside it, Escape reaches both.
 */
export function useConfirm() {
  const [open, setOpen] = React.useState(false)
  const [asked, setAsked] = React.useState<Question | null>(null)
  const answer = React.useRef<(yes: boolean) => void>(undefined)
  const keepButton = React.useRef<HTMLButtonElement>(null)

  const confirm = (question: Question) =>
    new Promise<boolean>((resolve) => {
      answer.current = resolve
      setAsked(question)
      setOpen(true)
    })
  const reply = (yes: boolean) => {
    setOpen(false)
    answer.current?.(yes)
  }

  const question = (
    <AlertDialog.Root open={open} onOpenChange={(next) => { if (!next) reply(false) }}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-walnut/45 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <AlertDialog.Popup
          initialFocus={keepButton}
          className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-border bg-card p-5 text-walnut shadow-lg transition-opacity duration-150 outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 sm:p-6"
        >
          <AlertDialog.Title className="font-heading text-2xl leading-tight">{asked?.title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-base leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{asked?.text}</AlertDialog.Description>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button ref={keepButton} variant="quiet" size="xl" onClick={() => reply(false)}>{asked?.keep ?? "Keep it"}</Button>
            <Button variant="cta" size="xl" onClick={() => reply(true)} className={asked?.harmless ? undefined : "bg-destructive hover:bg-destructive hover:brightness-90"}>{asked?.action}</Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
  return [confirm, question] as const
}
