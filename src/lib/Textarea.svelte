<script lang="ts">
  import { onDestroy } from 'svelte'
  import type { HTMLTextareaAttributes } from 'svelte/elements'
  import FieldShell from './FieldShell.svelte'

  type TextareaKeyboardEvent = KeyboardEvent & {
    currentTarget: EventTarget & HTMLTextAreaElement
  }

  export type TextareaResize = 'none' | 'vertical' | 'horizontal' | 'both'

  export type TextareaProps = Omit<
    HTMLTextareaAttributes,
    'children' | 'class' | 'disabled' | 'readonly' | 'required' | 'value'
  > & {
    label: string
    value?: string
    helperText?: string
    error?: string
    class?: string
    disabled?: boolean
    readonly?: boolean
    required?: boolean
    rows?: number
    resize?: TextareaResize
    showCount?: boolean
    commitOnModEnter?: boolean
    oncommit?: (value: string) => void
  }

  let {
    label,
    value = $bindable(''),
    helperText,
    error,
    class: className = '',
    disabled = false,
    readonly = false,
    required = false,
    rows = 3,
    resize = 'vertical',
    showCount = false,
    commitOnModEnter = false,
    oncommit,
    id: textareaId,
    maxlength,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    onkeydown: userOnkeydown,
    ...attributes
  }: TextareaProps = $props()

  const fieldId = $props.id()
  let resolvedTextareaId = $derived(textareaId ?? `${fieldId}-control`)
  let textareaElement = $state<HTMLTextAreaElement>()
  let committing = $state(false)
  let commitTimer: ReturnType<typeof setTimeout> | undefined

  let charCount = $derived(String(value ?? '').length)
  let countText = $derived(
    maxlength !== undefined && maxlength !== null
      ? `${charCount} / ${maxlength}`
      : String(charCount),
  )
  let resolvedHelperText = $derived(
    showCount
      ? helperText
        ? `${helperText} · ${countText}`
        : countText
      : helperText,
  )

  let rootClass = $derived(
    [
      'lds-textarea',
      `lds-textarea--resize-${resize}`,
      error && 'lds-textarea--error',
      disabled && 'lds-textarea--disabled',
      readonly && 'lds-textarea--readonly',
      committing && 'lds-textarea--committing',
      className,
    ]
      .filter(Boolean)
      .join(' '),
  )

  function handleKeydown(event: TextareaKeyboardEvent) {
    userOnkeydown?.(event)

    if (
      event.defaultPrevented ||
      !commitOnModEnter ||
      event.key !== 'Enter' ||
      !(event.ctrlKey || event.metaKey) ||
      event.isComposing ||
      disabled ||
      readonly ||
      committing
    ) {
      return
    }

    event.preventDefault()
    committing = true
    oncommit?.(value)

    commitTimer = setTimeout(() => {
      committing = false
      commitTimer = undefined
    }, 100)
  }

  onDestroy(() => {
    if (commitTimer !== undefined) {
      clearTimeout(commitTimer)
    }
  })
</script>

<FieldShell
  {label}
  controlId={resolvedTextareaId}
  controlDescribedBy={ariaDescribedBy}
  controlInvalid={ariaInvalid}
  helperText={resolvedHelperText}
  {error}
  class={rootClass}
  {disabled}
  {readonly}
  {required}
  partPrefix="lds-textarea"
>
  {#snippet children(field)}
    <textarea
      {...attributes}
      id={field.id}
      class="lds-textarea__input"
      {rows}
      {maxlength}
      {disabled}
      {readonly}
      {required}
      bind:this={textareaElement}
      bind:value
      onkeydown={handleKeydown}
      aria-invalid={field.invalid}
      aria-describedby={field.describedBy}
    ></textarea>
  {/snippet}
</FieldShell>
