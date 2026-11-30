import { appState } from './app-state.js';
import { taiDanhSachDeTuManifest, taiNoiDungDe } from '../services/de-service.js';
import { buildExamTree } from '../core/de-grouper.js';
import { byId, all, hide, show } from '../ui/dom.js';
import { hienThiCauHoi } from './quiz-render.js';
import { hashPassword } from '../core/crypto.js';

export async function khoiTaoDanhSachDe() {
    appState.danhSachDe = await taiDanhSachDeTuManifest();
    taoNutChonDe();
    if (appState.danhSachDe.length > 0) taiDeThi(appState.danhSachDe[0]);
}

function createExamButton(de, label) {
    const btn = document.createElement('button');
    const isActive = appState.currentDeInfo?.id === de.id;
    btn.type = 'button';
    btn.className = `px-4 py-2 rounded-full text-sm font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${isActive ? 'exam-btn-active' : 'bg-white border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-400'}`;
    btn.textContent = label;
    btn.addEventListener('click', () => taiDeThi(de));
    return btn;
}

function renderGroupNode(node, depth, forceOpen) {
    const frag = document.createDocumentFragment();
    const activeId = appState.currentDeInfo?.id;

    for (const child of node.children.values()) {
        const details = document.createElement('details');
        details.className = `exam-group rounded-xl border ${depth === 0 ? 'border-gray-200 bg-gray-50/70' : 'border-gray-200/80 bg-white'}`;
        if (forceOpen || containsExam(child, activeId)) details.open = true;

        const summary = document.createElement('summary');
        summary.className = 'flex items-center justify-between gap-2 px-4 py-2.5 cursor-pointer select-none rounded-xl hover:bg-gray-100/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';
        summary.innerHTML = `
            <span class="flex items-center gap-2 font-semibold ${depth === 0 ? 'text-gray-800 text-sm' : 'text-gray-700 text-sm'}">
                <svg class="exam-group-chevron w-4 h-4 text-gray-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
                <span></span>
            </span>
            <span class="px-2 py-0.5 text-xs font-bold rounded-full bg-blue-100 text-blue-700 shrink-0">(${child.count})</span>
        `;
        summary.querySelector('span > span').textContent = child.name;

        const body = document.createElement('div');
        body.className = 'px-3 pb-3 pt-1 space-y-2';

        if (child.children.size > 0) {
            body.appendChild(renderGroupNode(child, depth + 1, forceOpen));
        }
        if (child.items.length > 0) {
            const list = document.createElement('div');
            list.className = 'flex flex-wrap gap-2 pt-1';
            child.items.forEach(({ de, label }) => list.appendChild(createExamButton(de, label)));
            body.appendChild(list);
        }

        details.append(summary, body);
        frag.appendChild(details);
    }

    if (node.items.length > 0 && depth === 0) {
        const list = document.createElement('div');
        list.className = 'flex flex-wrap gap-2 pt-1';
        node.items.forEach(({ de, label }) => list.appendChild(createExamButton(de, label)));
        frag.appendChild(list);
    }
    return frag;
}

function containsExam(node, examId) {
    if (!examId) return false;
    if (node.items.some(i => i.de.id === examId)) return true;
    for (const child of node.children.values()) {
        if (containsExam(child, examId)) return true;
    }
    return false;
}

export function taoNutChonDe() {
    const container = byId('btn-container');
    container.innerHTML = '';
    const query = (byId('exam-search')?.value || '').trim().toLowerCase();
    const list = query
        ? appState.danhSachDe.filter(de => de.title.toLowerCase().includes(query))
        : appState.danhSachDe;

    if (list.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'text-sm text-gray-500 text-center py-4';
        empty.textContent = 'Không tìm thấy đề thi phù hợp.';
        container.appendChild(empty);
        return;
    }

    const tree = buildExamTree(list);
    container.appendChild(renderGroupNode(tree, 0, Boolean(query)));
}

/** @param {{title:string,fileUrl:string,id:string,passHash:string|null}} de */
export async function taiDeThi(de) {
    if (appState.isLoading) return;
    appState.isLoading = true;

    // Check password if configured
    if (de.passHash) {
        const entered = prompt(`Nhập mật khẩu để làm đề thi "${de.title}":`);
        if (entered === null || entered.trim() === '') {
            alert('Bạn đã huỷ nhập mật khẩu. Quay lại đề thi mặc định.');
            appState.isLoading = false;
            const demoDe = appState.danhSachDe[0];
            if (demoDe && demoDe.id !== de.id) {
                taiDeThi(demoDe);
            }
            return;
        }

        const hashed = await hashPassword(entered);
        if (hashed !== de.passHash) {
            alert('Mật khẩu đề thi không chính xác! Quay lại đề thi mặc định.');
            appState.isLoading = false;
            const demoDe = appState.danhSachDe[0];
            if (demoDe && demoDe.id !== de.id) {
                taiDeThi(demoDe);
            }
            return;
        }
    }

    appState.currentDeInfo = de;
    taoNutChonDe();
    hide(byId('quiz-area'));
    hide(byId('result-area'));
    hide(byId('history-area'));
    hide(byId('document-area'));
    show(byId('submit-btn'));
    all('#btn-container button').forEach(b => b.disabled = true);

    const msgBox = byId('message-box');
    show(msgBox);
    msgBox.classList.remove('text-red-600', 'bg-red-50', 'border-red-200');
    msgBox.classList.add('text-gray-600', 'bg-transparent', 'border-transparent');
    byId('message-text').innerText = `Đang tải ${de.title}...`;
    show(byId('loading-spinner'));

    try {
        const { title, questions } = await taiNoiDungDe(de);
        appState.duLieuHienTai = questions;
        appState.startedAt = Date.now();
        hienThiCauHoi(title);
        hide(msgBox);
        show(byId('quiz-area'));
    } catch (error) {
        byId('message-text').innerText = `Lỗi: ${error.message}`;
        msgBox.classList.remove('text-gray-600', 'bg-transparent', 'border-transparent');
        msgBox.classList.add('text-red-600', 'bg-red-50', 'border-red-200');
    } finally {
        hide(byId('loading-spinner'));
        all('#btn-container button').forEach(b => b.disabled = false);
        appState.isLoading = false;
    }
}
