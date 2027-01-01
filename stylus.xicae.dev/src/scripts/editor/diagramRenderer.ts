interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function parseDiagramEdges(source: string): { nodes: string[]; edges: DiagramEdge[] } {
  const nodes: string[] = [];
  const edges: DiagramEdge[] = [];
  const addNode = (name: string) => {
    const clean = name.trim();
    if (clean && !nodes.includes(clean)) nodes.push(clean);
    return clean;
  };

  for (const rawLine of (source || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('//') || line.startsWith('%%') || /^(flowchart|graph)\s/i.test(line)) {
      continue;
    }

    const parts = line.split(/\s*(?:-->|->)\s*/);
    if (parts.length < 2) {
      addNode(line);
      continue;
    }

    for (let i = 0; i < parts.length - 1; i++) {
      let fromRaw = parts[i];
      let toAndLabel = parts[i + 1];
      let label: string | undefined;

      if (i === parts.length - 2 && toAndLabel.includes(':')) {
        const colonIdx = toAndLabel.indexOf(':');
        label = toAndLabel.slice(colonIdx + 1).trim();
        toAndLabel = toAndLabel.slice(0, colonIdx).trim();
      }
      const from = addNode(fromRaw);
      const to = addNode(toAndLabel);
      if (from && to) edges.push({ from, to, label });
    }
  }

  return { nodes, edges };
}

export function renderDiagramSvg(source: string): string {
  const { nodes, edges } = parseDiagramEdges(source);
  if (nodes.length === 0) {
    return `<div class="text-xs font-mono py-4 text-center" style="color: var(--stylus-ink-muted);">Type steps like: Draft -&gt; Review -&gt; Ship</div>`;
  }

  // Topological level assignment for left-to-right flow layout
  const level = new Map<string, number>();
  nodes.forEach((n) => level.set(n, 0));
  for (let pass = 0; pass < nodes.length; pass++) {
    for (const e of edges) {
      const nextLvl = Math.min((level.get(e.from) || 0) + 1, 8);
      if (nextLvl > (level.get(e.to) || 0)) level.set(e.to, nextLvl);
    }
  }

  const columns = new Map<number, string[]>();
  nodes.forEach((n) => {
    const col = level.get(n) || 0;
    if (!columns.has(col)) columns.set(col, []);
    columns.get(col)!.push(n);
  });

  const colCount = Math.max(...Array.from(columns.keys()), 0) + 1;
  const maxRows = Math.max(...Array.from(columns.values()).map((c) => c.length), 1);

  const boxW = 148;
  const boxH = 44;
  const gapX = 56;
  const gapY = 24;
  const pad = 20;

  const width = Math.max(320, pad * 2 + colCount * boxW + Math.max(0, colCount - 1) * gapX);
  const height = Math.max(96, pad * 2 + maxRows * boxH + Math.max(0, maxRows - 1) * gapY);

  const coords = new Map<string, { x: number; y: number }>();
  columns.forEach((colNodes, cIdx) => {
    const totalColH = colNodes.length * boxH + (colNodes.length - 1) * gapY;
    const startY = (height - totalColH) / 2;
    colNodes.forEach((name, rIdx) => {
      coords.set(name, {
        x: pad + cIdx * (boxW + gapX),
        y: startY + rIdx * (boxH + gapY),
      });
    });
  });

  const edgeSvg = edges
    .map((e) => {
      const a = coords.get(e.from);
      const b = coords.get(e.to);
      if (!a || !b) return '';
      const x1 = a.x + boxW;
      const y1 = a.y + boxH / 2;
      const x2 = b.x;
      const y2 = b.y + boxH / 2;
      const cx = (x1 + x2) / 2;
      const d = `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
      const labelEl = e.label
        ? `<text x="${cx}" y="${(y1 + y2) / 2 - 6}" fill="#d97706" font-size="10" font-family="monospace" text-anchor="middle">${escapeXml(e.label.slice(0, 18))}</text>`
        : '';
      return `<path d="${d}" fill="none" stroke="rgba(217,119,6,0.75)" stroke-width="1.8" marker-end="url(#stylusArrow)" />${labelEl}`;
    })
    .join('');

  const nodeSvg = nodes
    .map((n) => {
      const p = coords.get(n)!;
      const label = n.length > 18 ? n.slice(0, 17) + '…' : n;
      return `
        <g>
          <rect x="${p.x}" y="${p.y}" width="${boxW}" height="${boxH}" rx="10" fill="#111114" stroke="rgba(235,227,213,0.22)" stroke-width="1.2" />
          <text x="${p.x + boxW / 2}" y="${p.y + boxH / 2 + 4}" fill="#ebe3d5" font-size="12" font-weight="600" font-family="system-ui, sans-serif" text-anchor="middle">${escapeXml(label)}</text>
        </g>
      `;
    })
    .join('');

  return `<svg viewBox="0 0 ${width} ${height}" class="w-full h-auto max-h-72 mx-auto select-none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="stylusArrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
        <path d="M0,0 L0,6 L7,3 z" fill="#d97706" />
      </marker>
    </defs>
    ${edgeSvg}
    ${nodeSvg}
  </svg>`;
}
