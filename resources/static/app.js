const API_BASE = 'http://localhost:8080/api/public';
let isAdminMode = false;
let adminToken = null; // Biến lưu trữ Token bảo mật

// Helper Function: Gắn tự động Token vào header khi gọi API
async function authFetch(url, options = {}) {
    if (!options.headers) options.headers = {};
    options.headers['Content-Type'] = 'application/json';
    if (adminToken) options.headers['X-Admin-Token'] = adminToken;
    return fetch(url, options);
}

// ==========================================
// 1. RENDER DỮ LIỆU & QUẢN LÝ UI ADMIN
// ==========================================
async function loadPortfolioData() {
    try {
        const profileRes = await fetch(`${API_BASE}/profile`);
        if (profileRes.ok) {
            const profile = await profileRes.json();
            document.getElementById('profile-avatar').src = profile.avatarUrl || 'https://via.placeholder.com/150';
            document.getElementById('profile-education').innerText = profile.educationInfo || '';
            document.getElementById('profile-name').innerText = profile.fullName || '';
            document.getElementById('profile-title').innerText = profile.title || '';
            document.getElementById('profile-summary').innerText = profile.summary || '';
            document.getElementById('profile-email').innerText = profile.email ? `Email: ${profile.email}` : '';
        }

        const tabsRes = await fetch(`${API_BASE}/tabs`);
        if (tabsRes.ok) {
            const tabs = await tabsRes.json();
            const tabsContainer = document.getElementById('tabs-container');
            const contentContainer = document.getElementById('content-container');

            tabsContainer.innerHTML = '';
            contentContainer.innerHTML = '';

            tabs.forEach((tab) => {
                const tabWrap = document.createElement('div');
                tabWrap.className = 'tab-wrap';
                tabWrap.style.display = 'flex'; tabWrap.style.alignItems = 'center'; tabWrap.style.gap = '5px';

                const btn = document.createElement('button');
                btn.className = 'tab-btn';
                btn.dataset.id = tab.id;
                btn.onmousedown = () => switchTab('db', tab.id);
                btn.innerHTML = `<span class="editable-item tab-name-text" data-field="tabName">${tab.tabName}</span>`;

                tabWrap.appendChild(btn);
                tabWrap.insertAdjacentHTML('beforeend', `<span class="admin-control admin-action-btn" title="Xóa Tab này" onclick="deleteTabDOM(this)">❌</span>`);
                tabsContainer.appendChild(tabWrap);

                const tabPane = document.createElement('div');
                tabPane.className = 'tab-pane';
                tabPane.id = `tab-pane-${tab.id}`;
                tabPane.style.display = 'none';

                if (tab.sections && tab.sections.length > 0) {
                    tab.sections.forEach(section => {
                        let sectionHtml = `
                            <div class="section-block">
                                <div class="section-header">
                                    <h3 class="section-title editable-item" data-type="section" data-id="${section.id}">${section.sectionTitle}</h3>
                                </div>`;

                        if (section.contents && section.contents.length > 0) {
                            section.contents.forEach(item => {
                                sectionHtml += `
                                    <div class="content-item" data-id="${item.id}">
                                        <span class="admin-control admin-action-btn delete-content-btn" title="Xóa nội dung này" onclick="deleteContentDOM(this)">❌</span>
                                        <h4 class="editable-item" data-field="title">${item.title || 'Tiêu đề mới'}</h4>
                                        <div class="subtitle editable-item" data-field="subtitle">${item.subtitle || 'Thời gian/Vị trí'}</div>
                                        <p class="editable-item" data-field="description">${item.description || 'Mô tả chi tiết nội dung...'}</p>
                                    </div>`;
                            });
                        }
                        sectionHtml += `<button class="admin-control add-content-btn" onclick="addNewContentDOM(this)">➕ Thêm Nội Dung</button>`;
                        sectionHtml += `</div>`;
                        tabPane.innerHTML += sectionHtml;
                    });
                }
                contentContainer.appendChild(tabPane);
            });

            if (tabs.length > 0) switchTab('db', tabs[0].id);
            applyAdminUIState();
        }
    } catch (error) { console.error('Lỗi API:', error); }
}

window.switchTab = function(type, id) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (type === 'db' && btn.dataset.id == id) btn.classList.add('active');
        if (type === 'temp' && btn.dataset.tempId == id) btn.classList.add('active');
    });
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.style.display = 'none';
        if (type === 'db' && pane.id === `tab-pane-${id}`) pane.style.display = 'block';
        if (type === 'temp' && pane.id === `tab-pane-temp-${id}`) pane.style.display = 'block';
    });
}
loadPortfolioData();

