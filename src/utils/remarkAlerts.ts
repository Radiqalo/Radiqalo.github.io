interface MdastNode {
  type?: string;
  value?: string;
  children?: MdastNode[];
  data?: Record<string, unknown>;
}

type AlertType = 'note' | 'tip' | 'important' | 'warning' | 'caution';

interface AlertMeta {
  label: string;
  path: string;
}

const ALERT_META: Record<AlertType, AlertMeta> = {
  note: {
    label: 'Note',
    path: 'M504.5-288.63q8.5-8.62 8.5-21.37v-180q0-12.75-8.68-21.38-8.67-8.62-21.5-8.62-12.82 0-21.32 8.62-8.5 8.63-8.5 21.38v180q0 12.75 8.68 21.37 8.67 8.63 21.5 8.63 12.82 0 21.32-8.63Zm-1-314.57q9.5-9.2 9.5-22.8 0-14.45-9.48-24.22-9.48-9.78-23.5-9.78t-23.52 9.78Q447-640.45 447-626q0 13.6 9.48 22.8 9.48 9.2 23.5 9.2t23.52-9.2ZM480.27-80q-82.74 0-155.5-31.5Q252-143 197.5-197.5t-86-127.34Q80-397.68 80-480.5t31.5-155.66Q143-709 197.5-763t127.34-85.5Q397.68-880 480.5-880t155.66 31.5Q709-817 763-763t85.5 127Q880-563 880-480.27q0 82.74-31.5 155.5Q817-252 763-197.68q-54 54.31-127 86Q563-80 480.27-80Zm.23-60Q622-140 721-239.5t99-241Q820-622 721.19-721T480-820q-141 0-240.5 98.81T140-480q0 141 99.5 240.5t241 99.5Zm-.5-340Z',
  },
  tip: {
    label: 'Tip',
    path: 'M422.5-103.5Q399-127 399-161h162q0 34-23.5 57.5T480-80q-34 0-57.5-23.5ZM348-223q-13 0-21.5-8.5T318-253q0-13 8.5-21.5T348-283h264q13 0 21.5 8.5T642-253q0 13-8.5 21.5T612-223H348Zm-25-121q-66-43-104.5-107.5T180-597q0-122 89-211t211-89q122 0 211 89t89 211q0 81-38 145.5T637-344H323Zm22-60h271q48-32 76-83t28-110q0-99-70.5-169.5T480-837q-99 0-169.5 70.5T240-597q0 59 28 110t77 83Zm135 0Z',
  },
  important: {
    label: 'Important',
    path: 'M479.91-120q-28.91 0-49.41-20.59-20.5-20.59-20.5-49.5t20.59-49.41q20.59-20.5 49.5-20.5t49.41 20.59q20.5 20.59 20.5 49.5t-20.59 49.41q-20.59 20.5-49.5 20.5Zm0-240q-28.91 0-49.41-20.56Q410-401.13 410-430v-340q0-28.88 20.59-49.44t49.5-20.56q28.91 0 49.41 20.56Q550-798.88 550-770v340q0 28.87-20.59 49.44Q508.82-360 479.91-360Z',
  },
  warning: {
    label: 'Warning',
    path: 'M92-120q-9 0-15.5-4T66-135q-4-7-4.5-14.5T66-165l388-670q5-8 11.5-11.5T480-850q8 0 14.5 3.5T506-835l388 670q5 8 4.5 15.5T894-135q-4 7-10.5 11t-15.5 4H92Zm52-60h672L480-760 144-180Zm361.5-65.5Q514-254 514-267t-8.5-21.5Q497-297 484-297t-21.5 8.5Q454-280 454-267t8.5 21.5Q471-237 484-237t21.5-8.5Zm0-111Q514-365 514-378v-164q0-13-8.5-21.5T484-572q-13 0-21.5 8.5T454-542v164q0 13 8.5 21.5T484-348q13 0 21.5-8.5ZM480-470Z',
  },
  caution: {
    label: 'Caution',
    path: 'M480-281q14 0 24.5-10.5T515-316q0-14-10.5-24.5T480-351q-14 0-24.5 10.5T445-316q0 14 10.5 24.5T480-281Zm21.5-152.5Q510-442 510-455v-203q0-13-8.5-21.5T480-688q-13 0-21.5 8.5T450-658v203q0 13 8.5 21.5T480-425q13 0 21.5-8.5ZM355-120q-12 0-23.5-5T312-138L138-312q-8-8-13-19.5t-5-23.5v-250q0-12 5-23.5t13-19.5l174-174q8-8 19.5-13t23.5-5h250q12 0 23.5 5t19.5 13l174 174q8 8 13 19.5t5 23.5v250q0 12-5 23.5T822-312L648-138q-8 8-19.5 13t-23.5 5H355Zm0-60h250l175-175v-250L605-780H355L180-605v250l175 175Zm125-300Z',
  },
};

