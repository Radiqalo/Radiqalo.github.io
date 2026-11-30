interface MdastNode {
  type?: string;
  lang?: string | null;
  value?: string;
  children?: MdastNode[];
  data?: Record<string, unknown>;
}

function visitTree(node: MdastNode, parent?: MdastNode, index?: number): void {
  if (
    node.type === 'code' &&
    node.lang?.trim().toLowerCase() === 'mermaid' &&
    parent?.children &&
    typeof index === 'number'
  ) {
    const raw = node.value ?? '';
    parent.children[index] = {
      type: 'paragraph',
      data: {
        hName: 'div',
        hProperties: {
          className: ['m3-mermaid'],
          'data-mermaid': '',
          'data-mermaid-code': raw,
        },
      },
      children: [{ type: 'text', value: raw }],
    };
    return;
  }

  if (Array.isArray(node.children)) {
    for (let i = 0; i < node.children.length; i++) {
      visitTree(node.children[i], node, i);
    }
  }
}

/** Remark plugin converting fenced ```mermaid code blocks into M3-styled Mermaid containers. */
export default function remarkMermaid() {
  return (tree: unknown) => {
    if (tree && typeof tree === 'object') {
      visitTree(tree as MdastNode);
    }
  };
}