// ==========================================
// 2. XỬ LÝ QUẢN TRỊ VIÊN VÀ BẮT PHÍM TẮT
// ==========================================
let keysPressed = [];
const secretCode = ['P', 'H', 'B', 'P'];
const adminModal = document.getElementById('admin-modal');
const cropModal = document.getElementById('crop-modal');

function clearAdminInputs() {
    document.getElementById('admin-username').value = '';
    document.getElementById('admin-password').value = '';
}

function applyAdminUIState() {
    document.querySelectorAll('.editable-item').forEach(el => {
        if (isAdminMode) el.setAttribute('contenteditable', 'true');
        else el.removeAttribute('contenteditable');
    });
    document.querySelectorAll('.admin-control').forEach(el => {
        if (isAdminMode) {
            if (el.id === 'admin-floating-panel') el.style.display = 'flex';
            else if (el.tagName === 'SPAN') el.style.display = 'inline-block';
            else el.style.display = 'block';
        } else {
            el.style.display = 'none';
        }
    });
}

document.addEventListener('keydown', (e) => {
    if (!cropModal.classList.contains('hidden')) {
        if (e.key === 'Enter') { e.preventDefault(); document.getElementById('btn-crop-save').click(); }
        if (e.key === 'Escape') { e.preventDefault(); document.getElementById('btn-crop-cancel').click(); }
        return;
    }

    if (!adminModal.classList.contains('hidden')) {
        if (e.key === 'Enter') { e.preventDefault(); document.getElementById('login-btn').click(); }
        if (e.key === 'Escape') { e.preventDefault(); document.getElementById('close-modal-btn').click(); }
        return;
    }

    if (e.shiftKey && e.key.toUpperCase() !== "SHIFT") {
        keysPressed.push(e.key.toUpperCase());
        keysPressed = keysPressed.slice(-secretCode.length);
        if (JSON.stringify(keysPressed) === JSON.stringify(secretCode)) {
            e.preventDefault();
            adminModal.classList.remove('hidden');
            document.getElementById('admin-username').focus();
            keysPressed = [];
        }
    } else if (!e.shiftKey) keysPressed = [];
});

document.getElementById('close-modal-btn').addEventListener('click', () => {
    adminModal.classList.add('hidden');
    clearAdminInputs();
});

document.getElementById('login-btn').addEventListener('click', async () => {
    const userInput = document.getElementById('admin-username').value;
    const passInput = document.getElementById('admin-password').value;
    if(!userInput || !passInput) return alert("Nhập đủ tài khoản/mật khẩu!");

    const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: userInput, password: passInput })
    });

    if (res.ok) {
        const data = await res.json();
        if(data.success) {
            adminToken = data.token; // Lưu Token
            adminModal.classList.add('hidden');
            clearAdminInputs();
            isAdminMode = true;
            applyAdminUIState();
        }
    } else alert('Sai tài khoản hoặc mật khẩu!');
});

document.getElementById('exit-admin-btn').addEventListener('click', async () => {
    // Thu hồi Token bảo mật phía Server
    if (adminToken) {
        await authFetch(`${API_BASE}/logout`, { method: 'POST' });
        adminToken = null;
    }
    isAdminMode = false;
    loadPortfolioData();
});

// ==========================================
// 3. THAO TÁC DOM (OFFLINE FIRST)
// ==========================================
window.deleteContentDOM = function(btn) {
    const item = btn.closest('.content-item');
    if(item.dataset.id) {
        item.classList.add('deleted-content');
        item.style.display = 'none';
    } else item.remove();
}

window.deleteTabDOM = function(btn) {
    const wrap = btn.closest('.tab-wrap');
    const tabBtn = wrap.querySelector('.tab-btn');
    if(tabBtn.dataset.id) {
        wrap.classList.add('deleted-tab');
        wrap.style.display = 'none';
        document.getElementById(`tab-pane-${tabBtn.dataset.id}`).classList.add('deleted-tab-pane');
        document.getElementById(`tab-pane-${tabBtn.dataset.id}`).style.display = 'none';
    } else {
        document.getElementById(`tab-pane-temp-${tabBtn.dataset.tempId}`).remove();
        wrap.remove();
    }
}

