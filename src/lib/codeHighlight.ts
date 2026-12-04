export type CodeTokenType =
  | 'plain'
  | 'comment'
  | 'keyword'
  | 'string'
  | 'number'
  | 'function'
  | 'type'
  | 'tag'
  | 'attr'
  | 'operator'
  | 'punctuation'
  | 'inserted'
  | 'deleted'

export type CodeToken = {
  type: CodeTokenType
  value: string
}

export type CodeHighlighter = (
  code: string,
  language?: string,
) => CodeToken[][]

type CanonicalLanguage =
  | 'ts'
  | 'svelte'
  | 'html'
  | 'css'
  | 'json'
  | 'bash'
  | 'python'
  | 'rust'
  | 'go'
  | 'markdown'
  | 'diff'

const LANGUAGE_ALIASES: Record<string, CanonicalLanguage> = {
  js: 'ts',
  javascript: 'ts',
  mjs: 'ts',
  cjs: 'ts',
  jsx: 'ts',
  ts: 'ts',
  typescript: 'ts',
  mts: 'ts',
  cts: 'ts',
  tsx: 'ts',
  svelte: 'svelte',
  html: 'html',
  htm: 'html',
  xml: 'html',
  svg: 'html',
  css: 'css',
  scss: 'css',
  less: 'css',
  json: 'json',
  jsonc: 'json',
  sh: 'bash',
  bash: 'bash',
  zsh: 'bash',
  shell: 'bash',
  console: 'bash',
  pwsh: 'bash',
  powershell: 'bash',
  py: 'python',
  python: 'python',
  rs: 'rust',
  rust: 'rust',
  go: 'go',
  golang: 'go',
  md: 'markdown',
  markdown: 'markdown',
  diff: 'diff',
  patch: 'diff',
}

const TS_KEYWORDS = new Set([
  'as',
  'async',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'debugger',
  'default',
  'delete',
  'do',
  'else',
  'enum',
  'export',
  'extends',
  'finally',
  'for',
  'from',
  'function',
  'get',
  'if',
  'implements',
  'import',
  'in',
  'instanceof',
  'interface',
  'is',
  'keyof',
  'let',
  'new',
  'of',
  'override',
  'package',
  'private',
  'protected',
  'public',
  'readonly',
  'return',
  'satisfies',
  'set',
  'static',
  'super',
  'switch',
  'this',
  'throw',
  'try',
  'type',
  'typeof',
  'var',
  'void',
  'while',
  'with',
  'yield',
])

const TS_LITERALS = new Set([
  'true',
  'false',
  'null',
  'undefined',
  'NaN',
  'Infinity',
])

const TS_BUILTIN_TYPES = new Set([
  'any',
  'bigint',
  'boolean',
  'never',
  'number',
  'object',
  'string',
  'symbol',
  'unknown',
  'void',
])

const PYTHON_KEYWORDS = new Set([
  'and',
  'as',
  'assert',
  'async',
  'await',
  'break',
  'class',
  'continue',
  'def',
  'del',
  'elif',
  'else',
  'except',
  'finally',
  'for',
  'from',
  'global',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'match',
  'nonlocal',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'try',
  'while',
  'with',
  'yield',
])

const PYTHON_LITERALS = new Set(['True', 'False', 'None'])

const RUST_KEYWORDS = new Set([
  'as',
  'async',
  'await',
  'break',
  'const',
  'continue',
  'crate',
  'dyn',
  'else',
  'enum',
  'extern',
  'fn',
  'for',
  'if',
  'impl',
  'in',
  'let',
  'loop',
  'match',
  'mod',
  'move',
  'mut',
  'pub',
  'ref',
  'return',
  'self',
  'Self',
  'static',
  'struct',
  'super',
  'trait',
  'type',
  'unsafe',
  'use',
  'where',
  'while',
])

const RUST_LITERALS = new Set(['true', 'false'])

const RUST_BUILTIN_TYPES = new Set([
  'bool',
  'char',
  'f32',
  'f64',
  'i8',
  'i16',
  'i32',
  'i64',
  'i128',
  'isize',
  'str',
  'u8',
  'u16',
  'u32',
  'u64',
  'u128',
  'usize',
])

