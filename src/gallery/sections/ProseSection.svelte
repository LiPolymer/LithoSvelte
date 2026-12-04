<script lang="ts">
  import {
    Alert,
    Badge,
    CodeBlock,
    Expander,
    Icon,
    Prose,
    Switch,
    toast,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  let showLineNumbers = $state(true)
  let syntaxHighlight = $state(true)
  let copyCount = $state(0)
  let advancedOpen = $state(true)

  const installSnippet = `pnpm add github:LithiumFish/Litho#v0.1.0`

  const customSvelteIcon = `<svg viewBox="0 0 24 24" fill="none"><rect x="2.5" y="3.5" width="19" height="17" rx="4" fill="#ff3e00" fill-opacity="0.16" stroke="#ff3e00" stroke-width="1.8"/><path d="M9.5 9L6.5 12l3 3M14.5 9l3 3-3 3" stroke="#ff3e00" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`

  const tsImageIcon = {
    src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none'%3E%3Crect x='2' y='2' width='20' height='20' rx='3.5' fill='%233178c6'/%3E%3Cpath d='M6.5 10.2h5.8M9.4 10.2v7.6M18 11.5c0-.9-.8-1.4-1.9-1.4-1.1 0-1.9.6-1.9 1.4 0 2 3.9 1.2 3.9 3.4 0 .9-.8 1.5-2 1.5-1.1 0-1.9-.6-2-1.4' stroke='%23fff' stroke-width='1.85' stroke-linecap='round'/%3E%3C/svg%3E",
    mode: 'image' as const,
  }

  const usageSnippet = `<script lang="ts">
  import { Alert, CodeBlock, Prose } from 'litho'
  import 'litho/styles.css'
<\/script>

<Prose as="article">
  <h1>Litho 设计系统</h1>
  <p>面向高信息密度生产力界面的 Svelte 5 组件与文档排版体系。</p>
  <Alert variant="quote" tone="primary" title="动态配色">
    更改种子色后，控件、图表与文档排版会同步更新。
  </Alert>
</Prose>`

  const plainSnippet = `export const themeConfig = {
  seed: '#2b7fff',
  mode: 'system',
}`

  function handleCodeCopy(snippetName: string) {
    copyCount += 1
    toast({
      tone: 'primary',
      title: `已复制 ${snippetName}`,
      description: '代码文本已写入系统剪贴板。',
    })
  }
</script>

<div class="section-stages">
  <DemoStage
    title="折叠面板 (Expander)"
    hints={[{ keys: 'Enter / Space', label: '展开或收起' }]}
  >
    {#snippet meta()}
      <Badge icon="chevron-down" variant="outline">
        {advancedOpen ? '受控面板已展开' : '受控面板已收起'}
      </Badge>
    {/snippet}

    <div class="expander-stack">
      <Expander
        title="高级构建选项 (subtle · 默认)"
        description="支持受控 open 状态与前后插槽。"
        bind:open={advancedOpen}
      >
        {#snippet leading()}
          <Icon name="settings" size={14} />
        {/snippet}
        {#snippet trailing()}
          <Badge icon="check" tone="primary">已启用</Badge>
        {/snippet}
        <p class="expander-demo-text">
          <code>Expander</code> 支持受控展开状态，<code>&lt;Prose&gt;</code> 中的原生
          <code>&lt;details&gt;</code> 也会自动升级为该组件。
        </p>
      </Expander>

      <Expander
        variant="outlined"
        title="描边变体 (outlined)"
        description="透明底色配细描边，适合嵌在已有填充的卡片中。"
      >
        <p class="expander-demo-text">
          收起时内容区会自动隐藏并移出 Tab 焦点顺序。
        </p>
      </Expander>

      <Expander
        variant="ghost"
        title="无框变体 (ghost)"
      >
        <p class="expander-demo-text">
          无外框与分割线，适合 FAQ 或次级说明。
        </p>
      </Expander>

      <Expander
        title="禁用状态 (disabled)"
        description="不可展开，不响应悬停或键盘触发。"
        disabled
      >
        <p class="expander-demo-text">不可见内容。</p>
      </Expander>
    </div>
  </DemoStage>

  <DemoStage title="代码块组件 (CodeBlock)">
    {#snippet meta()}
      <div class="stage-meta">
        <Switch bind:checked={syntaxHighlight}>语法高亮</Switch>
        <Switch bind:checked={showLineNumbers}>显示行号</Switch>
        <Badge icon="doc-code" variant="outline">已复制 {copyCount} 次</Badge>
      </div>
    {/snippet}

    <div class="code-showcase">
      <CodeBlock
        filename="src/routes/docs/+page.svelte"
        language="svelte"
        icon={customSvelteIcon}
        code={usageSnippet}
        highlight={syntaxHighlight}
        {showLineNumbers}
        copyLabel="复制"
        copiedLabel="已复制"
        oncopy={() => handleCodeCopy('+page.svelte')}
      />

      <div class="code-showcase__pair">
        <CodeBlock
          language="bash"
          icon="terminal"
          code={installSnippet}
          highlight={syntaxHighlight}
          copyLabel="复制"
          copiedLabel="已复制"
          oncopy={() => handleCodeCopy('安装命令')}
        />

        <CodeBlock
          code={plainSnippet}
          copyLabel="复制"
          copiedLabel="已复制"
          oncopy={() => handleCodeCopy('纯代码片段')}
        />
      </div>
    </div>
  </DemoStage>

  <DemoStage title="GitHub Markdown (GFM) 文档预览">
    {#snippet meta()}
      <Badge icon="book" tone="primary">README 示例</Badge>
    {/snippet}

    <div class="readme-paper">
      <Prose as="article">
        <h1>Litho Design System</h1>

        <p>
          <strong>Litho</strong> 是一套面向桌面工作台与文档的 Svelte 5 组件库，支持
          <mark>紧凑与舒适双密度</mark> 切换与 Material 动态配色。访问
          <a href="#overview">配色概览</a> 或按 <kbd>Ctrl</kbd> + <kbd>K</kbd> 切换主题种子。
        </p>

        <blockquote>
          <p>
            保持低对比度边框与克制的视觉层级，把注意力留给内容与状态反馈。
          </p>
        </blockquote>

        <h2>快速开始</h2>

        <p>
          从 <code>litho</code> 引入组件并导入 <code>litho/styles.css</code>，即可启用主题令牌与
          <code>.lds-prose</code> 排版样式（<del>无需额外重置表</del>，自动适配亮暗模式）。
        </p>

        <CodeBlock
          filename="terminal"
          language="bash"
          icon="terminal"
          code={installSnippet}
          copyLabel="复制"
          copiedLabel="已复制"
          oncopy={() => handleCodeCopy('README 安装命令')}
        />

        <CodeBlock
          filename="theme.config.ts"
          language="ts"
          icon={tsImageIcon}
          code={plainSnippet}
          copyLabel="复制"
          copiedLabel="已复制"
          oncopy={() => handleCodeCopy('README 主题配置')}
        />

        <h3>GFM 覆盖清单</h3>

        <ul>
          <li class="task-list-item">
            <input type="checkbox" checked disabled /> 标题层级 <code>h1</code>–<code>h6</code> 与锚点滚动偏移
          </li>
          <li class="task-list-item">
            <input type="checkbox" checked disabled /> 引用块、行内 <code>code</code>、<kbd>Esc</kbd> 按键、高亮与删除线
          </li>
          <li class="task-list-item">
            <input type="checkbox" checked disabled /> 任务列表自动升级为 <code>Checkbox</code>，<code>&lt;details&gt;</code> 自动升级为 <code>Expander</code>
          </li>
          <li class="task-list-item">
            <input type="checkbox" /> 外部按需接入 Shiki / Prism 语法高亮（可点击勾选）
          </li>
        </ul>

        <Alert variant="quote" tone="tertiary" title="提示">
          可在 Markdown 文档中直接混排 <code>Alert</code>、<code>CodeBlock</code>、<code>DataTable</code> 等组件。
        </Alert>

        <h3>核心令牌对照</h3>

        <table>
          <thead>
            <tr>
              <th>令牌名称</th>
              <th>舒适密度</th>
              <th>紧凑密度</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>--lds-prose-font-size</code></td>
              <td>0.9375rem</td>
              <td>0.875rem</td>
              <td>正文字号基准</td>
            </tr>
            <tr>
              <td><code>--lds-prose-line-height</code></td>
              <td>1.65</td>
              <td>1.6</td>
              <td>长文阅读行高</td>
            </tr>
            <tr>
              <td><code>--lds-prose-block-gap</code></td>
              <td>0.9rem</td>
              <td>0.7rem</td>
              <td>段落与块级元素垂直间距</td>
            </tr>
          </tbody>
        </table>

        <hr />

        <h4>嵌套列表与折叠说明</h4>

        <ol>
          <li>
            解析层与样式层解耦：
            <ul>
              <li>静态站点可用 <code>mdsvex</code> 直接混写 Svelte 组件；</li>
              <li>服务端渲染的 HTML 可直接包裹进 <code>&lt;Prose&gt;</code> 或 <code>&lt;div class="lds-prose"&gt;</code>。</li>
            </ul>
          </li>
          <li>原生 <code>.markdown-alert</code> 容器会自动继承 Litho 的离边色条样式。</li>
        </ol>

        <details open>
          <summary>.markdown-alert 自动映射为 Alert (quote)</summary>
          <div class="markdown-alert markdown-alert-note">
            <p class="markdown-alert-title">NOTE</p>
            <p>标准 GitHub <code>.markdown-alert</code> HTML 在 <code>&lt;Prose&gt;</code> 内会自动升级为带图标的 <code>Alert</code>。</p>
          </div>
          <div class="markdown-alert markdown-alert-tip">
            <p class="markdown-alert-title">TIP</p>
            <p>支持 <code>note</code>、<code>tip</code>、<code>important</code>、<code>warning</code>、<code>caution</code> 五种语义类型。</p>
          </div>
          <div class="markdown-alert markdown-alert-warning">
            <p class="markdown-alert-title">WARNING</p>
            <p>样式与紧凑密度直接复用 <code>Alert</code> 与 <code>Icon</code> 组件。</p>
          </div>
          <div class="markdown-alert markdown-alert-caution">
            <p class="markdown-alert-title">CAUTION</p>
            <p>渲染不可信 HTML 前请先完成安全清洗。</p>
          </div>
        </details>
      </Prose>
    </div>
  </DemoStage>
</div>

<style>
  .section-stages {
    display: grid;
    min-width: 0;
    gap: 1rem;
  }

  .stage-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
  }

  .code-showcase {
    display: grid;
    min-width: 0;
    gap: 0.75rem;
  }

  .code-showcase__pair {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
    gap: 0.75rem;
  }

  .readme-paper {
    padding: clamp(0.85rem, 2vw, 1.35rem);
    border: 0.1rem solid var(--color-lds-card-outline);
    border-radius: var(--lds-shape-rest);
    background: var(--md-sys-color-surface);
  }

  .expander-stack {
    display: grid;
    gap: 0.6rem;
  }

  .expander-demo-text {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.8rem;
    line-height: 1.5;
  }
</style>