window.addNewContentDOM = function(btn) {
    const newHtml = `
        <div class="content-item new-content">
            <span class="admin-control admin-action-btn delete-content-btn" onclick="deleteContentDOM(this)" style="display:inline-block">❌</span>
            <h4 class="editable-item" data-field="title" contenteditable="true">Tiêu đề mới</h4>
            <div class="subtitle editable-item" data-field="subtitle" contenteditable="true">Thời gian/Vị trí</div>
            <p class="editable-item" data-field="description" contenteditable="true">Mô tả chi tiết nội dung...</p>
        </div>
    `;
    btn.insertAdjacentHTML('beforebegin', newHtml);
}

let tempIdCounter = 1;
document.getElementById('btn-add-tab').addEventListener('click', () => {
    const tabName = prompt("Nhập tên ngành nghề mới (Ví dụ: Data Engineer):");
    if (!tabName || tabName.trim() === "") return;

    const tempId = tempIdCounter++;
    const tabWrap = document.createElement('div');
    tabWrap.className = 'tab-wrap new-tab-wrap';
    tabWrap.style.display = 'flex'; tabWrap.style.alignItems = 'center'; tabWrap.style.gap = '5px';
    tabWrap.innerHTML = `
        <button class="tab-btn" data-temp-id="${tempId}" onmousedown="switchTab('temp', ${tempId})">
            <span class="editable-item tab-name-text" data-field="tabName" contenteditable="true">${tabName}</span>
        </button>
        <span class="admin-control admin-action-btn" title="Xóa Tab này" onclick="deleteTabDOM(this)" style="display:inline-block">❌</span>
    `;
    document.getElementById('tabs-container').appendChild(tabWrap);

    const tabPane = document.createElement('div');
    tabPane.className = 'tab-pane new-tab-pane';
    tabPane.id = `tab-pane-temp-${tempId}`;

    const defaultSections = ['Kỹ năng (Skill)', 'Kinh nghiệm (Experience)', 'Dự án (Project)'];
    defaultSections.forEach(secName => {
        tabPane.innerHTML += `
            <div class="section-block new-section-block">
                <div class="section-header">
                    <h3 class="section-title editable-item" data-type="section" contenteditable="true">${secName}</h3>
                </div>
                <div class="content-item new-content">
                    <span class="admin-control admin-action-btn delete-content-btn" onclick="deleteContentDOM(this)" style="display:inline-block">❌</span>
                    <h4 class="editable-item" data-field="title" contenteditable="true">Tiêu đề mới</h4>
                    <div class="subtitle editable-item" data-field="subtitle" contenteditable="true">Thời gian/Vị trí</div>
                    <p class="editable-item" data-field="description" contenteditable="true">Mô tả chi tiết nội dung...</p>
                </div>
                <button class="admin-control add-content-btn" onclick="addNewContentDOM(this)" style="display:block">➕ Thêm Nội Dung</button>
            </div>
        `;
    });
    document.getElementById('content-container').appendChild(tabPane);
    switchTab('temp', tempId);
    applyAdminUIState();
});