const ALERT_RE = /^[ \t]*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:[ \t]+([^\r\n]+))?(?:\r?\n|$)/i;

function buildHeaderNode(type: AlertType, title: string): MdastNode {
  const meta = ALERT_META[type];
  return {
    type: 'paragraph',
    data: {
      hName: 'div',
      hProperties: { className: ['m3-alert__header'] },
    },
    children: [
      {
        type: 'paragraph',
        data: {
          hName: 'span',
          hProperties: {
            className: ['m3-alert__icon'],
            'aria-hidden': 'true',
          },
        },
        children: [
          {
            type: 'paragraph',
            data: {
              hName: 'svg',
              hProperties: {
                xmlns: 'http://www.w3.org/2000/svg',
                width: '18',
                height: '18',
                viewBox: '0 -960 960 960',
                fill: 'currentColor',
                'aria-hidden': 'true',
              },
            },
            children: [
              {
                type: 'paragraph',
                data: {
                  hName: 'path',
                  hProperties: { d: meta.path },
                },
                children: [],
              },
            ],
          },
        ],
      },
      {
        type: 'paragraph',
        data: {
          hName: 'span',
          hProperties: { className: ['m3-alert__title'] },
        },
        children: [{ type: 'text', value: title }],
      },
    ],
  };
}

function transformAlertBlockquote(node: MdastNode): MdastNode | null {
  if (node.type !== 'blockquote' || !Array.isArray(node.children) || node.children.length === 0) {
    return null;
  }

  const firstPara = node.children[0];
  if (firstPara?.type !== 'paragraph' || !Array.isArray(firstPara.children) || firstPara.children.length === 0) {
    return null;
  }

  const firstInline = firstPara.children[0];
  if (firstInline?.type !== 'text' || typeof firstInline.value !== 'string') {
    return null;
  }

  const match = ALERT_RE.exec(firstInline.value);
  if (!match) return null;

  const type = match[1].toLowerCase() as AlertType;
  const customTitle = match[2]?.trim();
  const title = customTitle || ALERT_META[type].label;

  const remainingText = firstInline.value.slice(match[0].length);
  const nextFirstChildren = [...firstPara.children];
  if (remainingText.length > 0) {
    nextFirstChildren[0] = { ...firstInline, value: remainingText };
  } else {
    nextFirstChildren.shift();
    if (nextFirstChildren[0]?.type === 'break') {
      nextFirstChildren.shift();
    }
  }

  const bodyChildren = [...node.children];
  if (nextFirstChildren.length > 0) {
    bodyChildren[0] = { ...firstPara, children: nextFirstChildren };
  } else {
    bodyChildren.shift();
  }

  for (let i = 0; i < bodyChildren.length; i++) {
    visitTree(bodyChildren[i], bodyChildren, i);
  }

  return {
    type: 'blockquote',
    data: {
      hName: 'aside',
      hProperties: {
        className: ['m3-alert', `m3-alert--${type}`],
      },
    },
    children: [
      buildHeaderNode(type, title),
      {
        type: 'blockquote',
        data: {
          hName: 'div',
          hProperties: { className: ['m3-alert__body'] },
        },
        children: bodyChildren,
      },
    ],
  };
}

function visitTree(node: MdastNode, siblings?: MdastNode[], index?: number): void {
  if (siblings && typeof index === 'number') {
    const alertNode = transformAlertBlockquote(node);
    if (alertNode) {
      siblings[index] = alertNode;
      return;
    }
  }

  if (Array.isArray(node.children)) {
    for (let i = 0; i < node.children.length; i++) {
      visitTree(node.children[i], node.children, i);
    }
  }
}

/** Remark plugin transforming GitHub Alerts (`> [!NOTE]` etc.) into M3-styled callout blocks. */
export default function remarkAlerts() {
  return (tree: unknown) => {
    if (tree && typeof tree === 'object') {
      visitTree(tree as MdastNode);
    }
  };
}
