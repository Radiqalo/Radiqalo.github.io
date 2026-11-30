interface HastText {
  type: 'text';
  value: string;
}

interface HastElement {
  type: 'element';
  tagName: string;
  properties: Record<string, unknown>;
  children: Array<HastElement | HastText>;
}

interface TransformerContext {
  meta: Record<string | symbol, unknown>;
  options: {
    lang?: string;
    meta?: {
      __raw?: string;
    };
  };
  addClassToHast: (node: HastElement, className: string | string[]) => HastElement;
}

type LineKind = 'highlight' | 'add' | 'remove';

interface ParsedMeta {
  title?: string;
  highlightedLines: Set<number>;
  collapse?: 'always' | 'never';
}

const LINE_MARKERS_KEY = Symbol('m3LineMarkers');
const INLINE_MARKER_RE = /\s*(?:\/\/|#|--|\/\*|<!--)\s*\[!code\s+(\+\+|--|highlight)\]\s*(?:\*\/|-->)?\s*$/;

function parseLineRangeToken(token: string, target: Set<number>): void {
  const parts = token.split(',');
  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (!part) continue;
    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(part);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      const [lo, hi] = start <= end ? [start, end] : [end, start];
      for (let n = lo; n <= hi; n++) {
        target.add(n);
      }
      continue;
    }
    const single = Number(part);
    if (Number.isInteger(single) && single > 0) {
      target.add(single);
    }
  }
}

function parseCodeMeta(rawMeta = ''): ParsedMeta {
  const highlightedLines = new Set<number>();
  let title: string | undefined;
  let collapse: 'always' | 'never' | undefined;

  const titleMatch = /(?:^|\s)(?:title|file)=(?:"([^"]+)"|'([^']+)'|(\S+))/i.exec(rawMeta);
  if (titleMatch) {
    title = (titleMatch[1] ?? titleMatch[2] ?? titleMatch[3] ?? '').trim() || undefined;
  }

  for (const match of rawMeta.matchAll(/\{([\d,\s-]+)\}/g)) {
    parseLineRangeToken(match[1], highlightedLines);
  }

  if (/(?:^|\s)no-collapse(?:\s|$)/i.test(rawMeta)) {
    collapse = 'never';
  } else if (/(?:^|\s)collapse(?:\s|$)/i.test(rawMeta)) {
    collapse = 'always';
  }

  return { title, highlightedLines, collapse };
}

function extractLineText(node: HastElement): string {
  let out = '';
  for (const child of node.children) {
    if (child.type === 'text') {
      out += child.value;
    } else if (child.type === 'element') {
      out += extractLineText(child);
    }
  }
  return out;
}

/** Shiki transformer supporting `title="..."`, `{1,3-5}` line highlights, diff markers, and collapse hints. */
export default function shikiCodeEnhancements() {
  return {
    name: 'm3-code-enhancements',
    preprocess(this: TransformerContext, code: string) {
      const markers = new Map<number, LineKind>();
      const lines = code.split(/\r?\n/);
      let modified = false;

      const cleaned = lines.map((line, index) => {
        const match = INLINE_MARKER_RE.exec(line);
        if (!match) return line;
        modified = true;
        const marker = match[1];
        const kind: LineKind =
          marker === '++' ? 'add' : marker === '--' ? 'remove' : 'highlight';
        markers.set(index + 1, kind);
        return line.slice(0, match.index);
      });

      this.meta[LINE_MARKERS_KEY] = markers;
      return modified ? cleaned.join('\n') : undefined;
    },
    pre(this: TransformerContext, node: HastElement) {
      if (node.tagName !== 'pre') return;
      const parsed = parseCodeMeta(this.options.meta?.__raw);
      if (parsed.title) {
        node.properties['data-title'] = parsed.title;
      }
      if (parsed.collapse === 'always') {
        node.properties['data-collapse'] = 'true';
      } else if (parsed.collapse === 'never') {
        node.properties['data-collapse'] = 'false';
      }
    },
    line(this: TransformerContext, node: HastElement, lineNumber: number) {
      const parsed = parseCodeMeta(this.options.meta?.__raw);
      const markers = this.meta[LINE_MARKERS_KEY] as Map<number, LineKind> | undefined;
      const inlineKind = markers?.get(lineNumber);

      if (parsed.highlightedLines.has(lineNumber) || inlineKind === 'highlight') {
        this.addClassToHast(node, 'is-highlighted');
      }

      if (inlineKind === 'add') {
        this.addClassToHast(node, ['diff', 'add']);
        return;
      }
      if (inlineKind === 'remove') {
        this.addClassToHast(node, ['diff', 'remove']);
        return;
      }

      if (this.options.lang?.toLowerCase() === 'diff') {
        const text = extractLineText(node);
        if (text.startsWith('+') && !text.startsWith('+++')) {
          this.addClassToHast(node, ['diff', 'add']);
        } else if (text.startsWith('-') && !text.startsWith('---')) {
          this.addClassToHast(node, ['diff', 'remove']);
        }
      }
    },
  };
}