// ==========================================
// 4. BATCH LƯU CẤU HÌNH (SỬ DỤNG AUTHFETCH)
// ==========================================
document.getElementById('btn-save-data').addEventListener('click', async () => {
    const btn = document.getElementById('btn-save-data');
    btn.innerText = "⏳ Đang lưu...";

    try {
        let emailText = document.getElementById('profile-email').innerText.replace('Email:', '').trim();
        await authFetch(`${API_BASE}/profile/info`, { method: 'PUT', body: JSON.stringify({
                fullName: document.getElementById('profile-name').innerText,
                title: document.getElementById('profile-title').innerText,
                summary: document.getElementById('profile-summary').innerText,
                educationInfo: document.getElementById('profile-education').innerText,
                email: emailText
            })});

        for (let c of document.querySelectorAll('.deleted-content[data-id]')) {
            await authFetch(`${API_BASE}/contents/${c.dataset.id}`, { method: 'DELETE' });
        }
        for (let t of document.querySelectorAll('.deleted-tab .tab-btn[data-id]')) {
            await authFetch(`${API_BASE}/tabs/${t.dataset.id}`, { method: 'DELETE' });
        }

        for (let t of document.querySelectorAll('.tab-btn[data-id]')) {
            if(!t.closest('.deleted-tab')) await authFetch(`${API_BASE}/tabs/${t.dataset.id}`, { method: 'PUT', body: JSON.stringify({ tabName: t.querySelector('.tab-name-text').innerText }) });
        }
        for (let s of document.querySelectorAll('h3[data-id]')) {
            if(!s.closest('.deleted-tab-pane')) await authFetch(`${API_BASE}/sections/${s.dataset.id}`, { method: 'PUT', body: JSON.stringify({ sectionTitle: s.innerText }) });
        }
        for (let c of document.querySelectorAll('.content-item[data-id]:not(.deleted-content)')) {
            if(!c.closest('.deleted-tab-pane')) {
                await authFetch(`${API_BASE}/contents/${c.dataset.id}`, { method: 'PUT', body: JSON.stringify({
                        title: c.querySelector('[data-field="title"]').innerText,
                        subtitle: c.querySelector('[data-field="subtitle"]').innerText,
                        description: c.querySelector('[data-field="description"]').innerText
                    })});
            }
        }

        for (let c of document.querySelectorAll('.section-block:not(.new-section-block) .content-item.new-content:not(.deleted-content)')) {
            const secId = c.closest('.section-block').querySelector('h3[data-id]').dataset.id;
            await authFetch(`${API_BASE}/sections/${secId}/contents`, { method: 'POST', body: JSON.stringify({
                    title: c.querySelector('[data-field="title"]').innerText,
                    subtitle: c.querySelector('[data-field="subtitle"]').innerText,
                    description: c.querySelector('[data-field="description"]').innerText
                })});
        }

        const newTabs = document.querySelectorAll('.new-tab-wrap:not(.deleted-tab) .tab-btn[data-temp-id]');
        for (let tabBtn of newTabs) {
            const pane = document.getElementById(`tab-pane-temp-${tabBtn.dataset.tempId}`);
            const tabData = { tabName: tabBtn.innerText.trim(), sections: [] };

            pane.querySelectorAll('.new-section-block').forEach(secBlock => {
                const secData = { sectionTitle: secBlock.querySelector('h3[data-type="section"]').innerText.trim(), contents: [] };
                secBlock.querySelectorAll('.content-item:not(.deleted-content)').forEach(c => {
                    secData.contents.push({
                        title: c.querySelector('[data-field="title"]').innerText,
                        subtitle: c.querySelector('[data-field="subtitle"]').innerText,
                        description: c.querySelector('[data-field="description"]').innerText
                    });
                });
                tabData.sections.push(secData);
            });
            await authFetch(`${API_BASE}/tabs/full`, { method: 'POST', body: JSON.stringify(tabData) });
        }

        alert('💾 LƯU THÀNH CÔNG! Dữ liệu của bạn đã được cập nhật.');
        loadPortfolioData();
    } catch (error) {
        console.error("Lỗi khi lưu:", error);
        alert('Có lỗi xảy ra khi lưu dữ liệu hoặc phiên đăng nhập hết hạn!');
    } finally {
        btn.innerText = "💾 Lưu Cấu Hình";
    }
});

// ==========================================
// 5. CẮT VÀ TẢI ẢNH LÊN
// ==========================================
let cropper = null;
const avatarInput = document.getElementById('avatar-input');
const imageToCrop = document.getElementById('image-to-crop');

document.getElementById('btn-upload-avatar').addEventListener('click', () => avatarInput.click());

avatarInput.addEventListener('change', function() {
    const file = this.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            imageToCrop.src = e.target.result;
            cropModal.classList.remove('hidden');
            if (cropper) cropper.destroy();
            cropper = new Cropper(imageToCrop, { aspectRatio: 1, viewMode: 1, autoCropArea: 0.8 });
        };
        reader.readAsDataURL(file);
    }
});

document.getElementById('btn-crop-cancel').addEventListener('click', () => {
    cropModal.classList.add('hidden');
    if (cropper) { cropper.destroy(); cropper = null; }
    avatarInput.value = '';
});

document.getElementById('btn-crop-save').addEventListener('click', async () => {
    if (!cropper) return;
    const canvas = cropper.getCroppedCanvas({ width: 300, height: 300 });
    const base64Image = canvas.toDataURL('image/jpeg', 0.8);

    const res = await authFetch(`${API_BASE}/profile/avatar`, {
        method: 'PUT',
        body: JSON.stringify({ avatarUrl: base64Image })
    });

    if (res.ok) {
        document.getElementById('profile-avatar').src = base64Image;
        cropModal.classList.add('hidden');
        cropper.destroy(); cropper = null;
        avatarInput.value = '';
    } else {
        alert('Lỗi: Bạn không có quyền thay đổi ảnh!');
    }
});