<script lang="ts">
  export interface LithoMarkProps {
    size?: number | string
    class?: string
  }

  let { size = '2rem', class: className = '' }: LithoMarkProps = $props()

  let resolvedSize = $derived(typeof size === 'number' ? `${size}px` : size)
</script>

<span
  class={`gallery-litho-mark ${className}`}
  style={`width: ${resolvedSize}; height: ${resolvedSize};`}
  aria-hidden="true"
>
  <svg viewBox="0 0 500 500" fill="none" focusable="false">
    <path
      class="gallery-litho-mark__back"
      fill-rule="evenodd"
      d="M427 69H159a5 5 0 0 0-5 5v268a5 5 0 0 0 5 5h268a5 5 0 0 0 5-5V74a5 5 0 0 0-5-5Zm-54 55H213a5 5 0 0 0-5 5v160a5 5 0 0 0 5 5h160a5 5 0 0 0 5-5V129a5 5 0 0 0-5-5Z"
    />
    <path
      class="gallery-litho-mark__front"
      fill-rule="evenodd"
      d="M341 153H73a5 5 0 0 0-5 5v268a5 5 0 0 0 5 5h268a5 5 0 0 0 5-5V158a5 5 0 0 0-5-5Zm-54 55H127a5 5 0 0 0-5 5v160a5 5 0 0 0 5 5h160a5 5 0 0 0 5-5V213a5 5 0 0 0-5-5Z"
    />
  </svg>
</span>

<style>
  .gallery-litho-mark {
    display: inline-block;
    flex: 0 0 auto;
  }

  .gallery-litho-mark svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  .gallery-litho-mark__back {
    fill: var(--color-lds-secondary-content);
  }

  .gallery-litho-mark__front {
    fill: var(--color-lds-primary-content);
  }
</style>
