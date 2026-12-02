<script lang="ts">
  import { Icon } from '../lib'
  import LithoMark from './LithoMark.svelte'
</script>

<footer class="gallery-footer">
  <div class="gallery-footer__top">
    <div class="gallery-footer__identity">
      <LithoMark size="2rem" />
      <div>
        <strong>Litho.</strong>
        <p>神人设计语言。</p>
      </div>
    </div>

    <nav class="gallery-footer__links" aria-label="项目链接">
      <a
        href="https://github.com/LiPolymer/LithoSvelte"
        target="_blank"
        rel="noreferrer"
      >
        <Icon name="github" size={14} />
        <span>GitHub</span>
        <Icon name="external-link" size={12} />
      </a>
      <a
        href="https://gitlab.com/LiPolymer/LithoSvelte"
        target="_blank"
        rel="noreferrer"
      >
        <Icon name="git" size={14} />
        <span>GitLab</span>
        <Icon name="external-link" size={12} />
      </a>
    </nav>
  </div>

  <div class="gallery-footer__meta">
    <span>
      Svelte 5 · TypeScript · Tailwind CSS 4 · 正文字体使用
      <a href="https://hyperos.mi.com/font" target="_blank" rel="noreferrer">
        MiSans
      </a>
    </span>
    <span class="gallery-footer__status">
      <span class="gallery-footer__dot" aria-hidden="true"></span>
      v0.1.0 preview
    </span>
  </div>
</footer>

<style>
  .gallery-footer {
    display: grid;
    min-width: 0;
    gap: 0.75rem;
    margin-top: 2.25rem;
    padding-top: 1.25rem;
    border-top: 0.1rem solid var(--color-lds-group-divider);
  }

  .gallery-footer__top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.85rem 1.5rem;
  }

  .gallery-footer__identity {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: 0.65rem;
  }

  .gallery-footer__identity > div {
    display: grid;
    gap: 0.1rem;
  }

  .gallery-footer__identity strong {
    font-family: var(--heading);
    font-size: 0.95rem;
    font-weight: 600;
    line-height: 1.1;
    letter-spacing: -0.02em;
  }

  .gallery-footer__identity p,
  .gallery-footer__meta {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.75rem;
  }

  .gallery-footer__links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 0.9rem;
  }

  .gallery-footer__links a,
  .gallery-footer__meta a {
    color: var(--md-sys-color-on-surface-variant);
    text-decoration-color: color-mix(
      in srgb,
      currentColor 35%,
      transparent
    );
    text-underline-offset: 0.18em;
    transition: color var(--lds-motion-duration-fast)
      var(--lds-motion-easing-state);
  }

  .gallery-footer__links a {
    display: inline-flex;
    min-height: 2rem;
    align-items: center;
    gap: 0.3rem;
    padding-inline: 0.25rem;
    border-radius: var(--lds-shape-rest);
    font-size: 0.75rem;
  }

  .gallery-footer__links a:hover,
  .gallery-footer__meta a:hover {
    color: var(--color-lds-primary-content);
  }

  .gallery-footer__links a:focus-visible,
  .gallery-footer__meta a:focus-visible {
    outline: 0.1rem solid var(--color-lds-selection-focus-ring);
    outline-offset: 0.15rem;
  }

  .gallery-footer__meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
  }

  .gallery-footer__status {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    white-space: nowrap;
  }

  .gallery-footer__dot {
    width: 0.42rem;
    height: 0.42rem;
    border-radius: 50%;
    background: var(--color-lds-primary-content);
    box-shadow: 0 0 0 0.18rem
      color-mix(
        in srgb,
        var(--color-lds-primary-content) 14%,
        transparent
      );
  }

  :global(:root[data-lds-device='phone']) .gallery-footer__links a {
    min-height: 2.75rem;
  }
</style>
