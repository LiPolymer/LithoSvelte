<script lang="ts">
  import { onDestroy, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import Icon from './Icon.svelte'

  export type CodeBlockProps = Omit<
    HTMLAttributes<HTMLDivElement>,
    'children' | 'class' | 'oncopy'
  > & {
    code: string
    children?: Snippet
    language?: string
    filename?: string
    showLineNumbers?: boolean
    copyable?: boolean
    copyLabel?: string
    copiedLabel?: string
    class?: string
    oncopy?: (code: string) => void
  }

  let {
    code,
    children,
    language,
    filename,
    showLineNumbers = false,
    copyable = true,
    copyLabel = 'Copy code',
    copiedLabel = 'Copied',
    class: className = '',
    oncopy,
    ...attributes
  }: CodeBlockProps = $props()

  let copied = $state(false)
  let copyTimer: ReturnType<typeof setTimeout> | undefined

  let hasHeader = $derived(Boolean(filename || language))
  let normalizedLines = $derived.by(() => {
    const trimmedTrailingNewline = code.replace(/\r?\n$/, '')
    return trimmedTrailingNewline.split(/\r?\n/)
  })

  async function copyText(text: string): Promise<boolean> {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      try {
        await navigator.clipboard.writeText(text)
        return true
      } catch {
        // Fall through to legacy textarea copy.
      }
    }

    if (typeof document === 'undefined') return false

    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    textarea.style.pointerEvents = 'none'
    document.body.appendChild(textarea)
    textarea.select()

    let ok = false
    try {
      ok = document.execCommand('copy')
    } finally {
      textarea.remove()
    }
    return ok
  }

  async function handleCopy() {
    const ok = await copyText(code)
    if (!ok) return

    copied = true
    oncopy?.(code)

    if (copyTimer !== undefined) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied = false
      copyTimer = undefined
    }, 1600)
  }

  onDestroy(() => {
    if (copyTimer !== undefined) clearTimeout(copyTimer)
  })
</script>

<div
  {...attributes}
  class={`lds-code-block ${hasHeader ? 'lds-code-block--has-header' : ''} ${showLineNumbers ? 'lds-code-block--numbered' : ''} ${className}`}
  data-language={language || undefined}
>
  {#if hasHeader}
    <div class="lds-code-block__header">
      <div class="lds-code-block__meta">
        {#if filename}
          <Icon
            name="doc-code"
            size="var(--lds-code-block-icon-size)"
            class="lds-code-block__file-icon"
          />
          <span class="lds-code-block__filename">{filename}</span>
        {:else if language}
          <span class="lds-code-block__lang">{language}</span>
        {/if}
      </div>

      <div class="lds-code-block__actions">
        {#if filename && language}
          <span class="lds-code-block__lang">{language}</span>
        {/if}

        {#if copyable}
          <button
            type="button"
            class="lds-code-block__copy"
            aria-label={copied ? copiedLabel : copyLabel}
            data-copied={copied}
            onclick={handleCopy}
          >
            <Icon
              name={copied ? 'check' : 'copy-to-clipboard'}
              size="var(--lds-code-block-icon-size)"
            />
            <span class="lds-code-block__copy-text">
              {copied ? copiedLabel : copyLabel}
            </span>
          </button>
        {/if}
      </div>
    </div>
  {:else if copyable}
    <button
      type="button"
      class="lds-code-block__copy lds-code-block__copy--floating"
      aria-label={copied ? copiedLabel : copyLabel}
      data-copied={copied}
      onclick={handleCopy}
    >
      <Icon
        name={copied ? 'check' : 'copy-to-clipboard'}
        size="var(--lds-code-block-icon-size)"
      />
      <span class="lds-code-block__copy-text">
        {copied ? copiedLabel : copyLabel}
      </span>
    </button>
  {/if}

  <div class="lds-code-block__body">
    {#if children}
      <pre class="lds-code-block__pre"><code>{@render children()}</code></pre>
    {:else if showLineNumbers}
      <pre class="lds-code-block__pre lds-code-block__pre--numbered"><code
        >{#each normalizedLines as line, index (index)}<span
            class="lds-code-block__line"
            ><span class="lds-code-block__line-no" aria-hidden="true"
              >{index + 1}</span
            ><span class="lds-code-block__line-text">{line || '\u200b'}</span
            ></span
          >{/each}</code
      ></pre>
    {:else}
      <pre class="lds-code-block__pre"><code>{code}</code></pre>
    {/if}
  </div>

  <span class="lds-visually-hidden" aria-live="polite">
    {copied ? copiedLabel : ''}
  </span>
</div>
