<script lang="ts">
  import { createRawSnippet, mount, unmount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import Alert, { type AlertTone } from './Alert.svelte'
  import Checkbox from './Checkbox.svelte'
  import Expander from './Expander.svelte'

  export type ProseElement = 'div' | 'article' | 'section'

  export type ProseProps = Omit<
    HTMLAttributes<HTMLElement>,
    'children' | 'class'
  > & {
    children: Snippet
    as?: ProseElement
    enhanceMarkdownAlerts?: boolean
    enhanceDetails?: boolean
    enhanceTaskLists?: boolean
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
    enhanceDetails = true,
    enhanceTaskLists = true,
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

  function makeNodesSnippet(nodes: Node[]) {
    if (nodes.length === 0) return undefined
    return createRawSnippet(() => ({
      render: () => '<span></span>',
      setup(placeholder) {
        placeholder.replaceWith(...nodes)
      },
    }))
  }

  $effect(() => {
    const container = rootElement
    if (
      !container ||
      (!enhanceMarkdownAlerts && !enhanceDetails && !enhanceTaskLists)
    ) {
      return
    }

    const mountedAlerts: Array<{
      instance: Record<string, unknown>
      host: HTMLElement
      original: HTMLElement
      titleNode: Element | null
      bodyNodes: Node[]
    }> = []

    const mountedExpanders: Array<{
      instance: Record<string, unknown>
      host: HTMLElement
      original: HTMLDetailsElement
      summaryNode: Element | null
      summaryNodes: Node[]
      bodyNodes: Node[]
    }> = []

    const mountedCheckboxes: Array<{
      instance: Record<string, unknown>
      host: HTMLElement
      original: HTMLInputElement
    }> = []

    function upgradeAlerts() {
      if (!container || !enhanceMarkdownAlerts) return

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

        el.dataset.ldsAlertEnhanced = 'true'
        el.replaceWith(host)

        const instance = mount(Alert, {
          target: host,
          props: {
            variant: 'quote',
            tone: preset.tone,
            icon: preset.icon,
            title: titleText,
            children: makeNodesSnippet(bodyNodes),
          },
        })

        mountedAlerts.push({
          instance,
          host,
          original: el,
          titleNode,
          bodyNodes,
        })
      }
    }

    function upgradeDetails() {
      if (!container || !enhanceDetails) return

      // Process deepest <details> first so nested disclosures upgrade cleanly.
      const targets = Array.from(
        container.querySelectorAll<HTMLDetailsElement>(
          'details:not([data-lds-expander-enhanced])',
        ),
      ).reverse()

      for (const el of targets) {
        if (el.closest('.lds-expander')) continue

        const summaryNode = el.querySelector(':scope > summary')
        const summaryNodes = summaryNode
          ? Array.from(summaryNode.childNodes)
          : []
        const bodyNodes = Array.from(el.childNodes).filter(
          (node) =>
            node !== summaryNode &&
            !(node.nodeType === Node.TEXT_NODE && !node.textContent?.trim()),
        )

        const host = document.createElement('div')
        host.className = 'lds-prose__expander-host'
        host.dataset.ldsExpanderEnhanced = 'true'

        const initialOpen = el.open
        el.dataset.ldsExpanderEnhanced = 'true'
        el.replaceWith(host)

        const bodySnippet =
          makeNodesSnippet(bodyNodes) ??
          createRawSnippet(() => ({
            render: () => '<span></span>',
            setup() {},
          }))

        const instance = mount(Expander, {
          target: host,
          props: {
            open: initialOpen,
            title: summaryNodes.length === 0 ? 'Details' : undefined,
            summary: makeNodesSnippet(summaryNodes),
            children: bodySnippet,
          },
        })

        mountedExpanders.push({
          instance,
          host,
          original: el,
          summaryNode,
          summaryNodes,
          bodyNodes,
        })
      }
    }

    function upgradeTaskLists() {
      if (!container || !enhanceTaskLists) return

      const targets = Array.from(
        container.querySelectorAll<HTMLInputElement>(
          'li > input[type="checkbox"]:not([data-lds-checkbox-enhanced]), li > p:first-child > input[type="checkbox"]:not([data-lds-checkbox-enhanced])',
        ),
      )

      for (const el of targets) {
        if (el.closest('.lds-checkbox')) continue

        const host = document.createElement('span')
        host.className = 'lds-prose__checkbox-host'
        host.dataset.ldsCheckboxEnhanced = 'true'

        const initialChecked = el.checked
        const initialIndeterminate = el.indeterminate
        const isDisabled = el.disabled
        const inputName = el.name || undefined
        const inputValue = el.getAttribute('value') ?? undefined
        const ariaLabel = el.getAttribute('aria-label') ?? undefined

        el.dataset.ldsCheckboxEnhanced = 'true'
        el.replaceWith(host)

        const instance = mount(Checkbox, {
          target: host,
          props: {
            checked: initialChecked,
            indeterminate: initialIndeterminate,
            disabled: isDisabled,
            name: inputName,
            value: inputValue,
            'aria-label': ariaLabel,
            class: 'lds-prose__task-checkbox',
          },
        })

        mountedCheckboxes.push({
          instance,
          host,
          original: el,
        })
      }
    }

    function upgradeAll() {
      upgradeAlerts()
      upgradeDetails()
      upgradeTaskLists()
    }

    upgradeAll()

    const observer = new MutationObserver(() => {
      upgradeAll()
    })
    observer.observe(container, { childList: true, subtree: true })

    return () => {
      observer.disconnect()

      for (let i = mountedCheckboxes.length - 1; i >= 0; i -= 1) {
        const entry = mountedCheckboxes[i]
        void unmount(entry.instance)
        delete entry.original.dataset.ldsCheckboxEnhanced
        if (entry.host.isConnected) {
          entry.host.replaceWith(entry.original)
        }
      }

      for (let i = mountedExpanders.length - 1; i >= 0; i -= 1) {
        const entry = mountedExpanders[i]
        void unmount(entry.instance)
        delete entry.original.dataset.ldsExpanderEnhanced
        if (entry.summaryNode) {
          entry.summaryNode.append(...entry.summaryNodes)
          entry.original.append(entry.summaryNode)
        }
        entry.original.append(...entry.bodyNodes)
        if (entry.host.isConnected) {
          entry.host.replaceWith(entry.original)
        }
      }

      for (let i = mountedAlerts.length - 1; i >= 0; i -= 1) {
        const entry = mountedAlerts[i]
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
