<script lang="ts">
  import { onDestroy, type Snippet } from 'svelte'
  import type { HTMLInputAttributes } from 'svelte/elements'
  import FieldShell from './FieldShell.svelte'
  import Icon from './Icon.svelte'

  type InputKeyboardEvent = KeyboardEvent & {
    currentTarget: EventTarget & HTMLInputElement
  }

  export type TextFieldProps = Omit<
    HTMLInputAttributes,
    'children' | 'class' | 'disabled' | 'readonly' | 'required' | 'type' | 'value'
  > & {
    label: string
    value?: any
    helperText?: string
    error?: string
    class?: string
    disabled?: boolean
    readonly?: boolean
    required?: boolean
    type?: HTMLInputAttributes['type']
    leading?: Snippet
    trailing?: Snippet
    clearable?: boolean
    clearLabel?: string
    steppers?: boolean
    stepUpLabel?: string
    stepDownLabel?: string
    commitOnEnter?: boolean
    oncommit?: (value: any) => void
    onclear?: () => void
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
    type = 'text',
    leading,
    trailing,
    clearable = false,
    clearLabel = 'Clear',
    steppers = true,
    stepUpLabel = 'Increase',
    stepDownLabel = 'Decrease',
    commitOnEnter = false,
    oncommit,
    onclear,
    id: inputId,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    onkeydown: userOnkeydown,
    ...attributes
  }: TextFieldProps = $props()

  const fieldId = $props.id()
  let resolvedInputId = $derived(inputId ?? `${fieldId}-control`)
  let inputElement = $state<HTMLInputElement>()
  let committing = $state(false)
  let commitTimer: ReturnType<typeof setTimeout> | undefined

  let hasValue = $derived(
    value !== undefined && value !== null && String(value).length > 0,
  )
  let showClear = $derived(clearable && !disabled && !readonly && hasValue)
  let showSteppers = $derived(
    type === 'number' && steppers && !disabled && !readonly,
  )

  let rootClass = $derived(
    [
      'lds-text-field',
      error && 'lds-text-field--error',
      disabled && 'lds-text-field--disabled',
      readonly && 'lds-text-field--readonly',
      committing && 'lds-text-field--committing',
      leading && 'lds-text-field--has-leading',
      (trailing || clearable || showSteppers) && 'lds-text-field--has-trailing',
      className,
    ]
      .filter(Boolean)
      .join(' '),
  )

  function handleKeydown(event: InputKeyboardEvent) {
    userOnkeydown?.(event)

    if (
      event.defaultPrevented ||
      !commitOnEnter ||
      event.key !== 'Enter' ||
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
      inputElement?.blur()
      committing = false
      commitTimer = undefined
    }, 100)
  }

  function handleClear(event: MouseEvent) {
    event.preventDefault()
    if (disabled || readonly) return

    value = ''
    onclear?.()
    inputElement?.focus()
  }

  function handleStep(direction: 'up' | 'down') {
    if (!inputElement || disabled || readonly) return

    try {
      if (direction === 'up') {
        inputElement.stepUp()
      } else {
        inputElement.stepDown()
      }
    } catch {
      const stepAttr = Number(inputElement.step)
      const delta = Number.isFinite(stepAttr) && stepAttr > 0 ? stepAttr : 1
      const current = Number(inputElement.value)
      const next =
        (Number.isFinite(current) ? current : 0) +
        (direction === 'up' ? delta : -delta)
      inputElement.value = String(next)
    }

    value =
      typeof value === 'number'
        ? inputElement.value === ''
          ? undefined
          : inputElement.valueAsNumber
        : inputElement.value
    inputElement.dispatchEvent(new Event('input', { bubbles: true }))
    inputElement.focus()
  }

  onDestroy(() => {
    if (commitTimer !== undefined) {
      clearTimeout(commitTimer)
    }
  })
</script>

<FieldShell
  {label}
  controlId={resolvedInputId}
  controlDescribedBy={ariaDescribedBy}
  controlInvalid={ariaInvalid}
  {helperText}
  {error}
  class={rootClass}
  {disabled}
  {readonly}
  {required}
  partPrefix="lds-text-field"
>
  {#snippet children(field)}
    {#if leading}
      <span class="lds-text-field__affix lds-text-field__leading">
        {@render leading()}
      </span>
    {/if}

    <input
      {...attributes}
      id={field.id}
      class="lds-text-field__input"
      {type}
      {disabled}
      {readonly}
      {required}
      bind:this={inputElement}
      bind:value
      onkeydown={handleKeydown}
      aria-invalid={field.invalid}
      aria-describedby={field.describedBy}
    />

    {#if showClear}
      <button
        type="button"
        class="lds-text-field__clear"
        aria-label={clearLabel}
        onclick={handleClear}
      >
        <Icon name="close" size="var(--lds-field-icon-size)" />
      </button>
    {/if}

    {#if showSteppers}
      <span class="lds-text-field__stepper">
        <button
          type="button"
          class="lds-text-field__step-button"
          tabindex="-1"
          aria-label={stepDownLabel}
          onmousedown={(event) => event.preventDefault()}
          onclick={() => handleStep('down')}
        >
          <Icon name="dash" size="var(--lds-field-icon-size)" />
        </button>
        <button
          type="button"
          class="lds-text-field__step-button"
          tabindex="-1"
          aria-label={stepUpLabel}
          onmousedown={(event) => event.preventDefault()}
          onclick={() => handleStep('up')}
        >
          <Icon name="plus" size="var(--lds-field-icon-size)" />
        </button>
      </span>
    {/if}

    {#if trailing}
      <span class="lds-text-field__affix lds-text-field__trailing">
        {@render trailing()}
      </span>
    {/if}
  {/snippet}
</FieldShell>
