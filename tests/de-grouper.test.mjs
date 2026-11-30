import assert from 'node:assert/strict';
import { buildExamTree } from '../assets/js/core/de-grouper.js';

const tree = buildExamTree([
    { id: '1', title: 'Đề kiểm tra – Số 1' },
    { id: '2', title: 'Đề kiểm tra – Số 2' },
    { id: '3', title: 'Trắc nghiệm Công chứng viên – Mới nhất 2027 – Đề 39' },
    { id: '4', title: 'Trắc nghiệm Công chứng viên – Bộ 2026 – Đề 01' },
    { id: '5', title: 'Đề lẻ không phân nhóm' }
]);

assert.equal(tree.count, 5);
assert.equal(tree.items.length, 1);
assert.equal(tree.items[0].label, 'Đề lẻ không phân nhóm');

const kiemTra = tree.children.get('Đề kiểm tra');
assert.equal(kiemTra.count, 2);
assert.deepEqual(kiemTra.items.map(i => i.label), ['Số 1', 'Số 2']);

const ccv = tree.children.get('Trắc nghiệm Công chứng viên');
assert.equal(ccv.count, 2);
assert.equal(ccv.children.get('Mới nhất 2027').count, 1);
assert.equal(ccv.children.get('Bộ 2026').count, 1);

console.log('de-grouper tests passed');
