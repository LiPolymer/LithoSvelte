<script lang="ts">
  import { Badge, GhostButton, Tag } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  interface DemoTag {
    label: string
    tone: 'neutral' | 'primary' | 'secondary' | 'tertiary'
  }

  const defaultProjectTags: DemoTag[] = [
    { label: 'Svelte 5', tone: 'primary' },
    { label: 'TypeScript', tone: 'secondary' },
    { label: 'Material 3', tone: 'tertiary' },
    { label: 'A11y', tone: 'neutral' },
  ]

  let projectTags = $state<DemoTag[]>([...defaultProjectTags])
  let reviewTagVisible = $state(true)
</script>

<div class="section-stages">
  <DemoStage title="Badge · 色调与轮廓">
    <div class="badge-matrix">
      <div class="badge-matrix__group">
        <span>柔和（soft）</span>
        <div class="badge-row">
          <Badge icon="status-neutral">中性</Badge>
          <Badge tone="primary" icon="status-running">主要</Badge>
          <Badge tone="secondary" icon="status-scheduled">次要</Badge>
          <Badge tone="tertiary" icon="review-list">第三色</Badge>
          <Badge tone="error" icon="status-failed">错误</Badge>
        </div>
      </div>

      <div class="badge-matrix__group">
        <span>轮廓（outline）</span>
        <div class="badge-row">
          <Badge variant="outline" icon="status-neutral">中性</Badge>
          <Badge tone="primary" variant="outline" icon="progress">主要</Badge>
          <Badge tone="secondary" variant="outline" icon="clock">次要</Badge>
          <Badge tone="tertiary" variant="outline" icon="review-checkmark">
            第三色
          </Badge>
          <Badge tone="error" variant="outline" icon="error">错误</Badge>
        </div>
      </div>
    </div>
  </DemoStage>

  <DemoStage title="Tag · 可移除与禁用">
    {#snippet meta()}
      {#if projectTags.length < defaultProjectTags.length || !reviewTagVisible}
        <GhostButton
          onclick={() => {
            projectTags = [...defaultProjectTags]
            reviewTagVisible = true
          }}
        >
          恢复全部标签
        </GhostButton>
      {/if}
    {/snippet}

    <div class="tag-groups">
      <div class="badge-matrix__group">
        <span>可移除柔和标签</span>
        <div class="badge-row">
          {#each projectTags as tag (tag.label)}
            <Tag
              icon="tag"
              tone={tag.tone}
              removeLabel={`移除 ${tag.label}`}
              onremove={() =>
                (projectTags = projectTags.filter((t) => t.label !== tag.label))}
            >
              {tag.label}
            </Tag>
          {:else}
            <small>所有项目标签均已移除。</small>
          {/each}
        </div>
      </div>

      <div class="badge-matrix__group">
        <span>轮廓与受保护禁用态</span>
        <div class="badge-row">
          {#if reviewTagVisible}
            <Tag
              icon="label"
              tone="primary"
              variant="outline"
              removeLabel="移除评审标签"
              onremove={() => (reviewTagVisible = false)}
            >
              等待评审
            </Tag>
          {/if}

          <Tag
            icon="bookmark"
            variant="outline"
            removeLabel="移除受保护标签"
            onremove={() => undefined}
            disabled
          >
            受保护（禁用）
          </Tag>
        </div>
      </div>
    </div>
  </DemoStage>
</div>

<style>
  .section-stages {
    display: grid;
    min-width: 0;
    gap: 1rem;
  }

  .badge-matrix,
  .tag-groups {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem 1.5rem;
  }

  .badge-matrix__group {
    display: grid;
    align-content: start;
    gap: 0.5rem;
  }

  .badge-matrix__group > span,
  .badge-matrix__group small {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.75rem;
  }

  .badge-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }

  @media (max-width: 48rem) {
    .badge-matrix,
    .tag-groups {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