const GO_KEYWORDS = new Set([
  'break',
  'case',
  'chan',
  'const',
  'continue',
  'default',
  'defer',
  'else',
  'fallthrough',
  'for',
  'func',
  'go',
  'goto',
  'if',
  'import',
  'interface',
  'map',
  'package',
  'range',
  'return',
  'select',
  'struct',
  'switch',
  'type',
  'var',
])

const GO_LITERALS = new Set(['true', 'false', 'nil', 'iota'])

const GO_BUILTIN_TYPES = new Set([
  'any',
  'bool',
  'byte',
  'comparable',
  'error',
  'float32',
  'float64',
  'int',
  'int8',
  'int16',
  'int32',
  'int64',
  'rune',
  'string',
  'uint',
  'uint8',
  'uint16',
  'uint32',
  'uint64',
  'uintptr',
])

const BASH_KEYWORDS = new Set([
  'case',
  'do',
  'done',
  'elif',
  'else',
  'esac',
  'export',
  'fi',
  'for',
  'function',
  'if',
  'in',
  'local',
  'readonly',
  'return',
  'set',
  'then',
  'unset',
  'until',
  'while',
])

export function resolveCodeLanguage(
  language?: string,
  filename?: string,
): CanonicalLanguage | undefined {
  const normalized = language?.trim().toLowerCase()
  if (normalized && normalized in LANGUAGE_ALIASES) {
    return LANGUAGE_ALIASES[normalized]
  }

  if (filename) {
    const ext = filename.trim().split('.').pop()?.toLowerCase()
    if (ext && ext in LANGUAGE_ALIASES) {
      return LANGUAGE_ALIASES[ext]
    }
  }

  return undefined
}

export function isSupportedCodeLanguage(
  language?: string,
  filename?: string,
): boolean {
  return resolveCodeLanguage(language, filename) !== undefined
}

function pushToken(tokens: CodeToken[], type: CodeTokenType, value: string) {
  if (!value) return
  const last = tokens[tokens.length - 1]
  if (last && last.type === type) {
    last.value += value
  } else {
    tokens.push({ type, value })
  }
}

function splitTokensByLine(tokens: CodeToken[]): CodeToken[][] {
  const lines: CodeToken[][] = [[]]
  for (const token of tokens) {
    if (!token.value.includes('\n')) {
      pushToken(lines[lines.length - 1], token.type, token.value)
      continue
    }

    const parts = token.value.split('\n')
    for (let i = 0; i < parts.length; i += 1) {
      if (i > 0) lines.push([])
      if (parts[i]) {
        pushToken(lines[lines.length - 1], token.type, parts[i])
      }
    }
  }
  return lines
}

function readQuotedString(
  code: string,
  start: number,
  quote: string,
  allowMultiline: boolean,
): number {
  let i = start + 1
  while (i < code.length) {
    const ch = code[i]
    if (ch === '\\') {
      i += 2
      continue
    }
    if (!allowMultiline && ch === '\n') {
      return i
    }
    if (ch === quote) {
      return i + 1
    }
    i += 1
  }
  return code.length
}

function isIdentStart(ch: string): boolean {
  return /[A-Za-z_$]/.test(ch)
}

function isIdentPart(ch: string): boolean {
  return /[A-Za-z0-9_$]/.test(ch)
}

function isPascalCase(word: string): boolean {
  return /^[A-Z][A-Za-z0-9_]*$/.test(word) && /[a-z]/.test(word)
}

