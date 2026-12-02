<script lang="ts">
  import { Badge, Card, TonalButton } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  let subtleActionCount = $state(0)
</script>

<DemoStage title="容器层级与密度">
  <div class="card-grid">
    <Card as="article" variant="subtle">
      <div class="card-sample__head">
        <Badge icon="applications">subtle · 默认密度</Badge>
      </div>
      <div class="card-sample__body">
        <h4>安静分组</h4>
        <p>融入父容器，保持内容节奏。</p>
      </div>
      <div class="card-sample__foot">
        <TonalButton onclick={() => (subtleActionCount += 1)}>
          内部控件 ({subtleActionCount})
        </TonalButton>
      </div>
    </Card>

    <Card as="article" variant="filled" density="compact">
      <div class="card-sample__head">
        <Badge icon="applications" tone="secondary">filled · 紧凑密度</Badge>
      </div>
      <div class="card-sample__body">
        <h4>高密度摘要</h4>
        <p>当相邻分组需要区分时，使用更明确的表面。</p>
      </div>
      <div class="card-sample__foot">
        <code>as="article" · density="compact"</code>
      </div>
    </Card>

    <Card as="article" variant="outlined">
      <div class="card-sample__head">
        <Badge icon="applications" variant="outline">outlined · 默认密度</Badge>
      </div>
      <div class="card-sample__body">
        <h4>明确边界</h4>
        <p>保持填充安静，让容器边缘承担区分作用。</p>
      </div>
      <div class="card-sample__foot">
        <code>variant="outlined"</code>
      </div>
    </Card>
  </div>
</DemoStage>

<style>
  .card-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: stretch;
    gap: 0.75rem;
  }

  .card-sample__head {
    display: flex;
    align-items: center;
  }

  .card-sample__body {
    display: grid;
    gap: 0.25rem;
  }

  .card-sample__body h4 {
    margin: 0;
    font-family: var(--heading);
    font-size: 0.95rem;
    font-weight: 600;
  }

  .card-sample__body p {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.78rem;
    line-height: 1.45;
  }

  .card-sample__foot {
    margin-top: auto;
    padding-top: 0.25rem;
  }

  .card-sample__foot code {
    color: var(--md-sys-color-on-surface-variant);
    font-family: var(--mono);
    font-size: 0.7rem;
  }

  @media (max-width: 52rem) {
    .card-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
