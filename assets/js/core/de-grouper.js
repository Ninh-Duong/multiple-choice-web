/**
 * Build a hierarchical group tree from exam titles separated by ` – ` (or ` - `).
 * @param {Array<{title: string, id: string}>} danhSachDe
 * @returns {{ children: Map<string, any>, items: Array<{de: any, label: string}>, count: number }}
 */
export function buildExamTree(danhSachDe) {
    const root = { name: '', children: new Map(), items: [], count: 0 };

    for (const de of danhSachDe) {
        const parts = String(de.title || '').split(/\s+[–-]\s+/).map(s => s.trim()).filter(Boolean);
        const label = parts.length > 0 ? parts.pop() : de.title;
        let node = root;
        for (const groupName of parts) {
            if (!node.children.has(groupName)) {
                node.children.set(groupName, { name: groupName, children: new Map(), items: [], count: 0 });
            }
            node = node.children.get(groupName);
        }
        node.items.push({ de, label });
    }

    const countNode = (node) => {
        let total = node.items.length;
        for (const child of node.children.values()) total += countNode(child);
        node.count = total;
        return total;
    };
    countNode(root);
    return root;
}
