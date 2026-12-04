<script lang="ts">
  import { createRawSnippet, mount, unmount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import Alert, { type AlertTone } from './Alert.svelte'

  export type ProseElement = 'div' | 'article' | 'section'

  export type ProseProps = Omit<
    HTMLAttributes<HTMLElement>,
    'children' | 'class'
  > & {
    children: Snippet
    as?: ProseElement
    enhanceMarkdownAlerts?: boolean
    class?: string
  }

  const DEFAULT_ALERT_TITLES = new Set([
    'note',
    'tip',
    'important',
    'warning',
    'caution',
  ])

  const MARKDOWN_ALERT_PRESETS: ReadonlyArray<{
    className: string
    tone: AlertTone
    icon: string
  }> = [
    {
      className: 'markdown-alert-caution',
      tone: 'error',
      icon: 'error',
    },
    {
      className: 'markdown-alert-warning',
      tone: 'tertiary',
      icon: 'warning',
    },
    {
      className: 'markdown-alert-important',
      tone: 'secondary',
      icon: 'comment-dots',
    },
    {
      className: 'markdown-alert-tip',
      tone: 'secondary',
      icon: 'bulb',
    },
    {
      className: 'markdown-alert-note',
      tone: 'primary',
      icon: 'information-o',
    },
  ]

  let {
    children,
    as = 'div',
    enhanceMarkdownAlerts = true,
    class: className = '',
    ...attributes
  }: ProseProps = $props()

  let rootElement = $state<HTMLElement>()

  function resolveMarkdownAlertPreset(element: HTMLElement) {
    return (
      MARKDOWN_ALERT_PRESETS.find((preset) =>
        element.classList.contains(preset.className),
      ) ?? MARKDOWN_ALERT_PRESETS[MARKDOWN_ALERT_PRESETS.length - 1]
    )
  }

  $effect(() => {
    const container = rootElement
    if (!container || !enhanceMarkdownAlerts) return

    const mounted: Array<{
      instance: Record<string, unknown>
      host: HTMLElement
      original: HTMLElement
      titleNode: Element | null
      bodyNodes: Node[]
    }> = []

    function upgradeAlerts() {
      if (!container) return

      const targets = Array.from(
        container.querySelectorAll<HTMLElement>(
          '.markdown-alert:not([data-lds-alert-enhanced])',
        ),
      )

      for (const el of targets) {
        if (el.closest('.lds-alert')) continue

        const preset = resolveMarkdownAlertPreset(el)
        const titleNode = el.querySelector(':scope > .markdown-alert-title')
        const rawTitle = titleNode?.textContent?.trim() ?? ''
        const titleText =
          rawTitle && !DEFAULT_ALERT_TITLES.has(rawTitle.toLowerCase())
            ? rawTitle
            : undefined

        const bodyNodes = Array.from(el.childNodes).filter(
          (node) =>
            node !== titleNode &&
            !(node.nodeType === Node.TEXT_NODE && !node.textContent?.trim()),
        )

        const host = document.createElement('div')
        host.className = 'lds-prose__alert-host'
        host.dataset.ldsAlertEnhanced = 'true'

        const bodySnippet =
          bodyNodes.length > 0
            ? createRawSnippet(() => ({
                render: () => '<span></span>',
                setup(placeholder) {
                  placeholder.replaceWith(...bodyNodes)
                },
              }))
            : undefined

        el.dataset.ldsAlertEnhanced = 'true'
        el.replaceWith(host)

        const instance = mount(Alert, {
          target: host,
          props: {
            variant: 'quote',
            tone: preset.tone,
            icon: preset.icon,
            title: titleText,
            children: bodySnippet,
          },
        })

        mounted.push({
          instance,
          host,
          original: el,
          titleNode,
          bodyNodes,
        })
      }
    }

    upgradeAlerts()

    const observer = new MutationObserver(() => {
      upgradeAlerts()
    })
    observer.observe(container, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
      for (const entry of mounted) {
        void unmount(entry.instance)
        delete entry.original.dataset.ldsAlertEnhanced
        if (entry.titleNode) entry.original.append(entry.titleNode)
        entry.original.append(...entry.bodyNodes)
        if (entry.host.isConnected) {
          entry.host.replaceWith(entry.original)
        }
      }
    }
  })
</script>

<svelte:element
  this={as}
  bind:this={rootElement}
  {...attributes}
  class={`lds-prose ${className}`}
>
  {@render children()}
</svelte:element>
