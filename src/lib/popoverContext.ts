import { getContext, setContext } from 'svelte'

export type PopoverOpenChangeReason =
  | 'escape'
  | 'outside-pointer'
  | 'trigger'
  | 'close-action'
  | 'programmatic'

export type PopoverOpenChangeDetails = {
  reason: PopoverOpenChangeReason
  originalEvent?: Event
}

export type PopoverContext = {
  close: (originalEvent?: Event) => void
}

const POPOVER_CONTEXT = Symbol.for('litho.popover')

export function setPopoverContext(context: PopoverContext) {
  setContext(POPOVER_CONTEXT, context)
}

export function getPopoverContext() {
  return getContext<PopoverContext | undefined>(POPOVER_CONTEXT)
}
