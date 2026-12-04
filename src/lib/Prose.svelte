<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'

  export type ProseElement = 'div' | 'article' | 'section'

  export type ProseProps = Omit<
    HTMLAttributes<HTMLElement>,
    'children' | 'class'
  > & {
    children: Snippet
    as?: ProseElement
    class?: string
  }

  let {
    children,
    as = 'div',
    class: className = '',
    ...attributes
  }: ProseProps = $props()
</script>

<svelte:element
  this={as}
  {...attributes}
  class={`lds-prose ${className}`}
>
  {@render children()}
</svelte:element>