function tokenizeCLike(
  code: string,
  config: {
    keywords: Set<string>
    literals: Set<string>
    builtinTypes: Set<string>
    hashComments?: boolean
    backtickStrings?: boolean
    decorators?: boolean
  },
): CodeToken[] {
  const tokens: CodeToken[] = []
  let i = 0

  while (i < code.length) {
    const ch = code[i]
    const next = code[i + 1]

    // Whitespace
    if (/\s/.test(ch)) {
      let end = i + 1
      while (end < code.length && /\s/.test(code[end])) end += 1
      pushToken(tokens, 'plain', code.slice(i, end))
      i = end
      continue
    }

    // Line comments
    if (
      (ch === '/' && next === '/') ||
      (config.hashComments && ch === '#')
    ) {
      let end = code.indexOf('\n', i)
      if (end === -1) end = code.length
      pushToken(tokens, 'comment', code.slice(i, end))
      i = end
      continue
    }

    // Block comments
    if (!config.hashComments && ch === '/' && next === '*') {
      const close = code.indexOf('*/', i + 2)
      const end = close === -1 ? code.length : close + 2
      pushToken(tokens, 'comment', code.slice(i, end))
      i = end
      continue
    }

    // Triple-quoted strings (Python)
    if (
      config.hashComments &&
      (ch === '"' || ch === "'") &&
      code.slice(i, i + 3) === ch.repeat(3)
    ) {
      const close = code.indexOf(ch.repeat(3), i + 3)
      const end = close === -1 ? code.length : close + 3
      pushToken(tokens, 'string', code.slice(i, end))
      i = end
      continue
    }

    // Strings & template literals
    if (
      ch === '"' ||
      ch === "'" ||
      (config.backtickStrings && ch === '`')
    ) {
      const end = readQuotedString(code, i, ch, ch === '`')
      pushToken(tokens, 'string', code.slice(i, end))
      i = end
      continue
    }

    // Decorators / macros (@decorator)
    if (config.decorators && ch === '@' && isIdentStart(next ?? '')) {
      let end = i + 2
      while (end < code.length && isIdentPart(code[end])) end += 1
      pushToken(tokens, 'attr', code.slice(i, end))
      i = end
      continue
    }

    // Numbers
    if (
      /[0-9]/.test(ch) ||
      (ch === '.' && /[0-9]/.test(next ?? ''))
    ) {
      const match = code
        .slice(i)
        .match(/^(?:0[xXbBoO][0-9a-fA-F_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?n?)/)
      if (match) {
        pushToken(tokens, 'number', match[0])
        i += match[0].length
        continue
      }
    }

    // Identifiers, keywords, types, functions
    if (isIdentStart(ch)) {
      let end = i + 1
      while (end < code.length && isIdentPart(code[end])) end += 1
      const word = code.slice(i, end)

      // Peek past whitespace for call `(` or object property `:`
      let peek = end
      while (peek < code.length && (code[peek] === ' ' || code[peek] === '\t')) {
        peek += 1
      }
      const followedByParen = code[peek] === '('

      if (config.keywords.has(word)) {
        pushToken(tokens, 'keyword', word)
      } else if (config.literals.has(word)) {
        pushToken(tokens, 'number', word)
      } else if (config.builtinTypes.has(word) || isPascalCase(word)) {
        pushToken(tokens, 'type', word)
      } else if (followedByParen || word.startsWith('$')) {
        pushToken(tokens, 'function', word)
      } else {
        pushToken(tokens, 'plain', word)
      }
      i = end
      continue
    }

    // Multi-char operators
    const opMatch = code
      .slice(i)
      .match(/^(?:===|!==|=>|\.\.\.|&&|\|\||\?\?|==|!=|<=|>=|::|->|\+=|-=|\*=|\/=)/)
    if (opMatch) {
      pushToken(tokens, 'operator', opMatch[0])
      i += opMatch[0].length
      continue
    }

    if (/[=+\-*/%<>!&|^~?:]/.test(ch)) {
      pushToken(tokens, 'operator', ch)
      i += 1
      continue
    }

    if (/[{}()[\].,;]/.test(ch)) {
      pushToken(tokens, 'punctuation', ch)
      i += 1
      continue
    }

    pushToken(tokens, 'plain', ch)
    i += 1
  }

  return tokens
}

function tokenizeJson(code: string): CodeToken[] {
  const tokens: CodeToken[] = []
  let i = 0

  while (i < code.length) {
    const ch = code[i]
    const next = code[i + 1]

    if (/\s/.test(ch)) {
      let end = i + 1
      while (end < code.length && /\s/.test(code[end])) end += 1
      pushToken(tokens, 'plain', code.slice(i, end))
      i = end
      continue
    }

    if (ch === '/' && next === '/') {
      let end = code.indexOf('\n', i)
      if (end === -1) end = code.length
      pushToken(tokens, 'comment', code.slice(i, end))
      i = end
      continue
    }

    if (ch === '/' && next === '*') {
      const close = code.indexOf('*/', i + 2)
      const end = close === -1 ? code.length : close + 2
      pushToken(tokens, 'comment', code.slice(i, end))
      i = end
      continue
    }

    if (ch === '"') {
      const end = readQuotedString(code, i, '"', false)
      let peek = end
      while (peek < code.length && /\s/.test(code[peek])) peek += 1
      const isKey = code[peek] === ':'
      pushToken(tokens, isKey ? 'attr' : 'string', code.slice(i, end))
      i = end
      continue
    }

    const numMatch = code
      .slice(i)
      .match(/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/)
    if (numMatch) {
      pushToken(tokens, 'number', numMatch[0])
      i += numMatch[0].length
      continue
    }

    const litMatch = code.slice(i).match(/^(?:true|false|null)\b/)
    if (litMatch) {
      pushToken(tokens, 'keyword', litMatch[0])
      i += litMatch[0].length
      continue
    }

    if (/[{}[\]:,]/.test(ch)) {
      pushToken(tokens, 'punctuation', ch)
      i += 1
      continue
    }

    pushToken(tokens, 'plain', ch)
    i += 1
  }

  return tokens
}

function tokenizeCss(code: string): CodeToken[] {
  const tokens: CodeToken[] = []
  let i = 0
  let inBlock = 0

  while (i < code.length) {
    const ch = code[i]
    const next = code[i + 1]

    if (/\s/.test(ch)) {
      let end = i + 1
      while (end < code.length && /\s/.test(code[end])) end += 1
      pushToken(tokens, 'plain', code.slice(i, end))
      i = end
      continue
    }

    if (ch === '/' && next === '*') {
      const close = code.indexOf('*/', i + 2)
      const end = close === -1 ? code.length : close + 2
      pushToken(tokens, 'comment', code.slice(i, end))
      i = end
      continue
    }

    if (ch === '"' || ch === "'") {
      const end = readQuotedString(code, i, ch, false)
      pushToken(tokens, 'string', code.slice(i, end))
      i = end
      continue
    }

    if (ch === '{') {
      inBlock += 1
      pushToken(tokens, 'punctuation', ch)
      i += 1
      continue
    }

    if (ch === '}') {
      inBlock = Math.max(0, inBlock - 1)
      pushToken(tokens, 'punctuation', ch)
      i += 1
      continue
    }

    // At-rules (@media, @layer, @import)
    if (ch === '@') {
      const match = code.slice(i).match(/^@[A-Za-z-]+/)
      if (match) {
        pushToken(tokens, 'keyword', match[0])
        i += match[0].length
        continue
      }
    }

    // Custom properties (--lds-*)
    if (ch === '-' && next === '-') {
      const match = code.slice(i).match(/^--[A-Za-z0-9_-]+/)
      if (match) {
        pushToken(tokens, 'attr', match[0])
        i += match[0].length
        continue
      }
    }

    // Hex colors
    if (ch === '#') {
      const match = code.slice(i).match(/^#[0-9a-fA-F]{3,8}\b/)
      if (match && inBlock > 0) {
        pushToken(tokens, 'number', match[0])
        i += match[0].length
        continue
      }
    }

    // Numbers with optional units
    const numMatch = code
      .slice(i)
      .match(/^-?(?:\d+\.?\d*|\.\d+)(?:%|px|rem|em|vh|vw|vmin|vmax|ch|ex|fr|deg|rad|turn|ms|s)?\b/)
    if (numMatch && inBlock > 0) {
      pushToken(tokens, 'number', numMatch[0])
      i += numMatch[0].length
      continue
    }

    // Property names, functions, selectors
    const identMatch = code.slice(i).match(/^[A-Za-z_][A-Za-z0-9_-]*/)
    if (identMatch) {
      const word = identMatch[0]
      const after = i + word.length
      if (code[after] === '(') {
        pushToken(tokens, 'function', word)
      } else if (inBlock > 0) {
        let peek = after
        while (peek < code.length && (code[peek] === ' ' || code[peek] === '\t')) {
          peek += 1
        }
        if (code[peek] === ':') {
          pushToken(tokens, 'attr', word)
        } else {
          pushToken(tokens, 'plain', word)
        }
      } else {
        pushToken(tokens, 'tag', word)
      }
      i = after
      continue
    }

    if (/[.:;,()[\]]/.test(ch)) {
      pushToken(tokens, 'punctuation', ch)
      i += 1
      continue
    }

    pushToken(tokens, 'plain', ch)
    i += 1
  }

  return tokens
}

function tokenizeBash(code: string): CodeToken[] {
  const tokens: CodeToken[] = []
  let i = 0
  let expectCommand = true

  while (i < code.length) {
    const ch = code[i]

    if (ch === '\n') {
      pushToken(tokens, 'plain', ch)
      expectCommand = true
      i += 1
      continue
    }

    if (ch === ' ' || ch === '\t' || ch === '\r') {
      let end = i + 1
      while (
        end < code.length &&
        (code[end] === ' ' || code[end] === '\t' || code[end] === '\r')
      ) {
        end += 1
      }
      pushToken(tokens, 'plain', code.slice(i, end))
      i = end
      continue
    }

    if (ch === '#') {
      let end = code.indexOf('\n', i)
      if (end === -1) end = code.length
      pushToken(tokens, 'comment', code.slice(i, end))
      i = end
      continue
    }

    if (ch === '"' || ch === "'") {
      const end = readQuotedString(code, i, ch, false)
      pushToken(tokens, 'string', code.slice(i, end))
      expectCommand = false
      i = end
      continue
    }

    // Variables ($VAR, ${VAR})
    if (ch === '$') {
      const match = code.slice(i).match(/^\$(?:\{[^}]+\}|[A-Za-z_][A-Za-z0-9_]*|[0-9@#?*!-])/)
      if (match) {
        pushToken(tokens, 'attr', match[0])
        expectCommand = false
        i += match[0].length
        continue
      }
    }

    // Pipes & command chaining
    const opMatch = code.slice(i).match(/^(?:&&|\|\||>>|<<|[|;&><])/)
    if (opMatch) {
      pushToken(tokens, 'operator', opMatch[0])
      expectCommand = opMatch[0] === '&&' || opMatch[0] === '||' || opMatch[0] === '|' || opMatch[0] === ';'
      i += opMatch[0].length
      continue
    }

    // Flags (--flag, -f)
    if (ch === '-' && !expectCommand) {
      const match = code.slice(i).match(/^--?[A-Za-z0-9][A-Za-z0-9_-]*/)
      if (match) {
        pushToken(tokens, 'attr', match[0])
        i += match[0].length
        continue
      }
    }

    // Words / commands / arguments
    const wordMatch = code.slice(i).match(/^[^\s|;&><"'#$]+/)
    if (wordMatch) {
      const word = wordMatch[0]
      if (BASH_KEYWORDS.has(word)) {
        pushToken(tokens, 'keyword', word)
      } else if (expectCommand) {
        pushToken(tokens, 'function', word)
      } else {
        pushToken(tokens, 'plain', word)
      }
      expectCommand = false
      i += word.length
      continue
    }

    pushToken(tokens, 'plain', ch)
    i += 1
  }

  return tokens
}

function tokenizeMarkup(code: string, isSvelte: boolean): CodeToken[] {
  const tokens: CodeToken[] = []
  let i = 0

  while (i < code.length) {
    // HTML comment
    if (code.startsWith('<!--', i)) {
      const close = code.indexOf('-->', i + 4)
      const end = close === -1 ? code.length : close + 3
      pushToken(tokens, 'comment', code.slice(i, end))
      i = end
      continue
    }

    // Svelte mustache blocks / expressions
    if (isSvelte && code[i] === '{') {
      let depth = 1
      let end = i + 1
      while (end < code.length && depth > 0) {
        const ch = code[end]
        if (ch === '"' || ch === "'" || ch === '`') {
          end = readQuotedString(code, end, ch, ch === '`')
          continue
        }
        if (ch === '{') depth += 1
        else if (ch === '}') depth -= 1
        end += 1
      }
      const raw = code.slice(i, end)
      const inner = raw.slice(1, raw.endsWith('}') ? -1 : undefined)
      pushToken(tokens, 'punctuation', '{')
      const directiveMatch = inner.match(/^([#/:@][a-z]+)(\b[\s\S]*)$/)
      if (directiveMatch) {
        pushToken(tokens, 'keyword', directiveMatch[1])
        const restTokens = tokenizeCLike(directiveMatch[2], {
          keywords: TS_KEYWORDS,
          literals: TS_LITERALS,
          builtinTypes: TS_BUILTIN_TYPES,
          backtickStrings: true,
        })
        for (const t of restTokens) pushToken(tokens, t.type, t.value)
      } else {
        const exprTokens = tokenizeCLike(inner, {
          keywords: TS_KEYWORDS,
          literals: TS_LITERALS,
          builtinTypes: TS_BUILTIN_TYPES,
          backtickStrings: true,
        })
        for (const t of exprTokens) pushToken(tokens, t.type, t.value)
      }
      if (raw.endsWith('}')) pushToken(tokens, 'punctuation', '}')
      i = end
      continue
    }

    // Tags
    if (code[i] === '<' && /[A-Za-z/!]/.test(code[i + 1] ?? '')) {
      const isClosing = code[i + 1] === '/'
      pushToken(tokens, 'punctuation', isClosing ? '</' : '<')
      let cursor = i + (isClosing ? 2 : 1)

      const tagMatch = code.slice(cursor).match(/^[A-Za-z_][A-Za-z0-9:._-]*/)
      const tagName = tagMatch ? tagMatch[0] : ''
      if (tagName) {
        pushToken(
          tokens,
          isPascalCase(tagName) ? 'type' : 'tag',
          tagName,
        )
        cursor += tagName.length
      }

      // Attributes until `>` or `/>`
      while (cursor < code.length) {
        if (code.startsWith('/>', cursor)) {
          pushToken(tokens, 'punctuation', '/>')
          cursor += 2
          break
        }
        if (code[cursor] === '>') {
          pushToken(tokens, 'punctuation', '>')
          cursor += 1
          break
        }
        if (/\s/.test(code[cursor])) {
          let wsEnd = cursor + 1
          while (wsEnd < code.length && /\s/.test(code[wsEnd])) wsEnd += 1
          pushToken(tokens, 'plain', code.slice(cursor, wsEnd))
          cursor = wsEnd
          continue
        }
        if (code[cursor] === '=') {
          pushToken(tokens, 'operator', '=')
          cursor += 1
          continue
        }
        if (code[cursor] === '"' || code[cursor] === "'") {
          const strEnd = readQuotedString(code, cursor, code[cursor], false)
          pushToken(tokens, 'string', code.slice(cursor, strEnd))
          cursor = strEnd
          continue
        }
        if (isSvelte && code[cursor] === '{') {
          let depth = 1
          let exprEnd = cursor + 1
          while (exprEnd < code.length && depth > 0) {
            const ch = code[exprEnd]
            if (ch === '"' || ch === "'" || ch === '`') {
              exprEnd = readQuotedString(code, exprEnd, ch, ch === '`')
              continue
            }
            if (ch === '{') depth += 1
            else if (ch === '}') depth -= 1
            exprEnd += 1
          }
          const rawExpr = code.slice(cursor, exprEnd)
          const innerExpr = rawExpr.slice(1, rawExpr.endsWith('}') ? -1 : undefined)
          pushToken(tokens, 'punctuation', '{')
          const exprTokens = tokenizeCLike(innerExpr, {
            keywords: TS_KEYWORDS,
            literals: TS_LITERALS,
            builtinTypes: TS_BUILTIN_TYPES,
            backtickStrings: true,
          })
          for (const t of exprTokens) pushToken(tokens, t.type, t.value)
          if (rawExpr.endsWith('}')) pushToken(tokens, 'punctuation', '}')
          cursor = exprEnd
          continue
        }

        const attrMatch = code.slice(cursor).match(/^[^\s=/>"'{}]+/)
        if (attrMatch) {
          pushToken(tokens, 'attr', attrMatch[0])
          cursor += attrMatch[0].length
          continue
        }

        pushToken(tokens, 'plain', code[cursor])
        cursor += 1
      }

      i = cursor

      // Delegate embedded <script> or <style> contents
      if (!isClosing && (tagName === 'script' || tagName === 'style')) {
        const closeTag = `</${tagName}>`
        const closeIndex = code.indexOf(closeTag, i)
        const blockEnd = closeIndex === -1 ? code.length : closeIndex
        const innerCode = code.slice(i, blockEnd)
        const embeddedTokens =
          tagName === 'script'
            ? tokenizeCLike(innerCode, {
                keywords: TS_KEYWORDS,
                literals: TS_LITERALS,
                builtinTypes: TS_BUILTIN_TYPES,
                backtickStrings: true,
              })
            : tokenizeCss(innerCode)
        for (const t of embeddedTokens) pushToken(tokens, t.type, t.value)
        i = blockEnd
      }
      continue
    }

    // Plain text until next `<` or Svelte `{`
    let end = i + 1
    while (
      end < code.length &&
      code[end] !== '<' &&
      !(isSvelte && code[end] === '{')
    ) {
      end += 1
    }
    pushToken(tokens, 'plain', code.slice(i, end))
    i = end
  }

  return tokens
}

function tokenizeMarkdown(code: string): CodeToken[] {
  const lines = code.split('\n')
  const tokens: CodeToken[] = []

  for (let idx = 0; idx < lines.length; idx += 1) {
    if (idx > 0) pushToken(tokens, 'plain', '\n')
    const line = lines[idx]

    if (/^#{1,6}\s/.test(line)) {
      pushToken(tokens, 'keyword', line)
    } else if (/^\s*>/.test(line)) {
      pushToken(tokens, 'comment', line)
    } else if (/^\s*```/.test(line)) {
      pushToken(tokens, 'punctuation', line)
    } else {
      // Inline code spans
      let i = 0
      while (i < line.length) {
        if (line[i] === '`') {
          const end = line.indexOf('`', i + 1)
          if (end !== -1) {
            pushToken(tokens, 'string', line.slice(i, end + 1))
            i = end + 1
            continue
          }
        }
        pushToken(tokens, 'plain', line[i])
        i += 1
      }
    }
  }

  return tokens
}

function tokenizeDiff(code: string): CodeToken[] {
  const lines = code.split('\n')
  const tokens: CodeToken[] = []

  for (let idx = 0; idx < lines.length; idx += 1) {
    if (idx > 0) pushToken(tokens, 'plain', '\n')
    const line = lines[idx]

    if (line.startsWith('@@')) {
      pushToken(tokens, 'keyword', line)
    } else if (line.startsWith('+++') || line.startsWith('---')) {
      pushToken(tokens, 'comment', line)
    } else if (line.startsWith('+')) {
      pushToken(tokens, 'inserted', line)
    } else if (line.startsWith('-')) {
      pushToken(tokens, 'deleted', line)
    } else {
      pushToken(tokens, 'plain', line)
    }
  }

  return tokens
}

export function highlightCode(
  code: string,
  language?: string,
  filename?: string,
): CodeToken[][] {
  const normalized = code.replace(/\r\n/g, '\n').replace(/\n$/, '')
  const canonical = resolveCodeLanguage(language, filename)

  if (!canonical) {
    return normalized
      .split('\n')
      .map((line) => (line ? [{ type: 'plain', value: line }] : []))
  }

  let flat: CodeToken[]
  switch (canonical) {
    case 'ts':
      flat = tokenizeCLike(normalized, {
        keywords: TS_KEYWORDS,
        literals: TS_LITERALS,
        builtinTypes: TS_BUILTIN_TYPES,
        backtickStrings: true,
        decorators: true,
      })
      break
    case 'svelte':
      flat = tokenizeMarkup(normalized, true)
      break
    case 'html':
      flat = tokenizeMarkup(normalized, false)
      break
    case 'css':
      flat = tokenizeCss(normalized)
      break
    case 'json':
      flat = tokenizeJson(normalized)
      break
    case 'bash':
      flat = tokenizeBash(normalized)
      break
    case 'python':
      flat = tokenizeCLike(normalized, {
        keywords: PYTHON_KEYWORDS,
        literals: PYTHON_LITERALS,
        builtinTypes: new Set(),
        hashComments: true,
        decorators: true,
      })
      break
    case 'rust':
      flat = tokenizeCLike(normalized, {
        keywords: RUST_KEYWORDS,
        literals: RUST_LITERALS,
        builtinTypes: RUST_BUILTIN_TYPES,
      })
      break
    case 'go':
      flat = tokenizeCLike(normalized, {
        keywords: GO_KEYWORDS,
        literals: GO_LITERALS,
        builtinTypes: GO_BUILTIN_TYPES,
        backtickStrings: true,
      })
      break
    case 'markdown':
      flat = tokenizeMarkdown(normalized)
      break
    case 'diff':
      flat = tokenizeDiff(normalized)
      break
  }

  return splitTokensByLine(flat)
}
