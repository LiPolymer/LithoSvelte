<script module lang="ts">
  export type {
    IconSize,
    IconSource,
    SvgIconDefinition,
    SvgStrokeLinecap,
    SvgStrokeLinejoin,
  } from './icons.svelte'
</script>

<script lang="ts">
  import type { Snippet } from 'svelte'
  import type {
    HTMLAttributes,
    HTMLImgAttributes,
    SVGAttributes,
  } from 'svelte/elements'
  import {
    resolveIcon,
    type IconSize,
    type IconSource,
  } from './icons.svelte'

  export type IconProps = Omit<
    SVGAttributes<SVGSVGElement>,
    | 'aria-hidden'
    | 'aria-label'
    | 'children'
    | 'class'
    | 'focusable'
    | 'height'
    | 'name'
    | 'role'
    | 'width'
  > & {
    name?: IconSource
    icon?: IconSource
    children?: Snippet
    size?: IconSize
    label?: string
    class?: string
  }

  let {
    name,
    icon,
    children,
    size = 16,
    label,
    class: className = '',
    ...attributes
  }: IconProps = $props()

  let resolvedSize = $derived(
    typeof size === 'number' ? `${size}px` : size,
  )
  let resolved = $derived(resolveIcon(children ?? name ?? icon))

  let boxAttributes = $derived(
    attributes as unknown as HTMLAttributes<HTMLSpanElement>,
  )
  let imgAttributes = $derived(
    attributes as unknown as Omit<
      HTMLImgAttributes,
      'alt' | 'aria-hidden' | 'class' | 'src'
    >,
  )

  function toCssUrl(src: string): string {
    const escaped = src
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/[\r\n]/g, '')
    return `url("${escaped}")`
  }
</script>

{#if resolved?.kind === 'snippet'}
  <span
    {...boxAttributes}
    class={`lds-icon lds-icon--custom ${className}`}
    style:--lds-icon-size={resolvedSize}
    role={label ? 'img' : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : 'true'}
  >
    {@render resolved.snippet()}
  </span>
{:else if resolved?.kind === 'mask'}
  <span
    {...boxAttributes}
    class={`lds-icon lds-icon--mask ${className}`}
    style:--lds-icon-size={resolvedSize}
    style:--lds-icon-mask-url={toCssUrl(resolved.src)}
    role={label ? 'img' : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : 'true'}
  ></span>
{:else if resolved?.kind === 'image'}
  <img
    {...imgAttributes}
    class={`lds-icon lds-icon--image ${className}`}
    style:--lds-icon-size={resolvedSize}
    src={resolved.src}
    alt={label ?? ''}
    aria-hidden={label ? undefined : 'true'}
    draggable="false"
  />
{:else if resolved?.kind === 'paths'}
  <svg
    viewBox={resolved.viewBox}
    fill={resolved.fill}
    stroke={resolved.stroke}
    stroke-width={resolved.strokeWidth}
    stroke-linecap={resolved.strokeLinecap}
    stroke-linejoin={resolved.strokeLinejoin}
    {...attributes}
    class={`lds-icon ${className}`}
    width={resolvedSize}
    height={resolvedSize}
    role={label ? 'img' : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : 'true'}
    focusable="false"
  >
    {#each resolved.paths as d, index (index)}
      <path {d} />
    {/each}
  </svg>
{:else if resolved?.kind === 'inline-svg'}
  <svg
    viewBox={resolved.viewBox}
    fill={resolved.fill}
    stroke={resolved.stroke}
    stroke-width={resolved.strokeWidth}
    stroke-linecap={resolved.strokeLinecap}
    stroke-linejoin={resolved.strokeLinejoin}
    fill-rule={resolved.fillRule}
    clip-rule={resolved.clipRule}
    {...attributes}
    class={`lds-icon ${className}`}
    width={resolvedSize}
    height={resolvedSize}
    role={label ? 'img' : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : 'true'}
    focusable="false"
  >
    {@html resolved.content}
  </svg>
{:else if resolved?.kind === 'href'}
  <svg
    {...attributes}
    class={`lds-icon ${className}`}
    width={resolvedSize}
    height={resolvedSize}
    role={label ? 'img' : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : 'true'}
    focusable="false"
    fill="currentColor"
  >
    <use href={resolved.href} width="100%" height="100%"></use>
  </svg>
{/if}
