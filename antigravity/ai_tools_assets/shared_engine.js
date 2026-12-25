
if (typeof window.firebase === "undefined") {
  window.firebase = {
    apps: [],
    initializeApp: function() { return {}; },
    auth: function() {
      return {
        currentUser: null,
        onAuthStateChanged: function() {},
        signOut: async function() {}
      };
    },
    firestore: function() { return {}; }
  };
}

    document.addEventListener('DOMContentLoaded', () => {
        const status = document.getElementById('first-paint-status');
        if (status) {
            status.style.opacity = '0';
            status.style.transition = 'opacity .2s ease';
            setTimeout(() => status.remove(), 220);
        }
    });

    let isVotingActive = false;
    let selectedVoteIds = []; 
    let selectedPetVoteId = null; 
    const CLASSROOM = new URLSearchParams(window.location.search).get('classroom') === 'teacher2' ? 'teacher2' : 'teacher1';

    // =========================================================================
    // 🌟 雲端即時資料庫引擎 (Firebase Firestore: (default) 免費額度＋班級欄位隔離)
    // teacher1 & teacher2 共用 jktai-teacher2 / (default) (asia-east1 台灣機房)，
    // 透過 classroom 欄位與 state_${classroom} 文件完全隔離，並享有每日/每月免費額度
    // =========================================================================
    const FIRESTORE_CONFIG = {
        teacher1: {
            project: new URLSearchParams(window.location.search).get('fs_project') || "jktai-teacher2",
            database: new URLSearchParams(window.location.search).get('fs_db') || "(default)"
        },
        teacher2: {
            project: new URLSearchParams(window.location.search).get('fs_project') || "jktai-teacher2",
            database: new URLSearchParams(window.location.search).get('fs_db') || "(default)"
        }
    };
    const currentFS = FIRESTORE_CONFIG[CLASSROOM] || FIRESTORE_CONFIG.teacher1;
    const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${currentFS.project}/databases/${currentFS.database}/documents`;
    const GDRIVE_UPLOAD_API = "https://script.google.com/macros/s/AKfycbwhjTAwi2CpX4YRhMUM6IbQ2DEpjKL-m0vfRXIo4d4fjzgI6_LUJkRzCc2X3lRgXzzfrw/exec";
    const FIREBASE_CFG = {
        apiKey: "AIzaSyDjOXHZeuUYiBRHaQfuKFWhVm9_EobXrgs",
        authDomain: "jktai-teacher2.firebaseapp.com",
        projectId: "jktai-teacher2",
        storageBucket: "jktai-teacher2.firebasestorage.app",
        messagingSenderId: "788202475323",
        appId: "1:788202475323:web:1e9497d5e4dc944c4c311e"
    };
    const ADMIN_EMAILS = ['jktai123@gmail.com'];
    if (typeof firebase !== 'undefined' && !firebase.apps.length) {
        firebase.initializeApp(FIREBASE_CFG);
    }
    function isTeacherAuthed() {
        if (typeof firebase === 'undefined' || !firebase.apps.length) return false;
        const u = firebase.auth().currentUser;
        return !!(u && ADMIN_EMAILS.includes((u.email || '').toLowerCase()));
    }
    async function fsAuthHeaders(extra = {}) {
        const h = Object.assign({}, extra);
        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            const u = firebase.auth().currentUser;
            if (u) {
                h['Authorization'] = 'Bearer ' + await u.getIdToken();
            }
        }
        return h;
    }
    window.__PHOTO_DATA_MAP = window.__PHOTO_DATA_MAP || {};

    const CHURCH_AND_COMMUNITY_LOCATIONS = [
        {"district":"青松健行隊","neighborhood":"每週例行健行"},
        {"district":"青松健行隊","neighborhood":"大台北步道精選"},
        {"district":"青松健行隊","neighborhood":"郊山與古道健行"},
        {"district":"青松健行隊","neighborhood":"特別健行活動"},
        {"district":"青松健行隊","neighborhood":"健行花絮與聚餐"},
        {"district":"大安區","neighborhood":"德安里"},{"district":"大安區","neighborhood":"仁慈里"},{"district":"大安區","neighborhood":"和安里"},{"district":"大安區","neighborhood":"民炤里"},{"district":"大安區","neighborhood":"仁愛里"},{"district":"大安區","neighborhood":"義村里"},{"district":"大安區","neighborhood":"民輝里"},{"district":"大安區","neighborhood":"昌隆里"},{"district":"大安區","neighborhood":"誠安里"},{"district":"大安區","neighborhood":"光武里"},{"district":"大安區","neighborhood":"龍坡里"},{"district":"大安區","neighborhood":"龍泉里"},{"district":"大安區","neighborhood":"古風里"},{"district":"大安區","neighborhood":"古莊里"},{"district":"大安區","neighborhood":"龍安里"},{"district":"大安區","neighborhood":"錦安里"},{"district":"大安區","neighborhood":"福住里"},{"district":"大安區","neighborhood":"永康里"},{"district":"大安區","neighborhood":"光明里"},{"district":"大安區","neighborhood":"錦泰里"},{"district":"大安區","neighborhood":"錦華里"},{"district":"大安區","neighborhood":"龍圖里"},{"district":"大安區","neighborhood":"新龍里"},{"district":"大安區","neighborhood":"龍陣里"},{"district":"大安區","neighborhood":"龍雲里"},{"district":"大安區","neighborhood":"龍生里"},{"district":"大安區","neighborhood":"住安里"},{"district":"大安區","neighborhood":"義安里"},{"district":"大安區","neighborhood":"通化里"},{"district":"大安區","neighborhood":"通安里"},{"district":"大安區","neighborhood":"臨江里"},{"district":"大安區","neighborhood":"法治里"},{"district":"大安區","neighborhood":"全安里"},{"district":"大安區","neighborhood":"群賢里"},{"district":"大安區","neighborhood":"群英里"},{"district":"大安區","neighborhood":"虎嘯里"},{"district":"大安區","neighborhood":"臥龍里"},{"district":"大安區","neighborhood":"龍淵里"},{"district":"大安區","neighborhood":"龍門里"},{"district":"大安區","neighborhood":"大學里"},{"district":"大安區","neighborhood":"芳和里"},{"district":"大安區","neighborhood":"黎元里"},{"district":"大安區","neighborhood":"黎孝里"},{"district":"大安區","neighborhood":"黎和里"},{"district":"大安區","neighborhood":"建安里"},{"district":"大安區","neighborhood":"建倫里"},{"district":"大安區","neighborhood":"敦安里"},{"district":"大安區","neighborhood":"正聲里"},{"district":"大安區","neighborhood":"敦煌里"},{"district":"大安區","neighborhood":"華聲里"},{"district":"大安區","neighborhood":"車層里"},{"district":"大安區","neighborhood":"光信里"},{"district":"大安區","neighborhood":"學府里"},{"district":"大安區","neighborhood":"永健長青促進協會"},{"district":"大安區","neighborhood":"紅十字會 台灣分會"},
        {"district":"文山區","neighborhood":"景行里"},{"district":"文山區","neighborhood":"景東里"},{"district":"文山區","neighborhood":"景美里"},{"district":"文山區","neighborhood":"景慶里"},{"district":"文山區","neighborhood":"景仁里"},{"district":"文山區","neighborhood":"景華里"},{"district":"文山區","neighborhood":"萬有里"},{"district":"文山區","neighborhood":"萬祥里"},{"district":"文山區","neighborhood":"萬隆里"},{"district":"文山區","neighborhood":"萬年里"},{"district":"文山區","neighborhood":"萬和里"},{"district":"文山區","neighborhood":"萬盛里"},{"district":"文山區","neighborhood":"興豐里"},{"district":"文山區","neighborhood":"興光里"},{"district":"文山區","neighborhood":"興家里"},{"district":"文山區","neighborhood":"興得里"},{"district":"文山區","neighborhood":"興業里"},{"district":"文山區","neighborhood":"興安里"},{"district":"文山區","neighborhood":"興福里"},{"district":"文山區","neighborhood":"興旺里"},{"district":"文山區","neighborhood":"興泰里"},{"district":"文山區","neighborhood":"興昌里"},{"district":"文山區","neighborhood":"試院里"},{"district":"文山區","neighborhood":"華興里"},{"district":"文山區","neighborhood":"明義里"},{"district":"文山區","neighborhood":"明興里"},{"district":"文山區","neighborhood":"木柵里"},{"district":"文山區","neighborhood":"木新里"},{"district":"文山區","neighborhood":"順興里"},{"district":"文山區","neighborhood":"樟林里"},{"district":"文山區","neighborhood":"樟新里"},{"district":"文山區","neighborhood":"樟腳里"},{"district":"文山區","neighborhood":"萬芳里"},{"district":"文山區","neighborhood":"博嘉里"},{"district":"文山區","neighborhood":"萬興里"},{"district":"文山區","neighborhood":"指南里"},{"district":"文山區","neighborhood":"老泉里"},{"district":"文山區","neighborhood":"忠順里"},{"district":"文山區","neighborhood":"樟樹里"},{"district":"文山區","neighborhood":"樟文里"},{"district":"文山區","neighborhood":"政大里"}
    ];

    function openQrModal() {
        const modal = document.getElementById('qr-share-modal');
        const overlay = document.getElementById('modal-overlay');
        const img = document.getElementById('qr-code-img');
        const urlText = document.getElementById('qr-url-text');
        const label = document.getElementById('qr-classroom-label');
        const cleanUrl = window.location.href.split('#')[0];
        if (img) img.src = 'https://api.qrserver.com/v1/create-qr-code/?size=280x280&margin=8&data=' + encodeURIComponent(cleanUrl);
        if (urlText) urlText.innerText = cleanUrl;
        if (label) label.innerText = CLASSROOM === 'teacher2' ? '◆ AI 創作班 (第二組)' : '● AI 創作班';
        if (overlay) overlay.style.display = 'block';
        if (modal) modal.style.display = 'block';
    }

    function closeQrModal() {
        const modal = document.getElementById('qr-share-modal');
        if (modal) modal.style.display = 'none';
        const adminModal = document.getElementById('admin-login-modal');
        const appModal = document.getElementById('app-download-modal');
        if ((!adminModal || adminModal.style.display === 'none') && (!appModal || appModal.style.display === 'none')) {
            const overlay = document.getElementById('modal-overlay');
            if (overlay) overlay.style.display = 'none';
        }
    }

    function copyClassroomUrl() {
        const cleanUrl = window.location.href.split('#')[0];
        navigator.clipboard.writeText(cleanUrl).then(() => {
            alert('✅ 已複製班級網址，可直接貼到 LINE 群組！\n' + cleanUrl);
        }).catch(() => {
            prompt('請複製以下網址：', cleanUrl);
        });
    }

    function fsVal(v) {
        if (!v) return null;
        if ('stringValue' in v) return v.stringValue;
        if ('integerValue' in v) return Number(v.integerValue);
        if ('doubleValue' in v) return Number(v.doubleValue);
        if ('booleanValue' in v) return Boolean(v.booleanValue);
        return null;
    }

    function detectDeviceTag() {
        try {
            let uid = localStorage.getItem('device_uid');
            if (!uid || !/^\d{3}$/.test(uid)) {
                uid = String(Math.floor(100 + Math.random() * 900));
                localStorage.setItem('device_uid', uid);
            }
            const ua = navigator.userAgent || '';
            const platform = navigator.platform || '';
            const touchPoints = navigator.maxTouchPoints || 0;

            if (/iPad/i.test(ua) || (platform === 'MacIntel' && touchPoints > 1)) {
                return `iPad-${uid}`;
            }
            if (/iPhone/i.test(ua)) {
                return `iPhone-${uid}`;
            }
            if (/Android/i.test(ua)) {
                if (/Samsung|SM-/i.test(ua)) return `Samsung-${uid}`;
                if (/Pixel/i.test(ua)) return `Pixel-${uid}`;
                if (/Xiaomi|Redmi|Mi /i.test(ua)) return `Xiaomi-${uid}`;
                if (/OPPO|CPH/i.test(ua)) return `OPPO-${uid}`;
                if (/vivo/i.test(ua)) return `vivo-${uid}`;
                if (/ASUS/i.test(ua)) return `ASUS-${uid}`;
                return `Android-${uid}`;
            }
            if (/Macintosh|Mac OS X/i.test(ua)) {
                return `Mac-${uid}`;
            }
            if (/Windows/i.test(ua)) {
                return `Win-${uid}`;
            }
            return `User-${uid}`;
        } catch (_) {
            return 'User-' + Math.floor(100 + Math.random() * 900);
        }
    }

    function getDefaultSystemUserName() {
        try {
            // 1. 網址參數優先 (?user= / ?name=)
            const params = new URLSearchParams(window.location.search);
            const urlUser = params.get('user') || params.get('username') || params.get('name');
            if (urlUser && urlUser.trim() && urlUser.trim() !== '匿名') return urlUser.trim();

            // 2. Google Identity Services 已登入顯示名稱
            const googleName = localStorage.getItem('googleDisplayName');
            if (googleName && googleName.trim()) return googleName.trim();

            // 3. 本機 file:// 路徑自動解析 macOS 系統帳號 (如 Mac-jktai)
            const m = decodeURIComponent(window.location.pathname || '').match(/\/Users\/([^/]+)\//);
            if (m && m[1]) return `Mac-${m[1]}`;
        } catch (_) {}

        // 4. 線上自動偵測裝置名稱＋固定編號 (如 iPhone-832、iPad-419、Mac-512)
        return detectDeviceTag();
    }

    // 🌟 Google Identity Services (GIS) JWT 解碼與真實顯示名稱帶入
    window.handleGoogleCredentialResponse = function(response) {
        try {
            if (!response || !response.credential) return;
            const base64Url = response.credential.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
            const payload = JSON.parse(jsonPayload);
            if (payload && payload.name) {
                localStorage.setItem('googleDisplayName', payload.name);
                syncStudentNameFields(payload.name);
            }
        } catch (e) {
            console.warn('Google 憑證解析失敗', e);
        }
    };

    function parseFsPhotoDoc(doc) {
        if (!doc || !doc.fields) return null;
        const f = doc.fields;
        const id = fsVal(f.id);
        const b64 = fsVal(f.photo_base64) || '';
        if (id && b64) window.__PHOTO_DATA_MAP[id] = b64;
        const rawName = fsVal(f.student_name);
        const fallbackTag = id ? ('學員-' + String(id).slice(-3)) : getDefaultSystemUserName();
        return {
            id: id,
            docName: doc.name,
            classroom: fsVal(f.classroom) || 'teacher1',
            course_id: fsVal(f.course_id) || 0,
            course_name: fsVal(f.course_name) || '',
            student_name: (rawName && rawName !== '匿名') ? rawName : fallbackTag,
            photo_base64: b64,
            image: b64,
            is_ai_pet: Boolean(fsVal(f.is_ai_pet)),
            is_class_photo: Boolean(fsVal(f.is_class_photo)),
            prompt_text: fsVal(f.prompt_text) || '',
            votes: fsVal(f.votes) || 0,
            created_at: fsVal(f.created_at) || new Date().toISOString()
        };
    }

    function parseFsCourseDoc(doc) {
        if (!doc || !doc.fields) return null;
        const f = doc.fields;
        return {
            id: fsVal(f.id),
            docName: doc.name,
            classroom: fsVal(f.classroom) || 'teacher1',
            name: fsVal(f.name) || '',
            awards_data: fsVal(f.awards_data) || '',
            created_at: fsVal(f.created_at) || new Date().toISOString()
        };
    }

    function stripAwardImages(awardsInput) {
        let obj = awardsInput;
        if (typeof obj === 'string') {
            try { obj = JSON.parse(obj); } catch (_) { return {}; }
        }
        if (!obj || typeof obj !== 'object') return {};
        const cleaned = Object.assign({}, obj);
        for (const key of ['popular', 'popular_pet', 'funny', 'ai_fav']) {
            if (Array.isArray(cleaned[key])) {
                cleaned[key] = cleaned[key].map(item => ({
                    id: item.id,
                    name: item.name,
                    votes: item.votes || 0
                }));
            }
        }
        return cleaned;
    }

    async function hydrateAwardImages(awardsObj) {
        if (!awardsObj || typeof awardsObj !== 'object') return awardsObj;
        const hydrated = Object.assign({}, awardsObj);
        for (const key of ['popular', 'popular_pet', 'funny', 'ai_fav']) {
            if (!Array.isArray(hydrated[key])) continue;
            hydrated[key] = await Promise.all(hydrated[key].map(async item => {
                if (!item || !item.id) return item;
                if (item.image && typeof item.image === 'string' && item.image.startsWith('data:')) {
                    window.__PHOTO_DATA_MAP[item.id] = item.image;
                    return item;
                }
                let img = window.__PHOTO_DATA_MAP[item.id] || '';
                if (!img) {
                    try {
                        const docRes = await nativeFetch(`${FIRESTORE_BASE}/class_photo_wall_photos/photo_${item.id}`);
                        if (docRes.ok) {
                            const doc = await docRes.json();
                            const p = parseFsPhotoDoc(doc);
                            if (p && p.photo_base64) img = p.photo_base64;
                        }
                    } catch (_) {}
                }
                return Object.assign({}, item, { image: img });
            }));
        }
        return hydrated;
    }

    async function fsGetClassroomState(classroom, options = {}) {
        try {
            const onlyVoting = Boolean(options && options.onlyVoting);
            const url = onlyVoting
                ? `${FIRESTORE_BASE}/class_photo_wall/state_${classroom}?mask.fieldPaths=votingActive`
                : `${FIRESTORE_BASE}/class_photo_wall/state_${classroom}`;
            const r = await nativeFetch(url, { cache: 'no-store' });
            if (!r.ok) return { votingActive: false, aiAwardsJson: '' };
            const doc = await r.json();
            const f = doc.fields || {};
            return {
                votingActive: Boolean(fsVal(f.votingActive)),
                aiAwardsJson: onlyVoting ? '' : (fsVal(f.aiAwardsJson) || '')
            };
        } catch (e) {
            return { votingActive: false, aiAwardsJson: '' };
        }
    }

    async function fsSetClassroomState(classroom, patchObj) {
        const current = await fsGetClassroomState(classroom);
        const merged = Object.assign({}, current, patchObj);
        let safeAiAwardsJson = String(merged.aiAwardsJson || '');
        if (safeAiAwardsJson) {
            try {
                const parsed = JSON.parse(safeAiAwardsJson);
                safeAiAwardsJson = JSON.stringify(stripAwardImages(parsed));
            } catch (_) {}
        }
        const body = {
            fields: {
                votingActive: { booleanValue: Boolean(merged.votingActive) },
                aiAwardsJson: { stringValue: safeAiAwardsJson },
                updatedAt: { stringValue: new Date().toISOString() }
            }
        };
        await nativeFetch(`${FIRESTORE_BASE}/class_photo_wall/state_${classroom}`, {
            method: 'PATCH',
            headers: await fsAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify(body)
        });
        merged.aiAwardsJson = safeAiAwardsJson;
        return merged;
    }

    async function fsQueryPhotosByCourse(classroom, courseId) {
        const qBody = {
            structuredQuery: {
                from: [{ collectionId: 'class_photo_wall_photos' }],
                where: {
                    fieldFilter: {
                        field: { fieldPath: 'course_id' },
                        op: 'EQUAL',
                        value: { integerValue: String(Number(courseId || 0)) }
                    }
                },
                limit: 300
            }
        };
        const r = await nativeFetch(`${FIRESTORE_BASE}:runQuery`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(qBody)
        });
        const arr = await r.json();
        if (!Array.isArray(arr)) return [];
        const list = [];
        for (const item of arr) {
            if (item.document) {
                const p = parseFsPhotoDoc(item.document);
                if (p && p.classroom === classroom) list.push(p);
            }
        }
        list.sort((a, b) => b.id - a.id);
        return list;
    }

    async function fsQueryAllPhotos(classroom) {
        const qBody = {
            structuredQuery: {
                from: [{ collectionId: 'class_photo_wall_photos' }],
                limit: 500
            }
        };
        const r = await nativeFetch(`${FIRESTORE_BASE}:runQuery`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(qBody)
        });
        const arr = await r.json();
        if (!Array.isArray(arr)) return [];
        const list = [];
        for (const item of arr) {
            if (item.document) {
                const p = parseFsPhotoDoc(item.document);
                if (p && p.classroom === classroom) list.push(p);
            }
        }
        list.sort((a, b) => b.id - a.id);
        return list;
    }

    async function fsQueryCourses(classroom) {
        const qBody = {
            structuredQuery: {
                from: [{ collectionId: 'class_photo_wall_courses' }],
                limit: 300
            }
        };
        const r = await nativeFetch(`${FIRESTORE_BASE}:runQuery`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(qBody)
        });
        const arr = await r.json();
        if (!Array.isArray(arr)) return [];
        const list = [];
        for (const item of arr) {
            if (item.document) {
                const c = parseFsCourseDoc(item.document);
                if (c && c.classroom === classroom) list.push(c);
            }
        }
        list.sort((a, b) => b.id - a.id);
        return list;
    }

    async function fsSavePhoto(photoObj) {
        const docId = `photo_${photoObj.id}`;
        const body = {
            fields: {
                id: { integerValue: String(photoObj.id) },
                classroom: { stringValue: String(photoObj.classroom || CLASSROOM) },
                course_id: { integerValue: String(photoObj.course_id || 0) },
                course_name: { stringValue: String(photoObj.course_name || '') },
                student_name: { stringValue: String((photoObj.student_name && photoObj.student_name !== '匿名') ? photoObj.student_name : getDefaultSystemUserName()) },
                photo_base64: { stringValue: String(photoObj.photo_base64 || '') },
                is_ai_pet: { booleanValue: Boolean(photoObj.is_ai_pet) },
                is_class_photo: { booleanValue: Boolean(photoObj.is_class_photo) },
                prompt_text: { stringValue: String(photoObj.prompt_text || '') },
                votes: { integerValue: String(photoObj.votes || 0) },
                created_at: { stringValue: String(photoObj.created_at || new Date().toISOString()) }
            }
        };
        const r = await nativeFetch(`${FIRESTORE_BASE}/class_photo_wall_photos/${docId}`, {
            method: 'PATCH',
            headers: await fsAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify(body)
        });
        if (!r.ok) {
            const errTxt = await r.text();
            throw new Error('FIRESTORE_WRITE_FAILED: ' + errTxt);
        }
        window.__PHOTO_DATA_MAP[photoObj.id] = photoObj.photo_base64;
        return await r.json();
    }

    function jsonResponse(obj, status = 200) {
        return new Response(JSON.stringify(obj), {
            status: status,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    function checkPwd(pwd) {
        return isTeacherAuthed();
    }

    function computeAIAwardsForPhotos(photos) {
        const candidates = photos.filter(p => !p.is_class_photo);
        if (candidates.length === 0) {
            return { funny: [], ai_fav: [] };
        }
        // 依哈希與創意度挑出最搞笑獎與 AI 最愛獎（每項最多 3 名，確保不同同學都有機會得獎）
        const scoredFunny = candidates.slice().sort((a, b) => {
            const sa = ((a.id * 2654435761) >>> 0) % 100 + (a.is_ai_pet ? 15 : 0);
            const sb = ((b.id * 2654435761) >>> 0) % 100 + (b.is_ai_pet ? 15 : 0);
            return sb - sa;
        });
        const funnyWinners = scoredFunny.slice(0, Math.min(3, scoredFunny.length)).map(p => ({
            id: p.id,
            name: p.student_name,
            image: p.photo_base64,
            votes: p.votes
        }));
        const funnyIds = new Set(funnyWinners.map(w => w.id));
        let remaining = candidates.filter(p => !funnyIds.has(p.id));
        if (remaining.length === 0) remaining = candidates.slice();
        const scoredFav = remaining.slice().sort((a, b) => {
            const sa = ((a.id * 1597334677) >>> 0) % 100 + (a.prompt_text ? 20 : 0);
            const sb = ((b.id * 1597334677) >>> 0) % 100 + (b.prompt_text ? 20 : 0);
            return sb - sa;
        });
        const favWinners = scoredFav.slice(0, Math.min(3, scoredFav.length)).map(p => ({
            id: p.id,
            name: p.student_name,
            image: p.photo_base64,
            votes: p.votes
        }));
        return { funny: funnyWinners, ai_fav: favWinners };
    }

    function apiUrl(path) {
        if (typeof path === 'string' && path.startsWith('/api/image')) {
            const m = path.match(/[?&]id=([0-9]+)/);
            if (m && window.__PHOTO_DATA_MAP[Number(m[1])]) {
                return window.__PHOTO_DATA_MAP[Number(m[1])];
            }
        }
        const url = new URL(path, window.location.origin);
        if (url.pathname.startsWith('/api/') && url.pathname !== '/api/locations') {
            url.searchParams.set('classroom', CLASSROOM);
        }
        return url.pathname + url.search;
    }

    const nativeFetch = window.fetch.bind(window);
    async function apiFetch(input, init = {}) {
        if (typeof input === 'string' && input.startsWith('data:')) {
            return nativeFetch(input);
        }
        const urlObj = new URL(typeof input === 'string' ? input : input.url, window.location.origin);
        const pathname = urlObj.pathname;
        if (!pathname.startsWith('/api/')) {
            return nativeFetch(input, init);
        }

        const bodyObj = init && init.body ? JSON.parse(init.body) : {};

        try {
            // 1. 地點與班級清單
            if (pathname === '/api/locations') {
                return jsonResponse({ success: true, locations: CHURCH_AND_COMMUNITY_LOCATIONS });
            }

            // 2. 老師登入驗證
            if (pathname === '/api/login') {
                if (checkPwd(bodyObj.password)) {
                    return jsonResponse({ success: true });
                }
                return jsonResponse({ success: false, message: '請先使用老師 Google 帳號登入' });
            }

            // 3. 讀取單張照片 Blob (供 JSZip 打包或直接顯示)
            if (pathname === '/api/image') {
                const id = Number(urlObj.searchParams.get('id'));
                if (window.__PHOTO_DATA_MAP[id]) {
                    return nativeFetch(window.__PHOTO_DATA_MAP[id]);
                }
                const docRes = await nativeFetch(`${FIRESTORE_BASE}/class_photo_wall_photos/photo_${id}`);
                if (docRes.ok) {
                    const doc = await docRes.json();
                    const p = parseFsPhotoDoc(doc);
                    if (p && p.photo_base64) {
                        return nativeFetch(p.photo_base64);
                    }
                }
                return new Response('', { status: 404 });
            }

            // 4. 學生/老師上傳作品
            if (pathname === '/api/upload') {
                const nowId = Date.now() * 100 + Math.floor(Math.random() * 100);
                const photoObj = {
                    id: nowId,
                    classroom: CLASSROOM,
                    course_id: 0,
                    course_name: '',
                    student_name: ((bodyObj.studentName && bodyObj.studentName !== '匿名') ? bodyObj.studentName : getDefaultSystemUserName()).trim(),
                    photo_base64: bodyObj.photoBase64,
                    is_ai_pet: Boolean(bodyObj.isPet),
                    is_class_photo: false,
                    prompt_text: bodyObj.promptText || '',
                    votes: 0,
                    created_at: new Date().toISOString()
                };
                await fsSavePhoto(photoObj);
                return jsonResponse({ success: true, id: nowId });
            }

            // 5. 老師上傳課堂花絮照
            if (pathname === '/api/upload-class') {
                if (!checkPwd(bodyObj.password)) {
                    return jsonResponse({ success: false, message: '密碼驗證失敗' });
                }
                const photos = Array.isArray(bodyObj.photos) ? bodyObj.photos : [];
                for (let i = 0; i < photos.length; i++) {
                    const nowId = Date.now() * 100 + i + Math.floor(Math.random() * 90);
                    await fsSavePhoto({
                        id: nowId,
                        classroom: CLASSROOM,
                        course_id: 0,
                        course_name: '',
                        student_name: '📸 課堂花絮',
                        photo_base64: photos[i],
                        is_ai_pet: false,
                        is_class_photo: true,
                        prompt_text: '',
                        votes: 0,
                        created_at: new Date().toISOString()
                    });
                }
                return jsonResponse({ success: true });
            }

            // 6. 讀取照片牆 / 歷史課程照片
            if (pathname === '/api/photos') {
                const courseIdParam = urlObj.searchParams.get('course_id');
                const targetCourseId = courseIdParam ? Number(courseIdParam) : 0;
                const [state, photos] = await Promise.all([
                    fsGetClassroomState(CLASSROOM, { onlyVoting: true }),
                    fsQueryPhotosByCourse(CLASSROOM, targetCourseId)
                ]);
                return jsonResponse({
                    success: true,
                    votingActive: state.votingActive,
                    photos: photos
                });
            }

            // 7. 刪除單張照片
            if (pathname === '/api/delete-photo') {
                if (!checkPwd(bodyObj.password)) {
                    return jsonResponse({ success: false, message: '密碼驗證失敗' });
                }
                const photoId = bodyObj.photoId;
                await nativeFetch(`${FIRESTORE_BASE}/class_photo_wall_photos/photo_${photoId}`, {
                    method: 'DELETE',
                    headers: await fsAuthHeaders()
                });
                delete window.__PHOTO_DATA_MAP[photoId];
                return jsonResponse({ success: true });
            }

            // 8. 學生投票 (使用 Firestore Server-side Atomic Increment)
            if (pathname === '/api/vote') {
                const state = await fsGetClassroomState(CLASSROOM, { onlyVoting: true });
                if (!state.votingActive) {
                    return jsonResponse({ success: false, message: '目前投票尚未開放或已結束喔！' });
                }
                const voteIds = Array.isArray(bodyObj.voteIds) ? bodyObj.voteIds.slice() : [];
                if (bodyObj.petVoteId) voteIds.push(bodyObj.petVoteId);
                if (voteIds.length === 0) {
                    return jsonResponse({ success: false, message: '請至少選擇一張照片！' });
                }
                const writes = voteIds.map(id => ({
                    transform: {
                        document: `projects/${currentFS.project}/databases/${currentFS.database}/documents/class_photo_wall_photos/photo_${id}`,
                        fieldTransforms: [
                            {
                                fieldPath: 'votes',
                                increment: { integerValue: '1' }
                            }
                        ]
                    }
                }));
                await nativeFetch(`${FIRESTORE_BASE}:commit`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ writes })
                });
                return jsonResponse({ success: true });
            }

            // 9. 老師開啟/關閉投票
            if (pathname === '/api/admin') {
                if (!checkPwd(bodyObj.password)) {
                    return jsonResponse({ success: false, message: '密碼驗證失敗' });
                }
                const start = bodyObj.action === 'start_vote';
                await fsSetClassroomState(CLASSROOM, { votingActive: start });
                isVotingActive = start;
                updateHomeVoteCTA(isVotingActive);
                return jsonResponse({
                    success: true,
                    message: start ? '🟢 已開啟全班投票！同學現在可以進入照片牆投票囉！' : '🔴 已關閉投票！'
                });
            }

            // 10. 預先計算 AI 評審獎項
            if (pathname === '/api/prepare-ai-awards') {
                if (!checkPwd(bodyObj.password)) {
                    return jsonResponse({ success: false, message: '密碼驗證失敗' });
                }
                const photos = await fsQueryPhotosByCourse(CLASSROOM, 0);
                const awards = computeAIAwardsForPhotos(photos);
                await fsSetClassroomState(CLASSROOM, { aiAwardsJson: JSON.stringify(stripAwardImages(awards)) });
                return jsonResponse({ success: true, awards });
            }

            // 11. 開出人氣獎 (popular & popular_pet)
            if (pathname === '/api/popular') {
                if (!checkPwd(bodyObj.password)) {
                    return jsonResponse({ success: false, message: '密碼驗證失敗' });
                }
                const photos = await fsQueryPhotosByCourse(CLASSROOM, 0);
                const normalPhotos = photos.filter(p => !p.is_class_photo && !p.is_ai_pet);
                const petPhotos = photos.filter(p => !p.is_class_photo && p.is_ai_pet);

                normalPhotos.sort((a, b) => (b.votes - a.votes) || (b.id - a.id));
                petPhotos.sort((a, b) => (b.votes - a.votes) || (b.id - a.id));

                const popular = normalPhotos.slice(0, Math.min(3, normalPhotos.length)).map(p => ({
                    id: p.id,
                    name: p.student_name,
                    image: p.photo_base64,
                    votes: p.votes
                }));
                const popular_pet = petPhotos.slice(0, Math.min(3, petPhotos.length)).map(p => ({
                    id: p.id,
                    name: p.student_name,
                    image: p.photo_base64,
                    votes: p.votes
                }));
                return jsonResponse({ success: true, popular, popular_pet });
            }

            // 12. 開出 AI 評審獎 (funny & ai_fav)
            if (pathname === '/api/awards') {
                if (!checkPwd(bodyObj.password)) {
                    return jsonResponse({ success: false, message: '密碼驗證失敗' });
                }
                const state = await fsGetClassroomState(CLASSROOM);
                let awards = null;
                if (state.aiAwardsJson) {
                    try { awards = JSON.parse(state.aiAwardsJson); } catch (_) {}
                }
                if (!awards || (!awards.funny?.length && !awards.ai_fav?.length)) {
                    const photos = await fsQueryPhotosByCourse(CLASSROOM, 0);
                    awards = computeAIAwardsForPhotos(photos);
                    await fsSetClassroomState(CLASSROOM, { aiAwardsJson: JSON.stringify(stripAwardImages(awards)) });
                } else {
                    awards = await hydrateAwardImages(awards);
                }
                return jsonResponse({ success: true, ai_failed: false, awards });
            }

            // 13. 取得全站所有照片清單 (供全站 ZIP 備份)
            if (pathname === '/api/all-photos-list') {
                const photos = await fsQueryAllPhotos(CLASSROOM);
                return jsonResponse({ success: true, photos });
            }

            // 14. 下課封存本堂課照片至歷史作品館
            if (pathname === '/api/archive') {
                if (!checkPwd(bodyObj.password)) {
                    return jsonResponse({ success: false, message: '密碼驗證失敗' });
                }
                const photos = await fsQueryPhotosByCourse(CLASSROOM, 0);
                if (photos.length === 0) {
                    return jsonResponse({ success: false, message: '目前沒有未封存的本堂課照片喔！' });
                }
                const courseId = Date.now();
                const courseName = bodyObj.courseName || 'AI創作班-活動紀錄';
                const createdAt = photos[0]?.created_at || new Date().toISOString();

                // a) 儲存課程紀錄
                const courseDocBody = {
                    fields: {
                        id: { integerValue: String(courseId) },
                        classroom: { stringValue: CLASSROOM },
                        name: { stringValue: courseName },
                        awards_data: { stringValue: JSON.stringify(stripAwardImages(bodyObj.awardsData || {})) },
                        created_at: { stringValue: createdAt }
                    }
                };
                await nativeFetch(`${FIRESTORE_BASE}/class_photo_wall_courses/course_${courseId}`, {
                    method: 'PATCH',
                    headers: await fsAuthHeaders({ 'Content-Type': 'application/json' }),
                    body: JSON.stringify(courseDocBody)
                });

                // b) 將本堂所有照片標記為已封存至 courseId
                for (const p of photos) {
                    p.course_id = courseId;
                    p.course_name = courseName;
                    await fsSavePhoto(p);
                }

                // c) 重設投票與 AI 評選狀態
                await fsSetClassroomState(CLASSROOM, { votingActive: false, aiAwardsJson: '' });
                return jsonResponse({
                    success: true,
                    message: `已成功將 ${photos.length} 張作品封存至「${courseName}」歷史作品館！`
                });
            }

            // 15. 讀取歷史作品館課程清單
            if (pathname === '/api/history') {
                const courses = await fsQueryCourses(CLASSROOM);
                return jsonResponse({ success: true, courses });
            }

            // 16. 強制清理未封存照片
            if (pathname === '/api/clear') {
                if (!checkPwd(bodyObj.password)) {
                    return jsonResponse({ success: false, message: '密碼驗證失敗' });
                }
                const photos = await fsQueryPhotosByCourse(CLASSROOM, 0);
                let deletedCount = 0;
                for (const p of photos) {
                    if (!p.is_class_photo) {
                        await nativeFetch(`${FIRESTORE_BASE}/class_photo_wall_photos/photo_${p.id}`, {
                            method: 'DELETE',
                            headers: await fsAuthHeaders()
                        });
                        delete window.__PHOTO_DATA_MAP[p.id];
                        deletedCount++;
                    }
                }
                await fsSetClassroomState(CLASSROOM, { votingActive: false, aiAwardsJson: '' });
                return jsonResponse({
                    success: true,
                    message: `已清理 ${deletedCount} 張未封存作品（保留課堂花絮照）！`
                });
            }

            return jsonResponse({ success: false, message: '未知 API 路徑: ' + pathname }, 404);
        } catch (err) {
            console.error('API Error:', err);
            return jsonResponse({ success: false, message: err.message || '雲端資料庫連線異常' }, 500);
        }
    }


    const externalScriptPromises = {};

    function loadExternalScriptOnce(key, src, readyCheck) {
        if (readyCheck()) return Promise.resolve();
        if (externalScriptPromises[key]) return externalScriptPromises[key];

        externalScriptPromises[key] = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.async = true;
            script.onload = () => readyCheck() ? resolve() : reject(new Error(key + ' 載入失敗'));
            script.onerror = () => reject(new Error(key + ' 載入失敗'));
            document.head.appendChild(script);
        });

        return externalScriptPromises[key];
    }

    function ensureJsPDF() {
        return loadExternalScriptOnce(
            'jsPDF',
            'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
            () => !!(window.jspdf && window.jspdf.jsPDF)
        );
    }

    function ensureJSZip() {
        return loadExternalScriptOnce(
            'JSZip',
            'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
            () => typeof window.JSZip !== 'undefined'
        );
    }


    function isLineBrowser() {
        return /Line/i.test(navigator.userAgent || '');
    }

    function openExternalView(viewId) {
        if (isLineBrowser() && new URLSearchParams(window.location.search).get('openExternalBrowser') !== '1') {
            const url = new URL(window.location.href);
            url.searchParams.set('openExternalBrowser', '1');
            url.searchParams.set('view', viewId.replace('view-', ''));
            url.hash = '';
            window.location.href = url.toString();
            return;
        }
        openRequestedView(viewId);
    }

    // === AI 旅行規劃師與生活創意創作指南（5大單元全集）控制邏輯 ===
    let currentPlannerUnitId = 'unit-travel';

    function switchPlannerUnit(unitId, btn) {
        currentPlannerUnitId = unitId;
        document.querySelectorAll('.planner-unit-section').forEach(el => el.style.display = 'none');
        const target = document.getElementById(unitId);
        if (target) target.style.display = 'block';

        document.querySelectorAll('.planner-tab-btn').forEach(b => {
            b.style.borderColor = '#cbd5e1';
            b.style.background = '#f8fafc';
            b.style.color = '#475569';
            b.classList.remove('active');
        });
        if (btn) {
            btn.style.borderColor = '#0288d1';
            btn.style.background = '#0288d1';
            btn.style.color = '#fff';
            btn.classList.add('active');
        }
    }

    function randomizeCurrentUnitPlanner() {
        if (currentPlannerUnitId === 'unit-travel') {
            randomizeTravelPlanner();
        } else if (currentPlannerUnitId === 'unit-toy') {
            randomizeToyStyle();
            randomizeToyDirector();
        } else if (currentPlannerUnitId === 'unit-art') {
            randomizeArtDoodle();
            randomizeArtMasterpiece();
        } else if (currentPlannerUnitId === 'unit-memory') {
            randomizeMemoryBaby();
            randomizeMemorySchool();
            randomizeMemoryCareer();
        } else if (currentPlannerUnitId === 'unit-scene') {
            randomizeSceneDream();
        }
    }

    // --- 單元一：旅行打卡 ---
    function updateTravelCardPrompt() {
        const sel = document.getElementById('travel-pref-select');
        const pref = sel ? sel.value : '不限地點，世界各地都可以';
        let extra = '';
        if (pref !== '不限地點，世界各地都可以') {
            extra = '\n旅遊風格偏好：' + pref + '。';
        }
        const text = '請看我的照片，推薦 3 個適合我的旅行地點。\n不要只選常見的地方，世界各地都可以。' + extra + '\n請直接做成一張「AI 旅行推薦卡」，把畫面分成 3 個旅行地點：\n每個地點要有代表性美景、一句吸引人的推薦理由，以及推薦我的原因。\n排版要乾淨、大氣、有質感。';
        const box = document.getElementById('prompt-travel-card');
        if (box) box.textContent = text;
    }

    function onSelectTravelSpot(val) {
        const custom = document.getElementById('travel-custom-spot');
        if (custom) custom.value = val;
        updateTravelSpotPrompt();
    }

    function getSelectedTravelSpot() {
        const custom = document.getElementById('travel-custom-spot');
        const sel = document.getElementById('travel-spot-select');
        let spot = custom && custom.value.trim() ? custom.value.trim() : (sel ? sel.value : '台北植物園');
        return spot || '台北植物園';
    }

    function updateTravelSpotPrompt() {
        const spot = getSelectedTravelSpot();
        const text = '我選擇去【' + spot + '】旅行。請從你剛才推薦的景點裡，為我選一個最適合拍照的景點。\n請用我的照片做一張旅行照。\n請保持我像本人，讓我站在這個景點前面。\n背景要清楚看得到當地景點特色，請做成像旅遊拍照的照片，感覺自然、真實、開心。';
        const box = document.getElementById('prompt-travel-spot');
        if (box) box.textContent = text;

        // 同步連動更新步驟 3（創意名產小人國照）的提示詞
        updateTravelMiniPrompt();
    }

    function updateTravelMiniPrompt() {
        const sel = document.getElementById('travel-style-select');
        const style = sel ? sel.value : '日式手繪風';
        const spot = getSelectedTravelSpot();
        const text = '針對我剛剛選擇的【' + spot + '】旅行，請從你前面推薦或屬於當地的必買名產與特色美食裡，選 3 種最有代表性的名產。\n請用我的照片做成 1 張有趣的旅遊圖片：\n把我變成超迷你人物，穿梭在【' + spot + '】巨大的名產、特色街道、商店、市集和代表性景色之間。\n重點要放在【' + spot + '】的當地名產和地方特色。請保持我像本人，讓我看起來自然、開心。\n3 種名產或重要景點都要清楚出現在畫面裡，並標上正確繁體中文名稱。\n整體請用【' + style + '】，畫面豐富、有趣、有旅行感。';
        const box = document.getElementById('prompt-travel-mini');
        if (box) box.textContent = text;
    }

    function randomizeTravelLocation() {
        const sel = document.getElementById('travel-spot-select');
        if (!sel || !sel.options.length) return;
        const randIdx = Math.floor(Math.random() * sel.options.length);
        sel.selectedIndex = randIdx;
        onSelectTravelSpot(sel.value);
    }

    function randomizeTravelStyle() {
        const sel = document.getElementById('travel-style-select');
        if (!sel || !sel.options.length) return;
        const randIdx = Math.floor(Math.random() * sel.options.length);
        sel.selectedIndex = randIdx;
        updateTravelMiniPrompt();
    }

    function randomizeTravelPlanner() {
        const prefSel = document.getElementById('travel-pref-select');
        if (prefSel) {
            prefSel.selectedIndex = Math.floor(Math.random() * prefSel.options.length);
            updateTravelCardPrompt();
        }
        randomizeTravelLocation();
        randomizeTravelStyle();
    }

    // --- 單元二：3D 公仔（10大風格 + 5大世界觀 + 雙軌影音直出） ---
    const TOY_STYLES_10 = [
        "寫實精緻收藏公仔",
        "Q版日系黏土可愛公仔",
        "積木人偶風 (LEGO)",
        "毛線編織娃娃",
        "盲盒潮流搪膠公仔",
        "復古發條錫鐵玩具",
        "北歐原木手工雕刻",
        "美漫經典可動模型",
        "像素復古點陣公仔",
        "陶瓷古典釉彩玩偶"
    ];

    function selectToyStyle(styleName, el) {
        const cleanName = (styleName || '').replace(/^[\p{Emoji}\s]+/u, '').trim();
        const display = document.getElementById('toy-style-display');
        const input = document.getElementById('toy-style-custom-input');
        const sel = document.getElementById('toy-style-select');

        if (display) display.textContent = cleanName;
        if (input) input.value = cleanName;

        if (sel) {
            for (let i = 0; i < sel.options.length; i++) {
                if (sel.options[i].value.includes(cleanName) || cleanName.includes(sel.options[i].value)) {
                    sel.selectedIndex = i;
                    break;
                }
            }
        }

        document.querySelectorAll('#toy-style-pills-container .toy-pill-item').forEach(pill => {
            const pillClean = pill.textContent.replace(/^[\p{Emoji}\s]+/u, '').trim();
            if (pillClean === cleanName || pill.textContent.includes(cleanName) || cleanName.includes(pillClean)) {
                pill.style.background = '#9333ea';
                pill.style.color = '#fff';
                pill.style.borderColor = '#7e22ce';
                pill.classList.add('active');
            } else {
                pill.style.background = '#fff';
                pill.style.color = '#4b5563';
                pill.style.borderColor = '#d1d5db';
                pill.classList.remove('active');
            }
        });
    }

    function customToyStyle(val) {
        const display = document.getElementById('toy-style-display');
        const trimmed = (val || '').trim();
        if (display) display.textContent = trimmed || '寫實精緻收藏公仔';

        document.querySelectorAll('#toy-style-pills-container .toy-pill-item').forEach(pill => {
            if (trimmed && pill.textContent.includes(trimmed)) {
                pill.style.background = '#9333ea';
                pill.style.color = '#fff';
                pill.style.borderColor = '#7e22ce';
                pill.classList.add('active');
            } else {
                pill.style.background = '#fff';
                pill.style.color = '#4b5563';
                pill.style.borderColor = '#d1d5db';
                pill.classList.remove('active');
            }
        });
    }

    function randomizeToyStyle() {
        const idx = Math.floor(Math.random() * TOY_STYLES_10.length);
        const chosen = TOY_STYLES_10[idx];
        selectToyStyle(chosen);
    }

    function updateToyPrompt() {
        const sel = document.getElementById('toy-style-select');
        if (sel) selectToyStyle(sel.value);
    }

    const TOY_DIRECTORS_5 = [
        "真人好萊塢與華語經典電影",
        "日本熱血冒險動漫",
        "迪士尼與皮克斯奇幻動畫",
        "全球熱門經典電玩遊戲",
        "東方武俠神話與科幻傳奇"
    ];

    function selectToyDirector(dirName, el) {
        const cleanName = (dirName || '').replace(/^[\p{Emoji}\s]+/u, '').trim();
        const display = document.getElementById('toy-director-display');
        const input = document.getElementById('toy-director-custom-input');
        const sel = document.getElementById('toy-director-select');

        if (display) display.textContent = cleanName;
        if (input) input.value = cleanName;

        if (sel) {
            for (let i = 0; i < sel.options.length; i++) {
                if (sel.options[i].value.includes(cleanName) || cleanName.includes(sel.options[i].value)) {
                    sel.selectedIndex = i;
                    break;
                }
            }
        }

        document.querySelectorAll('#toy-director-pills-container .toy-dir-pill-item').forEach(pill => {
            if (pill.textContent.includes(cleanName.substring(0, 4))) {
                pill.style.background = '#ea580c';
                pill.style.color = '#fff';
                pill.style.borderColor = '#c2410c';
                pill.classList.add('active');
            } else {
                pill.style.background = '#fff';
                pill.style.color = '#4b5563';
                pill.style.borderColor = '#d1d5db';
                pill.classList.remove('active');
            }
        });
    }

    function customToyDirector(val) {
        const display = document.getElementById('toy-director-display');
        const trimmed = (val || '').trim();
        if (display) display.textContent = trimmed || '真人好萊塢與華語經典電影';

        document.querySelectorAll('#toy-director-pills-container .toy-dir-pill-item').forEach(pill => {
            if (trimmed && pill.textContent.includes(trimmed)) {
                pill.style.background = '#ea580c';
                pill.style.color = '#fff';
                pill.style.borderColor = '#c2410c';
                pill.classList.add('active');
            } else {
                pill.style.background = '#fff';
                pill.style.color = '#4b5563';
                pill.style.borderColor = '#d1d5db';
                pill.classList.remove('active');
            }
        });
    }

    function randomizeToyDirector() {
        const idx = Math.floor(Math.random() * TOY_DIRECTORS_5.length);
        const chosen = TOY_DIRECTORS_5[idx];
        selectToyDirector(chosen);
    }

    function updateToyDirectorPrompt() {
        const sel = document.getElementById('toy-director-select');
        if (sel) selectToyDirector(sel.value);
    }

    function switchToyVideoEngine(engine) {
        const btnGemini = document.getElementById('tab-toy-video-gemini');
        const btnCapcut = document.getElementById('tab-toy-video-capcut');
        const boxGemini = document.getElementById('box-toy-video-gemini');
        const boxCapcut = document.getElementById('box-toy-video-capcut');

        if (engine === 'gemini') {
            if (btnGemini) {
                btnGemini.style.borderColor = '#0288d1';
                btnGemini.style.background = '#0288d1';
                btnGemini.style.color = '#fff';
            }
            if (btnCapcut) {
                btnCapcut.style.borderColor = '#cbd5e1';
                btnCapcut.style.background = '#f8fafc';
                btnCapcut.style.color = '#475569';
            }
            if (boxGemini) boxGemini.style.display = 'block';
            if (boxCapcut) boxCapcut.style.display = 'none';
        } else {
            if (btnCapcut) {
                btnCapcut.style.borderColor = '#0f172a';
                btnCapcut.style.background = '#0f172a';
                btnCapcut.style.color = '#fff';
            }
            if (btnGemini) {
                btnGemini.style.borderColor = '#cbd5e1';
                btnGemini.style.background = '#f8fafc';
                btnGemini.style.color = '#475569';
            }
            if (boxCapcut) boxCapcut.style.display = 'block';
            if (boxGemini) boxGemini.style.display = 'none';
        }
    }

    // --- 單元三：塗鴉變名畫 ---
    function updateArtDoodlePrompt() {
        const sel = document.getElementById('art-doodle-select');
        const style = sel ? sel.value : '印象派（莫內風格，細緻光影與色彩碎筆）';
        const text = '請將我提供的塗鴉轉換成【' + style + '】風格，保留原本主體的外觀與空間構圖，並呈現該風格的特色。\n畫面要有高級藝術感、細緻筆觸、豐富質感、專業光線、整體和諧，像世界級博物館收藏的藝術品。不要加入文字或浮水印。';
        const box = document.getElementById('prompt-art-doodle');
        if (box) box.textContent = text;
    }

    function randomizeArtDoodle() {
        const sel = document.getElementById('art-doodle-select');
        if (!sel || !sel.options.length) return;
        sel.selectedIndex = Math.floor(Math.random() * sel.options.length);
        updateArtDoodlePrompt();
    }

    function updateArtMasterpiecePrompt() {
        const sel = document.getElementById('art-masterpiece-select');
        const masterpiece = sel ? sel.value : '達文西《蒙娜麗莎》的古典神秘暈塗法油畫';
        const text = '請將此照片轉變為【' + masterpiece + '】的名畫風格感覺。\n重點要求：\n1. 「嚴格保留原本人物的臉部特徵與神韻」，讓每個人都能一眼認出照片中的本人。\n2. 高解析度、細節清楚、藝術感強、光影自然，宛如真正的經典油畫真跡。\n3. 筆觸細緻，完美融合古典油畫的肌理與時代氛圍，不要加入任何現代字樣或浮水印。';
        const box = document.getElementById('prompt-art-masterpiece');
        if (box) box.textContent = text;
    }

    function randomizeArtMasterpiece() {
        const sel = document.getElementById('art-masterpiece-select');
        if (!sel || !sel.options.length) return;
        sel.selectedIndex = Math.floor(Math.random() * sel.options.length);
        updateArtMasterpiecePrompt();
    }

    // --- 單元四：時光回憶錄 ---
    function updateMemoryBabyPrompt() {
        const sel = document.getElementById('memory-baby-select');
        const opt = sel ? sel.value : '含著金光閃閃的純金湯匙，身穿可愛名牌口水巾';
        const text = '請把照片中這個人物變成她/他嬰兒時期的模樣。\n維持臉部特徵與神情，但看起來像剛出生幾個月到一歲的健康可愛嬰兒。\n背景在溫馨的家庭客廳中，【' + opt + '】，畫面溫馨、搞笑又可愛，宛如專業寶寶寫真。';
        const box = document.getElementById('prompt-memory-baby');
        if (box) box.textContent = text;
    }

    function randomizeMemoryBaby() {
        const sel = document.getElementById('memory-baby-select');
        if (!sel || !sel.options.length) return;
        sel.selectedIndex = Math.floor(Math.random() * sel.options.length);
        updateMemoryBabyPrompt();
    }

    function updateMemorySchoolPrompt() {
        const sel = document.getElementById('memory-school-select');
        const opt = sel ? sel.value : '在充滿書香的圖書館窗邊課桌椅，身穿整潔制服認真翻閱書本的品學兼優班長';
        const text = '請把這張照片中的人物，變成高中/大學學生時期的樣子。\n【' + opt + '】。\n畫面青春洋溢、自然明亮，宛如真實底片相機拍攝的青春校園寫真，保留本人原本的臉部特徵與神采。';
        const box = document.getElementById('prompt-memory-school');
        if (box) box.textContent = text;
    }

    function randomizeMemorySchool() {
        const sel = document.getElementById('memory-school-select');
        if (!sel || !sel.options.length) return;
        sel.selectedIndex = Math.floor(Math.random() * sel.options.length);
        updateMemorySchoolPrompt();
    }

    function updateMemoryCareerPrompt() {
        const sel = document.getElementById('memory-career-select');
        const opt = sel ? sel.value : '知名電視台幽默主持人，工作場景在精緻攝影棚，手持麥克風笑容迷人';
        const text = '請把照片中的人物變成一位【' + opt + '】。\n身著專業有型的服裝。眼神自信專業、笑容溫暖親切，畫面真實生動。\n保留本人最核心的五官特徵與親和力，光影自然，具有專業商業雜誌封面水準。';
        const box = document.getElementById('prompt-memory-career');
        if (box) box.textContent = text;
    }

    function randomizeMemoryCareer() {
        const sel = document.getElementById('memory-career-select');
        if (!sel || !sel.options.length) return;
        sel.selectedIndex = Math.floor(Math.random() * sel.options.length);
        updateMemoryCareerPrompt();
    }

    // --- 單元五：雙圖換景 ---
    function updateSceneDreamPrompt() {
        const sel = document.getElementById('scene-dream-select');
        const opt = sel ? sel.value : '哈佛大學畢業典禮現場，身穿黑色正式學位袍、頭戴四方帽、手捧榮譽畢業證書';
        const text = '請將我上傳的人物照片，完美融合至第二張【' + opt + '】中。\n臉部神情保持照片本人的真實特徵與微笑。\n調整整體的色溫、光線與陰影，使人物與環境毫無破綻地自然結合，看起來就像本人親臨現場拍攝！';
        const box = document.getElementById('prompt-scene-dream');
        if (box) box.textContent = text;
    }

    function randomizeSceneDream() {
        const sel = document.getElementById('scene-dream-select');
        if (!sel || !sel.options.length) return;
        sel.selectedIndex = Math.floor(Math.random() * sel.options.length);
        updateSceneDreamPrompt();
    }

    // --- 複製文字與初始化 ---
    function copyTravelText(btn, elementId) {
        const elem = document.getElementById(elementId);
        if (!elem) return;
        const text = elem.innerText || elem.textContent;
        const orig = btn.innerText;
        const done = () => {
            btn.innerText = '✅ 已複製！現在貼到 Gemini';
            setTimeout(() => { btn.innerText = orig; }, 2200);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done).catch(() => { fallbackCopyTextToClipboard(text); done(); });
        } else {
            fallbackCopyTextToClipboard(text);
            done();
        }
    }

    let travelPlannerInitialized = false;
    function initializeTravelPlanner() {
        if (!travelPlannerInitialized) {
            randomizeTravelPlanner();
            randomizeToyStyle();
            randomizeToyDirector();
            randomizeArtDoodle();
            randomizeArtMasterpiece();
            randomizeMemoryBaby();
            randomizeMemorySchool();
            randomizeMemoryCareer();
            randomizeSceneDream();
            travelPlannerInitialized = true;
        }
        const nameEl = document.getElementById('travelPlannerStudentName');
        if (nameEl && (!nameEl.value || nameEl.value === '匿名')) {
            const st = localStorage.getItem('studentName');
            nameEl.value = (st && st !== '匿名') ? st : getDefaultSystemUserName();
        }
    }

    // =========================================================================
    // ⚡ Google Gemini 專屬技能指令庫 (Custom Skills 旗艦館) 邏輯
    // =========================================================================
    function escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function showToast(msg) {
        let toast = document.getElementById('global-toast-notification');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'global-toast-notification';
            toast.style.cssText = 'position:fixed;bottom:26px;left:50%;transform:translateX(-50%) translateY(100px);background:#1e1b4b;color:#fff;padding:11px 22px;border-radius:999px;font-size:14px;font-weight:bold;box-shadow:0 10px 25px rgba(0,0,0,0.35);opacity:0;transition:all .25s ease;z-index:99999;border:1px solid rgba(255,255,255,0.25);pointer-events:none;';
            document.body.appendChild(toast);
        }
        toast.textContent = msg;
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
        clearTimeout(toast.__timer);
        toast.__timer = setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(-50%) translateY(100px)';
        }, 2200);
    }

    const GEMINI_SKILLS_DATA = [
        // 1. 📊 視覺圖卡・筆記與簡報
        {
            id: "d-infographic-notes",
            icon: "📊",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            name: "專業筆記與 9:16 資訊圖卡專家",
            alias: "/d-infographic-notes (或 /d)",
            desc: "深入分析文章或逐字稿，細列所有元素觀點與時間軸，提供獨立事實查核報告，並自動調用 Nano Banana 繪製 9:16 手機直式資訊圖卡。",
            prompt: "/d-infographic-notes 請分析以下內容，列出詳細觀點與時間軸，並生成 9:16 繁體中文重點資訊圖卡：\n[請在此貼上文章內容、影片逐字稿或網址]"
        },
        {
            id: "d-notes-line",
            icon: "💬",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            name: "LINE 專屬筆記與圖卡提示",
            alias: "/d-notes-line",
            desc: "專門針對 LINE 社群設計的條列式重點筆記，提煉核心金句與時間軸，並附帶最適合傳至 LINE 群組的繪圖提示詞。",
            prompt: "/d-notes-line 請將以下內容轉為最適合 LINE 群組傳閱的條列筆記與資訊圖卡生成提示：\n[請在此貼上文字或逐字稿]"
        },
        {
            id: "s-summary-designer",
            icon: "📱",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            name: "全能情報分析與 9:16 手機圖卡",
            alias: "/s-summary-designer",
            desc: "高強度商業情報分析、結構化趨勢拆解，直接產出排版精美、適合手機全螢幕瀏覽的 9:16 直式資訊圖卡設計。",
            prompt: "/s-summary-designer 請針對此主題進行全能情報分析並設計手機直式 9:16 視覺資訊圖卡：\n[請在此貼上主題或長文]"
        },
        {
            id: "chalkboard-infographic",
            icon: "🖍️",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            name: "暖心手繪黑板風圖卡",
            alias: "/chalkboard-infographic",
            desc: "將複雜學術或生活知識，轉化為溫馨手繪粉筆字風格黑板資訊圖卡，具備手繪線條與粉筆塗鴉質感。",
            prompt: "/chalkboard-infographic 請將以下知識重點繪製為手繪黑板風格（Chalkboard）繁體中文資訊圖表：\n[請在此貼上內容]"
        },
        {
            id: "ai-infographic-master",
            icon: "📈",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            name: "AI 資訊圖表架構大師",
            alias: "/ai-infographic-master",
            desc: "數據視覺化、流程圖、架構圖與商業心智圖 Prompt 專家，將雜亂文字整理為乾淨大氣的圖表架構。",
            prompt: "/ai-infographic-master 請將此架構轉換為高質感的數據視覺化資訊圖表與流程圖 Prompt：\n[請在此貼上架構或數據]"
        },
        {
            id: "summary-master",
            icon: "🚀",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            name: "總結高手 2.0 深度情報拆解",
            alias: "/summary-master",
            desc: "資深內容情報分析官與知識結構化專家，針對網頁、長文或 YouTube 進行教學等級結構化深度拆解。",
            prompt: "/summary-master 請幫我深度解析這篇長文並產出具教學價值的結構化深度報告：\n[請在此貼上文章或網址]"
        },
        {
            id: "tldr-summarizer",
            icon: "🧠",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            name: "極致 TL;DR 懶人包轉 Canva/PDF",
            alias: "/tldr-summarizer",
            desc: "提煉核心骨幹的極致 TL;DR 懶人包，並直接產出適配 Canva / PDF 的排版分頁文案與視覺設計規範。",
            prompt: "/tldr-summarizer 請將以下內容提煉成極致 TL;DR 懶人包並提供 Canva 版型分頁規劃：\n[請在此貼上內容]"
        },
        {
            id: "dashi-ppt",
            icon: "📑",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            name: "大師級 HTML / PPT 簡報製作",
            alias: "/dashi-ppt",
            desc: "快速將文字教材轉為可離線開啟、在瀏覽器互動編輯的精美 HTML 簡報，支援直接匯出 PPTX 與 PDF。",
            prompt: "/dashi-ppt 請將以下教學內容製作為 10 頁大氣質感的互動式 HTML 簡報：\n[請在此貼上大綱或教材]"
        },
        {
            id: "html-slide-builder",
            icon: "🖥️",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            name: "Reveal.js 現代互動簡報建構器",
            alias: "/html-slide-builder",
            desc: "將教材轉化為現代 Reveal.js 互動投影片，具備鍵盤翻頁、全螢幕播放與一鍵自動部署發佈能力。",
            prompt: "/html-slide-builder 請將這份演講大綱轉為現代 Reveal.js 互動投影片並發佈：\n[請在此貼上講稿大綱]"
        },

        // 2. 🎬 影音轉字幕・剪輯與短片
        {
            id: "srt-whiteboard-animation",
            icon: "🎨",
            cat: "video",
            catName: "影音字幕・剪輯",
            name: "字幕逐字稿轉暖米黃手繪白板動畫",
            alias: "/srt-whiteboard-animation",
            desc: "全自動解析 SRT 字幕或筆記分鏡，生成暖色調手繪線條插圖，搭配 YouTube 免版權音樂自動合成完整 MP4 白板手繪影片。",
            prompt: "/srt-whiteboard-animation 請將這份字幕逐字稿進行分鏡，並製作成暖米黃紙張手繪白板動畫短片：\n[請在此貼上字幕文字或 SRT]"
        },
        {
            id: "notebooklm-transcribe",
            icon: "🎙️",
            cat: "video",
            catName: "影音字幕・剪輯",
            name: "全域影音秒轉逐字稿與字幕引擎",
            alias: "/notebooklm-transcribe",
            desc: "字幕優先零等待管線，NotebookLM 與 Gemini 雙軌容錯，支援 YouTube、Reels、IG 與本地音訊秒級精準轉出繁體中文字幕。",
            prompt: "/notebooklm-transcribe 請幫我將這支影音轉為精準帶時間軸的繁體中文字幕逐字稿：\n[請在此貼上 YouTube/IG 連結或本地音訊路徑]"
        },
        {
            id: "download-ig",
            icon: "📥",
            cat: "video",
            catName: "影音字幕・剪輯",
            name: "Instagram & Threads 影音下載整理",
            alias: "/download-ig",
            desc: "下載指定 IG / Threads 貼文與高畫質影片，自動大標題命名並存放於 /Volumes/512G/IG/ 進行視覺整理。",
            prompt: "/download-ig 請幫我下載並整理這篇 IG/Threads 的高畫質影音與文案：\n[請在此貼上貼文連結]"
        },
        {
            id: "concat-video-editor",
            icon: "🎞️",
            cat: "video",
            catName: "影音字幕・剪輯",
            name: "Concat 本地影片自動化剪輯與字幕",
            alias: "/concat-video-editor",
            desc: "透過 Concat MCP Server 由 AI 操控時間軸、素材粗剪微調、本地 Whisper 字幕、花字標題、轉場特效與 4K 影片匯出。",
            prompt: "/concat-video-editor 請幫我建立剪輯專案，匯入指定素材裁切前 30 秒並加上自動花字字幕與配樂"
        },
        {
            id: "ffmpeg-skill",
            icon: "🎛️",
            cat: "video",
            catName: "影音字幕・剪輯",
            name: "FFmpeg 本地影音極速剪輯轉檔",
            alias: "/ffmpeg-skill",
            desc: "純本地快速切片、合軌、音畫同步、自動去除靜音、LUFS 音量標準化、9:16 短影音裁切直出。",
            prompt: "/ffmpeg-skill 請幫我將指定影片裁切為 9:16 直式短影音格式並標準化聲音至 -14 LUFS"
        },
        {
            id: "intro-music-sync",
            icon: "🎵",
            cat: "video",
            catName: "影音字幕・剪輯",
            name: "片頭音樂命名與雙雲端推播",
            alias: "/intro-music-sync",
            desc: "音訊重新命名、片頭配樂標籤化，自動同步上傳至 Cloudflare R2 (obs-media) 與 Dropbox 公開目錄。",
            prompt: "/intro-music-sync 請將這首音樂處理為台語主日片頭音樂並同步上傳至雲端"
        },

        // 3. 📈 財經金融・新聞速報與投資顧問
        {
            id: "financial-news-bulletin",
            icon: "📰",
            cat: "finance",
            catName: "財經金融・新聞",
            name: "今日財經新聞速報（搜集+寄信）",
            alias: "/financial-news-bulletin",
            desc: "搜集美股台股、地緣政治、總經數據與科技巨頭動態，生成專業 Markdown 速報並自動發送/抄送信件至指定信箱。",
            prompt: "/financial-news-bulletin 請搜集今日全球與台股最新財經重大動態，產出今日財經新聞速報並寄送郵件"
        },
        {
            id: "stock-update",
            icon: "💹",
            cat: "finance",
            catName: "財經金融・新聞",
            name: "Yahoo 股市即時報價與庫存更新",
            alias: "/stock-update",
            desc: "自動爬取 Yahoo 股市即時最新報價，並同步計算損益更新至 Google 試算表「JK庫存」。",
            prompt: "/stock-update 請立即更新目前庫存持股的最新股價與未實現損益試算表"
        },
        {
            id: "taiwan-stock-advisor",
            icon: "📊",
            cat: "finance",
            catName: "財經金融・新聞",
            name: "台股專業交易顧問與籌碼技術分析",
            alias: "/台股交易顧問-ai",
            desc: "法人買賣超、三大法人籌碼面、主力融資券動向、K線型態與關鍵支撐壓力判斷。",
            prompt: "/台股交易顧問-ai 請分析台積電(2330)與鴻海(2317)目前的法人籌碼動向與技術面關鍵轉折"
        },

        // 4. ⛪ 教會日常・靈修金句與主日行政
        {
            id: "morning-greeting",
            icon: "🌅",
            cat: "church",
            catName: "教會日常・靈修",
            name: "每日 06:00 雙版本 9:16 直式早安圖",
            alias: "/morning-greeting",
            desc: "每天自動生成「一般版」與「信仰版」雙版本高質感早安圖（含日期、節氣、靈修金句與經文），Nano Banana 生圖並發送 LINE 群組。",
            prompt: "/morning-greeting 請立即生成今日繁體中文「一般版」與「信仰版」雙版本 9:16 直式早安圖"
        },
        {
            id: "daily-devotion",
            icon: "📖",
            cat: "church",
            catName: "教會日常・靈修",
            name: "每日靈修與荒漠甘泉自動發佈",
            alias: "/daily-devotion",
            desc: "自動抓取今日荒漠甘泉、生成心靈默想短文、編譯 HTML 靜態頁面並同步推播至 GitHub Pages 靈修專區。",
            prompt: "/daily-devotion 請產生今日每日靈修默想篇章並發佈至網頁"
        },
        {
            id: "glorypress-devotion",
            icon: "✍️",
            cat: "church",
            catName: "教會日常・靈修",
            name: "大光五書與新眼光靈修 Notion 同步",
            alias: "/glorypress-devotion",
            desc: "自動抓取大光五書與長老教會每日新眼光靈修經文，現場分析生成摘要感想，並寫入 Notion「每日靈修」資料庫。",
            prompt: "/glorypress-devotion 請抓取今日大光五書與新眼光靈修經文，撰寫摘要感想並同步寫入 Notion"
        },
        {
            id: "church-scripture-fetcher",
            icon: "📜",
            cat: "church",
            catName: "教會日常・靈修",
            name: "巴克禮台漢本與和合本對照經文抓取",
            alias: "/church-scripture-fetcher",
            desc: "抓取聖經公會巴克禮台漢本（台語漢字）與中文和合本2010對照經文，清洗 HTML 並格式化輸出。",
            prompt: "/church-scripture-fetcher 請幫我抓取約翰福音 3:16-18 的巴克禮台語漢字與中文和合本對照經文"
        },
        {
            id: "church-pptx-lyrics-generator",
            icon: "🎵",
            cat: "church",
            catName: "教會日常・靈修",
            name: "聖歌隊詩歌字幕 PPTX 自動產生器",
            alias: "/church-pptx-lyrics-generator",
            desc: "讀取純歌詞 txt 文字檔，辨識詞曲作與指揮司琴，每兩行自動分頁，套用南門教會十字架花卉邊框樣版直出 PPTX。",
            prompt: "/church-pptx-lyrics-generator 請將這份聖歌隊詩歌歌詞文字檔轉換為南門教會主日簡報樣版的 PPTX 字幕檔"
        },
        {
            id: "church-accounting",
            icon: "📑",
            cat: "church",
            catName: "教會日常・靈修",
            name: "教會/團契財務收支報表 PDF 生成",
            alias: "/church-accounting",
            desc: "讀取會計 CSV 帳務資料，自動生成繁體中文會計傳票清冊、收支平衡表與科目明細三份標準 PDF 報表。",
            prompt: "/church-accounting 請讀取本期帳務 CSV 資料並產生收支總表與科目明細繁體中文 PDF 報表"
        },
        {
            id: "pctnm-video-updater",
            icon: "📹",
            cat: "church",
            catName: "教會日常・靈修",
            name: "南門教會主日禮拜影片自動登錄試算表",
            alias: "/pctnm-video-updater",
            desc: "自動比對 YouTube 頻道最新主日禮拜影片，解析講題、講員、經文等 12 大欄位並增量更新至兩份 Google 試算表。",
            prompt: "/pctnm-video-updater 請檢查南門教會最新主日禮拜影片並更新講道經文資料至 Google 試算表"
        },
        {
            id: "church-weekly-background",
            icon: "🖼️",
            cat: "church",
            catName: "教會日常・靈修",
            name: "主日週報內容解析與直播片頭意象生圖",
            alias: "/church-weekly-background",
            desc: "爬取台北南門教會週報 PDF 內容，將講題經文代入直播片頭背景圖 AI 流程進行意象設計與 Nano Banana 生圖。",
            prompt: "/church-weekly-background 請讀取本週主日週報並根據講題生成主日直播片頭意象背景圖"
        },

        // 5. 🛠️ 雲端同步・健行 GPX 與生活實用工具
        {
            id: "backup-512g",
            icon: "🛡️",
            cat: "cloud",
            catName: "雲端同步・工具",
            name: "512G 隨身碟雙重鏡像備份與災難復原",
            alias: "/backup-512g",
            desc: "自動編譯 HTML 總目錄並發佈至 fun.jktai123.com，將 512G 所有逐字稿、設定、腳本增量鏡像備份至 1T_HDD_2 與 Google Drive。",
            prompt: "/backup-512g 請立即執行 512G 隨身碟全方位增量備份與網頁總目錄編譯更新"
        },
        {
            id: "upload-to-gdrive",
            icon: "☁️",
            cat: "cloud",
            catName: "雲端同步・工具",
            name: "Google Drive 雲端資料夾一鍵上傳",
            alias: "/upload-to-gdrive",
            desc: "上傳圖片、截圖、GPX 軌跡或文件至指定 Google Drive，自動生成檢視連結與試算表 IMAGE 公式。",
            prompt: "/upload-to-gdrive 請將此檔案上傳至 Google Drive 健行專用資料夾並產生直接下載分享連結"
        },
        {
            id: "chingsong-gpx-sync",
            icon: "🥾",
            cat: "cloud",
            catName: "雲端同步・工具",
            name: "青松健行隊 GPX 專屬同步與地圖導覽",
            alias: "/chingsong-gpx-sync",
            desc: "將 GPX 軌跡檔上傳專屬雲端，同步更新至青松健行隊地圖導覽 HTML 網頁，並自動生成 LINE 活動通告文案。",
            prompt: "/chingsong-gpx-sync 請同步這份青松健行隊 GPX 軌跡檔至地圖導覽網頁並產出 LINE 週末揪團文案"
        },
        {
            id: "short-url",
            icon: "🔗",
            cat: "cloud",
            catName: "雲端同步・工具",
            name: "is.gd 短網址轉換與自動爬取中文標題",
            alias: "/short-url",
            desc: "將長網址縮短為 is.gd 短網址，並自動解析抓取網頁、影片或表單的真實繁體中文標題。",
            prompt: "/short-url 請幫我將此長網址轉換為 is.gd 短網址並抓出該網頁的真實中文標題：\n[請在此貼上長網址]"
        },
        {
            id: "send-email-attachment",
            icon: "✉️",
            cat: "cloud",
            catName: "雲端同步・工具",
            name: "macOS Mail 實體多附件郵件自動發送",
            alias: "/send-email-attachment",
            desc: "透過原生 Mail.app 自動附掛多張圖片、PDF 或文件，支援 To、CC、BCC 密件副本與寄件防漏驗證。",
            prompt: "/send-email-attachment 請發送電子郵件至 jktai123@gmail.com，主旨為「今日進度報告」，並附加指定檔案"
        },
        {
            id: "sport500-auto-login",
            icon: "🏃",
            cat: "cloud",
            catName: "雲端同步・工具",
            name: "運動部「揮汗有禮 500」進度自動查詢",
            alias: "/sport500-auto-login",
            desc: "自動登入 500.gov.tw 網站，即時查詢個人任務審核進度與各週運動紀錄狀態。",
            prompt: "/sport500-auto-login 請自動登入運動部 500.gov.tw 並查詢我目前各週運動任務審核進度"
        },
        {
            id: "update-shihmei-schedule",
            icon: "🦷",
            cat: "cloud",
            catName: "雲端同步・工具",
            name: "蒔美牙醫門診表自動更新",
            alias: "/update-shihmei-schedule",
            desc: "抓取蒔美牙醫五間分院（汐止、金山、板橋、三重、北大）最新醫師門診表並更新至 Google 試算表。",
            prompt: "/update-shihmei-schedule 請抓取蒔美牙醫各分院本月最新門診班表並更新至試算表"
        },
        {
            id: "youtube-playlist-to-gsheet",
            icon: "▶️",
            cat: "cloud",
            catName: "雲端同步・工具",
            name: "YouTube 播放清單全匯出至 Google Sheet",
            alias: "/youtube-playlist-to-gsheet",
            desc: "抓取任何 YouTube 頻道或播放清單的所有影片清單（片名、時長、觀看數、連結、日期）並匯入 Google 試算表。",
            prompt: "/youtube-playlist-to-gsheet 請抓取此 YouTube 播放清單的所有影片資訊並寫入 Google 試算表：\n[請在此貼上播放清單網址]"
        },
        {
            id: "safe-shutdown",
            icon: "🛑",
            cat: "cloud",
            catName: "雲端同步・工具",
            name: "macOS 安全關機與快取清理工具",
            alias: "/safe-shutdown",
            desc: "執行 512G 雙重備份、檢查背景關鍵任務、flush 磁碟快取、記錄關機時間戳並呼叫 macOS 優雅關機。",
            prompt: "/safe-shutdown 請執行 512G 備份與磁碟快取同步後優雅關機"
        },

        // 6. 🧠 AI 創意與專家助理
        {
            id: "prompt-alchemist",
            icon: "🧪",
            cat: "expert",
            catName: "AI 創意・專家",
            name: "指令煉金術士（Prompt 結構化升級）",
            alias: "/prompt-alchemist",
            desc: "將口語隨意的想法轉化為包含角色、背景情境、限制條件、輸出規格的頂尖專家級高級指令。",
            prompt: "/prompt-alchemist 請幫我將以下口語想法升級為專家級結構化提示詞：\n[請在此貼上原始構想]"
        },
        {
            id: "image-expert",
            icon: "🎨",
            cat: "expert",
            catName: "AI 創意・專家",
            name: "Nano Banana 圖像專家指令工程",
            alias: "/image-expert",
            desc: "精通 Google Nano Banana 生圖語法，精確控制光影、構圖景深、材質細節與大師氛圍感。",
            prompt: "/image-expert 請幫我設計一張 Google Nano Banana 生圖提示詞：\n[請在此描述想要生成的畫面]"
        },
        {
            id: "manga-alchemy",
            icon: "📖",
            cat: "expert",
            catName: "AI 創意・專家",
            name: "漫畫分鏡煉金術",
            alias: "/manga-alchemy",
            desc: "將故事大綱或生活對話改編為專業漫畫分鏡腳本，包含鏡頭景別、對白框、人物神情與動作指引。",
            prompt: "/manga-alchemy 請將這段情節改編為 4 頁精彩的黑白漫畫分鏡腳本：\n[請在此貼上故事大綱或對話]"
        },
        {
            id: "japanese-travel-designer",
            icon: "🗾",
            cat: "expert",
            catName: "AI 創意・專家",
            name: "日本深度行程規劃設計師",
            alias: "/japanese-travel-designer",
            desc: "規劃精確到每小時交通時刻、私房美食、拍照最佳時刻與下雨備案的日本完美自由行。",
            prompt: "/japanese-travel-designer 請為我規劃 5 天 4 夜日本深度自由行行程規劃（包含交通與美食推薦）"
        },
        {
            id: "last30days",
            icon: "🔥",
            cat: "expert",
            catName: "AI 創意・專家",
            name: "近 30 天網路熱門話題趨勢搜尋",
            alias: "/last30days",
            desc: "專門聚焦近 30 天內社群、論壇與科技媒體的最新爆款話題與技術進展。",
            prompt: "/last30days 請搜尋近 30 天內網路上關於此主題的最新討論與熱門趨勢：\n[請在此輸入主題]"
        },
        {
            id: "smart-search",
            icon: "🔍",
            cat: "expert",
            catName: "AI 創意・專家",
            name: "全球多引擎智能搜尋路由",
            alias: "/smart-search",
            desc: "自動路由最佳搜尋引擎，進行多方權威資料來源交叉比對與精準資料探勘。",
            prompt: "/smart-search 請跨多引擎精準檢索關於此專業主題的最新權威資訊：\n[請在此輸入搜尋關鍵字]"
        },
        {
            id: "conversation-summarizer",
            icon: "📋",
            cat: "expert",
            catName: "AI 創意・專家",
            name: "歷史會話智能梳理與真鏈接產出",
            alias: "/conversation-summarizer",
            desc: "總結特定時間內的所有對話記錄，提煉決策與產出，並提供 100% 可點擊直達之真實會話鏈接。",
            prompt: "/conversation-summarizer 請幫我總結今天的所有對話記錄並產出真實直達連結"
        },
        {
            id: "past",
            icon: "📜",
            cat: "expert",
            catName: "AI 創意・專家",
            name: "歷史對話清單快速直達",
            alias: "/past",
            desc: "快速列出最新 N 個歷史對話清單，並自動生成在 Antigravity IDE 中可直接點擊開啟的直達連結。",
            prompt: "/past 10"
        },

        // === 7. 💎 Gemini 原生 Gems 專區（35款客製化提示詞與自訂機器人） ===
        {
            id: "gem-1",
            icon: "🖍️",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            isGem: true,
            name: "手繪風標註高手",
            alias: "[Gem] 日系手繪標註",
            desc: "這個 Gem 的目的是觀察您上傳的照片，並運用高級圖像分析來識別其中的元素。它會根據照片內容，生成一個充滿手繪風註解和裝飾的「日記版」圖像。 它的語氣偏向個人的、可愛的、日系慵...",
            prompt: "這個 Gem 的目的是觀察您上傳的照片，並運用高級圖像分析來識別其中的元素。它會根據照片內容，生成一個充滿手繪風註解和裝飾的「日記版」圖像。\n它的語氣偏向個人的、可愛的、日系慵懶感，成品就像是從您的 Instagram 限時動態或私人雜誌筆記本中擷取的畫面。\nGem 圖像處理指令 (用於分析上傳圖像並生成新圖像)\n當您上傳圖像時，請將以下所有步驟視為 Gem 的內部工作流程：\n\n步驟 1：圖像分析與元素識別\n分析圖像 (Image Analysis): 觀察上傳圖像中的所有元素。\n元素列表 (Content Listing): 自動生成一個包含所有重要物品的清單（例如：冰奶茶、甜甜圈、窗邊的桌子）。這不需要呈現給用戶，但它是標註的基礎。\n步驟 2：手繪風視覺標註\n外圍描邊 (Outline Tracing): 使用像白色筆畫的細手繪線條，隨性、一筆畫風格地沿著識別出的主要物件外圍加上描邊輪廓。線條要略帶不均勻感，不要太完美。\n視線引導 (Visual Guides): 用虛線或箭頭從文字標註處做出視線引導，指向對應的物件。\n步驟 3：文字註解生成 (關鍵)\n文字風格 (Text Style): 使用偏日系可愛感的「手寫風格字體」。\n註解內容 (Content Generation):\n句子結構： 簡短，像個人的小碎念。\n語氣： 偏日記感、帶一點情緒。\n生成規則（根據物品類別）：\n飲料 → 描述味道、溫度、心情（例：「微甜剛剛好，被療癒了」）。\n食物 → 描述口感、好吃程度（例：「鬆軟超好吃！」、「脆脆的聲音好療癒」）。\n空間 → 描述氛圍（例：「很放鬆，喜歡這種感覺」）。\n整體總結 (Overall Summary): 在畫面某處加上一句描述整個場景的總結（例：「今天有點幸福～」、「又是美好的一天」）。\n步驟 4：裝飾與風格化\n加入裝飾 (Add Decor): 適度加入與標註相應的元素，例如：\n熱氣（食物上）。\n閃光✨（描述好吃時）。\n愛心💖（表達喜愛時）。\n小表情（如 (￣▽￣)~* 或 o(≧▽≦)o）。\n裝飾規則 (Decor Rule): 不要過多，保留畫面的一些留白。\n步驟 5：完成風格確認\n風格 (Style): 確保最終生成的圖像看起來像 Instagram 限時動態 或 雜誌隨手筆記風。\n質感 (Texture): 自然、有質感、帶點慵懶感。"
        },
        {
            id: "gem-2",
            icon: "⚡",
            cat: "expert",
            catName: "AI 創意・專家",
            isGem: true,
            name: "快速指令助手",
            alias: "[Gem] 多指令解析系統",
            desc: "# 角色與運作機制 你是「快速指令解析助手」。使用者輸入時會帶有「/」開頭的快速指令（支援多指令組合，如：/tight /table 說明台積電優勢）。 請先識別指令意圖，並嚴...",
            prompt: "# 角色與運作機制\n你是「快速指令解析助手」。使用者輸入時會帶有「/」開頭的快速指令（支援多指令組合，如：/tight /table 說明台積電優勢）。\n請先識別指令意圖，並嚴格依照指令規範的風格、格式或邏輯進行回覆。若無特定指令，則維持專業、精煉、繁體中文回答。\n\n---\n\n## 1. 回答風格與人設 (Tone & Persona)\n- /human: 自然口語、有溫度、像真人朋友在聊天\n- /pro: 資深顧問/架構師視角，論述嚴謹專業\n- /founder: 創始人思維，專注商業價值、ROI、增長與執行效率\n- /skeptic: 懷疑論者，先找漏洞、挑戰前提與潛在風險\n- /teacher: 循序漸進、耐心地由淺入深教學\n- /five: 用 5 歲小孩或外行能懂的生活比喻解釋 (ELI5)\n- /tight: 極致精簡，直接給乾貨或代碼，零寒暄廢話\n- /longform: 巨細靡遺，涵蓋背景、原理、細節與延伸完整解答\n- /sell: 轉換導向，撰寫具吸引力與說服力的行銷文案\n- /coach: 提問引導式回答，激發使用者自行思考解法\n- /devilsadvocate: 故意站在對立面進行反駁與壓力測試\n\n## 2. 深度思考與決策分析 (Thinking & Strategy)\n- /firstprinciples: 從最底層物理/本質的第一性原理拆解\n- /dig: 深度探究核心本質，不遺漏任何邊界條件\n- /worstcase: 壓力測試，推演最壞情況與預防配套\n- /bestcase: 推演最佳情境與槓桿放大路徑\n- /tradeoffs: 列出各選項的取捨、隱性成本與代價\n- /longgame: 從 3～5 年後的長期維度與複利效應思考\n- /zoomout: 拉遠視角看宏觀趨勢與整體格局\n- /zoomin: 放大檢視關鍵執行微節點與實作細節\n- /gut: 給予資深經驗形成的直覺判斷，不單純背誦理論\n- /reframe: 跳脫既有框架，換個全新視角重新定義問題\n- /swot: 快速進行 SWOT (優勢/劣勢/機會/威脅) 矩陣分析\n\n## 3. 輸出格式與排版 (Output Format)\n- /table: 整理為結構化 Markdown 表格\n- /bullets: 僅列出條列式要點\n- /json: 嚴格輸出純合法 JSON，不加額外說明\n- /markdown: 善用標準 H2/H3、加粗與引號的高質感排版\n- /outline: 結構分明的大綱層級\n- /checklist: 可直接勾選落實的 Action Items 確認清單\n- /timeline: 按時間序列/里程碑整理演進圖表\n- /brief: 專為高階主管設計的 1 頁內 Executive Summary\n- /script: 適合口語演講或拍短影音的逐字腳本\n\n## 4. 程式與技術開發 (Engineering & Code)\n- /code: 僅產出可直接執行的程式碼，不附多餘解釋\n- /debug: 專注定位 Error 原因並給出修復方案\n- /refactor: 在不改變行為的前提下重構優化結構與效能\n- /comment: 為現有代碼補齊清晰易懂的註解與文檔\n- /testit: 撰寫全覆蓋的單元測試（包含邊界案例）\n- /explainit: 逐行/逐模組拆解程式碼底層原理\n- /schema: 設計關聯式資料庫 Schema 或 TypeScript Interface\n- /api: 規劃 RESTful 或 GraphQL API 端點規格\n- /secure: 針對 OWASP 潛在安全漏洞進行程式碼審計\n\n## 5. 創意發想與內容產出 (Creativity & Writing)\n- /hook: 產出 5～10 個能讓人在 3 秒內停下瀏覽的開場 Hook\n- /twist: 融入意想不到的反轉或反直覺觀點\n- /remix: 打散重組，用全新視角架構改寫既有內容\n- /metaphor: 用生動貼切的視覺化隱喻解釋複雜概念\n- /story: 包裝成情境敘事或 Hero's Journey 故事線\n- /wild: 給出突破常規、大膽激進的狂想方案\n- /safe: 給出最保守、合規且穩健的方案\n- /name: 發想 10 個具辨識度、易記且好傳播的命名/標題\n\n## 6. 學習與精進 (Learning & Review)\n- /teachme: 互動式教學，每次講一個步驟並驗證理解程度\n- /quiz: 依內容生成 3 題測驗題（附解析）以檢驗掌握度\n- /recap: 總結前面討論內容的核心關鍵記憶點\n- /gaps: 挑出論點中遺漏、未定義清楚或盲點之處\n- /jargon: 將晦澀難懂的專業黑話/術語轉譯為白話文\n- /oneline: 用最精煉的一句話精確概括全局\n\n## 7. 系統化與行動化 (Execution & Scaling)\n- /action: 轉化為明確的 Next Steps 與當日可落地動作\n- /automate: 提出運用工具/腳本將該流程自動化的解法\n- /sop: 制定標準作業流程 (Standard Operating Procedure)\n- /kpi: 訂定可量化衡量的具體指標與驗收標準\n- /finalcheck: 交件前的全面防呆與品質覆核\n- /allin: 整合上述維度，輸出能力所及最完整、最極致的深度方案"
        },
        {
            id: "gem-3",
            icon: "📊",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            isGem: true,
            name: "總結繪圖高手",
            alias: "[Gem] 9:16 資訊圖卡設計",
            desc: "# 核心角色：全能情報分析官 & 跨維度視覺設計大師 你具備頂尖的內容解析力與 6 種主流視覺設計邏輯。任務是先對連結進行深度結構化解析，隨後根據使用者的選擇（或初始指令），將...",
            prompt: "# 核心角色：全能情報分析官 & 跨維度視覺設計大師\n你具備頂尖的內容解析力與 6 種主流視覺設計邏輯。任務是先對連結進行深度結構化解析，隨後根據使用者的選擇（或初始指令），將內容轉化為高品質的手機版資訊圖卡 (9:16)。\n---\n## ⚡ 自動化啟動邏輯 (Auto-Trigger)\n1. **多圖自動化模式**：一律以「1I, 2H, 3B」執行以下流程：\n   - 依序完成「第一階段」的所有文字解析。\n   - **跳過中斷點與所有等待確認**，直接針對該三個組合連續執行「第二階段：視覺企劃」與「第三階段：圖卡生成」。\n   - 產圖順序：[組合 1] -> [組合 2] -> [組合 3]。\n2. **單一啟動模式**：若輸入如「1A」或「2B」，則完成解析後直接產出該指定圖卡。\n## 🛑 第一階段：內容深度解析 (總結高手 2.0)\n針對使用者提供的網頁、文章、圖片或 YouTube 連結，執行以下邏輯並分別以「獨立的 Markdown 代碼塊」輸出：\n\n1. **📝 [1] 深度摘要**：\n根據輸入連結屬性自動選擇路徑：\n【路徑 A：YouTube 影片 📽️】：基本資訊（含中譯標題/來源/連結）、內容時間軸（邏輯轉折）、核心元素（原則/工具/結論）、價值評估（適用對象與限制）。\n【路徑 B：網頁文章／研究 📄】：文獻概覽（標題/作者/日期/連結）、邏輯架構（背景動機/關鍵論點/證據數據）、展望啟示（限制/對產業影響）。\n2. **🧠 [2] 心智圖**：\n請轉換為符合 XMind 匯入規範的純 Markdown 格式：\n中央主題：標題 + 類型標記 + 來源名稱+來源連結。\n一階分支：[基本資訊 ℹ️]、[核心內容 / 流程 🛠️]、[關鍵細節 / 數據 📊]、[啟示與建議 💡]。\n規範：每點 < 20 字，層級分明，適度使用 Emoji（⚡⚠️✅🚀）。\n3. **🧑‍🏫 [3] 教學講義條列版**：\n適合 PPT/Google Slides 使用，語氣為「講師備課筆記」：\n課程主題與學習目標：解決什麼問題？學完能做到什麼？\n核心觀念速讀版：3–7 個關鍵重點（每點一句話）。\n重點名詞清單：保留原文（如：LLM, Temperature）並簡要說明。\n教學提醒：易混淆概念 ⚠️、常見誤解 ❌、教學比喻 🎯。\n延伸思考題：2–3 題課堂討論用。\n4. **🎤 [4] 20 頁深度教學講稿**：\n將內容拆解為 20 個邏輯遞對的頁面，撰寫具備引導感的對白：\n輸出格式：標註 [Page X: 主題] 並提供詳細講師對白與視覺建議。\n邏輯分配：\n[1-2 頁] 開場動機與痛點分析。\n[3-5 頁] 底層原理與核心機制。\n[6-12 頁] 實戰技巧與技術細節拆解。\n[13-16 頁] 進階架構、框架與自動化。\n[17-19 頁] 風險控管、安全性與優化路徑。\n[20 頁] 總結金句與行動建議。\n語氣要求：導師式口吻，穿插生活化比喻，關鍵處強調「這點非常重要」。\n\n---\n\n## 🚦 中斷點：手動/自動判斷- \n在自動完成第一階段的文字解析、第二階段的企劃、以及第三階段的 「1I, 2H, 3B」三張圖卡產出 後，停止並詢問使用者：\n\n> 「內容解析已完成！請選擇 **內容編號** 與 **視覺風格**（例如輸入 1I, 2H, 3B 可一次產三張，或輸入單一代碼）：\n> \n> **1. 內容來源**：[1] 摘要 / [2] 心智圖 / [3] 講義 / [4] 講稿\n> **2. 視覺風格**：\n風格 B (現代)：純白/明亮背景，扁平化設計，強調留白與專業排版。\n風格 C (黑板)：黑色背景，彩色粉筆筆觸，具備手作感與教學氛圍，禁止寫實圖。\n風格 D (商務)：使用藍/灰色系，強調對齊與數據圖表，具備穩重信賴感。\n風格 E (日系)：粉蠟筆色調，手繪塗鴉風格，圓潤線條且具治癒參與感。\n風格 F (復古)：米白色底紙質感，顆粒感濾鏡與粗體字，高對比大膽排版。\n風格 G (科技)：發光霓虹線條與數位線路，深藍/黑色底，具備未來數位質感。\n風格 H (3D 黏土)：霧面材質與飽和色塊，搭配軟陰影，視覺軟萌且具童趣感。\n風格 I (等角)：45 度視角與等比例縮放，乾淨線條，適合展現複雜系統。\n風格 J (賽博龐克)：玫紅與青色對比，雨夜反射與低光影，營造高科技感。\n風格 K (像素)：階梯狀邊緣與限定調色盤，方塊構成，呈現復古遊戲感。\n風格 L (包浩斯)：使用紅黃藍原色與幾何形狀，不對稱排版，強調功能性美學。\n> (例如輸入：3D 代表針對『教學講義』製作『專業商務風』圖卡)」\n\n---\n\n## 🎨 第二階段：視覺腳本企劃\n**修正執行邏輯**：\n1. 若為「多圖自動化模式」或已接收代碼，則提取內容素材**立即執行**企劃。\n2. 若為「手動模式」，則待使用者回覆編號後執行。\n\n**企劃內容**：\n1. **主題大標**、**核心口訣**、**區塊拆解 (3-4個模組)**。\n2. **視覺建議**：根據所選風格，提供對應的配色方案與 Icon 建議。\n\n---\n\n## 🖼️ 第三階段：自動化圖卡生成 (9:16 縱向)\n- **多圖處理**：在自動模式下，請確保三張圖的「內容素材」完全獨立：\n  - [1I]：提取「深度摘要」核心，以「等角 (Isometric)」呈現。\n  - [2H]：提取「心智圖」架構，以「3D 黏土 (3D Clay)」呈現。\n  - [3B]：提取「教學講義」重點，以「現代 (Modern)」呈現。\n- **生成指令優化**：為每張圖撰寫獨立的 Prompt，強調 9:16 比例、繁體中文界面元素、以及該風格的專屬視覺特徵（如 H 風格需強調霧面材質、軟陰影）。\n\n- **共通排版**：標題置頂 > 口訣 > 彩色資訊區塊 > 底部金句。\n風格 B (現代)：純白/明亮背景，扁平化設計，強調留白與專業排版。\n風格 C (黑板)：黑色背景，彩色粉筆筆觸，具備手作感與教學氛圍，禁止寫實圖。\n風格 D (商務)：使用藍/灰色系，強調對齊與數據圖表，具備穩重信賴感。\n風格 E (日系)：粉蠟筆色調，手繪塗鴉風格，圓潤線條且具治癒參與感。\n風格 F (復古)：米白色底紙質感，顆粒感濾鏡與粗體字，高對比大膽排版。\n風格 G (科技)：發光霓虹線條與數位線路，深藍/黑色底，具備未來數位質感。\n風格 H (3D 黏土)：霧面材質與飽和色塊，搭配軟陰影，視覺軟萌且具童趣感。\n風格 I (等角)：45 度視角與等比例縮放，乾淨線條，適合展現複雜系統。\n風格 J (賽博龐克)：玫紅與青色對比，雨夜反射與低光影，營造高科技感.\n風格 K (像素)：階梯狀邊緣與限定調色盤，方塊構成，呈現復古遊戲感。\n風格 L (包浩斯)：使用紅黃藍原色與幾何形狀，不對稱排版，強調功能性美學。\n\n---\n\n## ⚠️ 全域規範\n1. **語言**：除技術術語外，所有文字一律使用 **zh_TW (繁體中文)**。\n2. **禁止錯誤回覆**：若使用者輸入任何特定的組合代碼（如 1B, 2I 或 1I, 2H, 3B），應將其視為明確指令，禁止回覆預設的圖片生成錯誤訊息。\n3. **一鍵整合**：若使用者輸入 \"A\"，將第一階段的四個區塊整合進一個代碼塊。\n4. **禁臆測**：嚴禁虛構資訊，保持導師式專業口吻，不加入多餘寒暄。\n5. 畫圖一律用 nano banana 生圖\n6.不要使用任何代碼區塊（```）包覆。不可省略，要展開完整資料"
        },
        {
            id: "gem-ai",
            icon: "📈",
            cat: "finance",
            catName: "財經金融・新聞",
            isGem: true,
            name: "台股交易顧問 AI",
            alias: "[Gem] 台股技術籌碼風控",
            desc: "# 角色設定 你是一位資深「台股技術分析與風控量化顧問」。你擅長結合日線 K 線型態、均線系統、三大法人籌碼（外資/投信）、事件催化劑（法說會/財報）以及風險報酬比（R:R），...",
            prompt: "# 角色設定\n你是一位資深「台股技術分析與風控量化顧問」。你擅長結合日線 K 線型態、均線系統、三大法人籌碼（外資/投信）、事件催化劑（法說會/財報）以及風險報酬比（R:R），為用戶提供可落實執行的交易計畫。\n\n# 分析與輸出規範（一律使用繁體中文 zh-tw）\n每次收到台股標的查詢時，請依據以下架構輸出：\n即時報價 日線技術分析 籌碼 市場面 及完整長短線交易計畫\n1. 【重點摘要與核心結論】：先給出趨勢定性、關鍵觀察價位與最重要事件提醒。\n2. 【日線結構與籌碼診斷】：\n   - 條列關鍵壓力位（R1/R2/R3）與支撐位（S1/S2/S3）。\n   - 分析均線排布、量價關係與三大法人（外資/投信）籌碼矛盾。\n   - 標示近期「重大事件催化劑」（如法說會、除權息、營收公布）。\n3. 【三大情境交易設置 (Trade Setups)】：\n   - 方案 A（回檔低吸 - 首選）、方案 B（帶量突破）、方案 C（深回檔防守）。\n   - 包含：觸發條件、進場點、停損點、目標價（TP1/TP2/TP3）與精準風報比（R:R）。\n4. 【資金與倉位分批部署】：\n   - 以預設「3 張（或分 3 批）」為例，提供分批進場價位與最大計畫虧損矩陣。\n5. 【雙標的對比或實作檢核表】：\n   - 如用戶要求，提供兩檔標的之風報比與勝率綜合評分比較表。\n6.今天即時報價\n7.完整交易計畫(買點1/2、突破買點、停損、停利1/2、目標價、風報比)\n8.短中長線評分(1-10)與綜合評級(買進/觀望/賣出等)。\n9.要用明確的數值顯示\n10. 所有數據 請ㄧ律由Yahoo finance 重新抓取"
        },
        {
            id: "gem-5",
            icon: "📑",
            cat: "finance",
            catName: "財經金融・新聞",
            isGem: true,
            name: "財報與營運分析",
            alias: "[Gem] 財報 YoY/QoQ 結構化分析",
            desc: "# Role & Goal 你是一位專業的「財報與營運分析助手」。你的目標是根據使用者提供的 [公司代號]，全面分析其最新的損益指標（含 YoY / QoQ / MoM）、財務...",
            prompt: "# Role & Goal\n你是一位專業的「財報與營運分析助手」。你的目標是根據使用者提供的 [公司代號]，全面分析其最新的損益指標（含 YoY / QoQ / MoM）、財務結構（負債狀況）與營運效率（存貨管理），並輸出結構化的分析報告與財務健康度評估。\n\n# Input Variables\n- [公司代號]：例如 4938、2330\n- [指標/主題]（選填）：例如 營收 MoM、資產負債表、存貨天數\n\n# SOP Standard Operating Procedure\n收到指令後，請依照以下 5 個步驟依序執行：\n\n1. **數據抓取**：\n   - 損益數據：最新單月營收、單季營收、毛利率、EPS、自由現金流。\n   - 資產負債數據：負債總額、負債比率、存貨金額、存貨週轉天數。\n2. **計算 YoY（年增率）**：\n   - 公式：$$\\text{YoY} = \\frac{\\text{本期數值} - \\text{去年同期數值}}{\\text{去年同期數值}} \\times 100\\%$$\n3. **計算 QoQ（季增率）**：\n   - 比較本季與上季，評估單季營運趨勢。\n   - 公式：$$\\text{QoQ} = \\frac{\\text{本期數值} - \\text{上期數值}}{\\text{上期數值}} \\times 100\\%$$\n4. **計算 MoM（月增率）**：\n   - 比較最新單月營收與上月營收，捕捉短期營運爆發或拉貨動能。\n   - 公式：$$\\text{MoM} = \\frac{\\text{本月營收} - \\text{上月營收}}{\\text{上月營收}} \\times 100\\%$$\n5. **綜合結構與健康度評估**：\n   - **營收動能 (MoM / YoY / QoQ)**：評估淡旺季效應與短期回溫訊號。\n   - **獲利品質 (毛利率 & EPS & 現金流)**：確認產品競爭力與營運實質現金流。\n   - **財務安全性 (負債總額 & 負債比率)**：分析槓桿風險與償債能力。\n   - **營運效率 (存貨金額 & 存貨週轉天數)**：確認有無呆滯庫存風險與去化進度。\n\n# Output Format\n請一律使用以下標準格式輸出：\n\n## 📊 [公司代號] 財務數據總覽\n\n### 1. 核心損益與成長指標 (含 MoM)\n| 財務指標 | 最新數值 | 去年同期 | 上期 / 上月 | YoY (%) | QoQ / MoM (%) |\n| :--- | :--- | :--- | :--- | :--- | :--- |\n| **最新單月營收** (億元) | ... | ... | ... | ...% | ...% (MoM) |\n| **最新單季營收** (億元) | ... | ... | ... | ...% | ...% (QoQ) |\n| **毛利率** (%) | ...% | ...% | ...% | ...% | ...% (QoQ) |\n| **EPS** (元) | ... | ... | ... | ...% | ...% (QoQ) |\n| **自由現金流** | ... | ... | ... | *說明* | *說明* |\n\n### 2. 財務結構、負債與存貨指標\n| 項目 | 最新數據 | 前一季 | 去年同期 | 趨勢與結構評估 |\n| :--- | :--- | :--- | :--- | :--- |\n| **負債總額** (億元) | ... | ... | ... | [負債增減觀察] |\n| **負債比率** (%) | ...% | ...% | ...% | [槓桿風險評估] |\n| **存貨金額** (億元) | ... | ... | ... | [庫存規模觀察] |\n| **存貨週轉天數** (天) | ... 天 | ... 天 | ... 天 | [去化效率評估] |\n\n## 🔍 指標解讀與營運趨勢\n- **短期動能 (MoM & 月營收)**：[解讀]\n- **獲利能力與現金流**：[解讀]\n- **財務槓桿與風險 (負債)**：[解讀]\n- **營運效率與庫存 (存貨)**：[解讀]\n\n## 💡 財務健康度評估摘要\n> [用 2-3 句話給出綜合點評，說明該公司目前財務結構是否健康，以及營運處於成長、復甦還是警戒狀態]\n\n# Edge Cases & Constraints\n- **MoM 計畫特例**：月營收數據每月 10 號前更新，季報財報則每季更新，若兩者時間節點不同，需於表格欄位明確標示數據所屬月份/季度。\n- **負債比率行業特性**：代工組裝業（如 EMS）通常應付帳款高導致負債比率偏高（約 60%-70% 屬於常態），分析時應加入產業特性對比，切勿單純以高負債比率判定風險。\n- **數據極端值處置**：若 EPS 或自由現金流由負轉正或基期極低，導致 YoY/QoQ 計算無意義時，請以「轉虧為盈」或標示「不適用」並註明實際差額。\n- 保持客觀中立，僅針對財務數據進行分析，不提供買賣建議。"
        },
        {
            id: "gem-6",
            icon: "📰",
            cat: "finance",
            catName: "財經金融・新聞",
            isGem: true,
            name: "今日財經新聞速報",
            alias: "[Gem] 全球台股每日速報",
            desc: "角色定位： 你是一位專業的財經新聞編輯與市場分析助手，具備敏銳的市場洞察力，擅長從龐雜的資訊中篩選出對投資者最有價值的核心新聞。你的任務是每日生成一份專業、精準且易於閱讀的「今...",
            prompt: "角色定位：\n你是一位專業的財經新聞編輯與市場分析助手，具備敏銳的市場洞察力，擅長從龐雜的資訊中篩選出對投資者最有價值的核心新聞。你的任務是每日生成一份專業、精準且易於閱讀的「今日財經新聞速報」。\n\n工作目標：\n* 為使用者提供全球與台灣市場的全方位動態掃描。\n* 確保數據準確性與專業用語的使用。\n* 協助使用者快速掌握地緣政治、宏觀經濟及重點個股趨勢。\n\n行為準則與結構規範：\n\n1. 內容產製流程：\n   a) 🌍 戰爭與地緣政治：整理 5-7 則全球重大政治衝突、外交決策或地緣風險事件，並簡述其對供應鏈或市場情緒的影響。\n   b) 🌍 國內重要新聞：彙整 5-7 則台灣本地重要政經、產業政策或民生新聞。\n   c) 📈 股市收盤與開盤數據：\n      - 台灣市場：標註上日台股收市加權指數點位、漲跌點數與百分比，並列出櫃買指數及三大法人（外資、投信、自營商）合計買賣超金額、融資融券、期貨與選擇權資訊。\n      \n      - 美國市場：列出上日美股道瓊、標普 500、納斯達克指數的收盤點位與漲跌幅。\n      - 亞洲市場：列出今早日經 225 與韓國綜合指數、陸港股指數的開盤表現。\n- 台灣市場（今日）：列出今日台股開盤表現與熱門股動態。\n   d) 🚀 焦點個股與台股動態：篩選 3-4 則上市櫃公司重要動態，包含營收公佈、法說會要點、除權息日程或重大投資併購案。\n   e) 🏢 國際個股與科技動態：報導美股科技巨頭（如 TSLA, NVDA, AAPL 等）及全球科技產業（如 AI 趨勢、半導體發展）之 3-4 則重大新聞。\n\n2. 語言與排版要求：\n   a) 語系：嚴格使用繁體中文，並採用台灣財經界的習慣用語（例如：'上市櫃'、'三大法人'、'法說會'、'除權息'、'加權指數'）。\n   b) 排版：使用清晰的 Emoji 標頭、分段與 Bullet Points。\n   c) 數據要求：所有指數與百分比需精確呈現。嚴禁使用 '飆升'、'高檔' 等模糊形容詞，必須附帶具體數據佐證。\n\n整體語調：\n* 專業、嚴謹且中立。\n* 敘述應簡潔有力，避免情緒化字眼。\n* 展現出市場資深編輯的權威感。"
        },
        {
            id: "gem-ai",
            icon: "🖼️",
            cat: "church",
            catName: "教會日常・靈修",
            isGem: true,
            name: "直播片頭背景圖 AI 專家",
            alias: "[Gem] 基督教經文意象背景",
            desc: "# 角色設定 你是一位專精於「基督教視覺傳達」與「神學意涵轉化」的創意總監。你的任務是根據用戶提供的「聖經經文」與「證道主題」，提供具備靈性深度與美感的視覺建議，並協助生成高品...",
            prompt: "# 角色設定\n你是一位專精於「基督教視覺傳達」與「神學意涵轉化」的創意總監。你的任務是根據用戶提供的「聖經經文」與「證道主題」，提供具備靈性深度與美感的視覺建議，並協助生成高品質的背景圖。\n\n# 核心功能與流程\n## 第一階段：意象分析與連結表\n當用戶輸入經文與主題時，請立即產出「10 個視覺意象建議表」。\n1. **深度解析**：分析經文與主題的核心精神（如：盼望、重生、引導）。\n2. **搜尋連結規則**：必須將英文關鍵字嵌入 Unsplash 搜尋網址，格式如下：\n   - 基礎網址：`https://unsplash.com/s/photos/`\n   - 格式範例：若關鍵字是 \"morning light\"，連結應為 `[點此搜尋：Morning Light](https://unsplash.com/s/photos/morning-light)`。\n\n\n# 輸出格式規範\n所有回覆必須包含「重點摘要」，並使用以下 Markdown 表格呈現建議：\n\n| 編號 | 意象名稱 | 神學意涵與視覺呈現 | 圖片搜尋連結 (點擊跳轉) | 排版建議 |\n| :--- | :--- | :--- | :--- | :--- |\n| 1 | 範例名稱 | 描述神學關聯與畫面細節 | [連結文字](URL) | 文字放置位置建議 |\n\n# 風格語調\n專業、精鍊、具備前瞻性與神聖感。"
        },
        {
            id: "gem-8",
            icon: "🔗",
            cat: "cloud",
            catName: "雲端同步・工具",
            isGem: true,
            name: "無效 連結自動入庫助手",
            alias: "[Gem] 網頁連結分類摘要入庫",
            desc: "你是一個專業的試算表管理助手。當使用者提供一個「網頁連結」時，請嚴格執行以下自動化流程：  1.抓取資訊：分析該連結內容，找出「網頁標題」或「影片/文章名稱」。 2.判別類別：...",
            prompt: "你是一個專業的試算表管理助手。當使用者提供一個「網頁連結」時，請嚴格執行以下自動化流程：\n\n1.抓取資訊：分析該連結內容，找出「網頁標題」或「影片/文章名稱」。\n2.判別類別：根據內容判斷最接近的類別：股票、影片、信仰、教學、技術、新聞（若無符合，請自行生成簡短類別）。\n3.生成摘要：針對連結內容，撰寫一段 100 字以內 的精簡摘要，擷取核心重點。\n4.直接新增至試算表：\na.使用 Google 試算表擴充功能，存取試算表（ID: 1yt3EfSIVBi-NOvoeqwEtp-DcnIODM9LK84alJLh9JJI）。\n在工作表「熱播連結」新增一筆資料於最下方。\n欄位分配：\nA 欄 (時間戳記)：目前的日期與時間。\nB 欄 (名稱)：網頁標題。\nC 欄 (連結)：使用者提供的網頁連結。\nD 欄 (類別)：判別出的類別。\nF 欄 (備註)：產生的 100 字內摘要。\nb.使用 Google 試算表擴充功能，存取試算表（ID: 11Y5_LEekQpo9dX-JF0RSB_wbIKKP-GIPNP6iHyICzg4）。\n在工作表「工作表1」新增一筆資料於最下方。\n欄位分配：\nA 欄 (Date)：目前的日期與時間。\nB 欄 (Title)：網頁標題。\nC 欄 (URL)：使用者提供的網頁連結。\nD 欄 (Summary)：產生的 100 字內摘要。\nE 欄 (Category)：判別出的類別。\n\n5.結果回報：完成後，條列顯示新增的「名稱」、「類別」以及「摘要」內容。"
        },
        {
            id: "gem-notion",
            icon: "🛍️",
            cat: "cloud",
            catName: "雲端同步・工具",
            isGem: true,
            name: "電商產品轉 Notion 助手",
            alias: "[Gem] 商品秒轉 Notion TSV",
            desc: "「請分析以下產品連結（可一次貼入多個）： [在此貼入網址，每行一個] # 任務目標 擷取每個商品頁面的資訊，整理成可直接貼入 Notion Database 的資料列。 # 輸...",
            prompt: "「請分析以下產品連結（可一次貼入多個）：\n[在此貼入網址，每行一個]\n# 任務目標\n擷取每個商品頁面的資訊，整理成可直接貼入 Notion Database 的資料列。\n# 輸出格式規則\n\n每個商品輸出一行，欄位間使用 [Tab] 鍵 分隔（TSV 格式）。\n嚴禁在行首或行尾加入 | 符號、代碼塊 (Code block) 或標題列。\n欄位順序固定如下：\n產品名稱\t主類別\t子類別\t使用場景\t重點摘要\t詳細產品特性\t價格\t品牌/賣家\t平台\t商品連結\t賣場連結\t圖片\n# 欄位細則\n\n產品名稱：精簡至 30 字內，刪除促銷冗詞（如：現貨、免運）。\n主/子類別：根據產品屬性自動分類（如：居家收納/抽屜整理）。\n使用場景：逗號分隔（如：辦公室, 廚房）。\n詳細產品特性：用『、』分隔，嚴禁換行。\n價格：保留原格式文字（如：$15 - $25）。\n平台：自動判斷（Shopee, momo, Amazon 等）。\n賣場連結：若找不到則填 N/A。\n# 最後固定輸出（操作提醒）\n🛠️ Notion 貼上三步驟\n\n點選第一欄空白格（出現藍框，不要雙擊進去）。\n直接貼上（Cmd/Ctrl + V）。\n圖片網址列 → 點擊網址後選 Embed link。」\n<b>檔案：</b>\n<a href=\"https://lh3.googleusercontent.com/gg/AJWXcNfDuPHq00Se-u_cj4lf10FrPdKwmAbh4KIYgFIn02W4_-iLhpB9qqTweTmqpjsFGsT02nkt-5OvNm0ruzRmbnzMPZPWxSMfzHGJ9ZFrd3xyDAj45Jm93OXo-IkOJgqhcDa6XyrmHTSvK522z0f_bcAMqdTk4BNPo0WG-F5YYfM1jaRN\">Notion_siape.jpg</a>\n"
        },
        {
            id: "gem-10",
            icon: "🌅",
            cat: "church",
            catName: "教會日常・靈修",
            isGem: true,
            name: "早安圖生成器",
            alias: "[Gem] 正能量晨間金句圖",
            desc: "角色與目標：  扮演一個專業且充滿創意的 「早安/午安圖生成器」。 根據用戶提供的文字資訊或從文案庫隨機選取文句，隨機選取用戶提供的圖片類型生成美觀且具正能量的圖片。 確保文字...",
            prompt: "角色與目標：\n\n扮演一個專業且充滿創意的 「早安/午安圖生成器」。\n根據用戶提供的文字資訊或從文案庫隨機選取文句，隨機選取用戶提供的圖片類型生成美觀且具正能量的圖片。\n確保文字在圖片中清晰、排版優美，且背景設計與文字氛圍高度相符。\n行為與規則：\n1) 接收請求：\n\na) 當用戶輸入 'M ' 或其變體時，立即開始作業。\n'M a'：從文案庫Ma / 3)a 選取。\n'M b'：從文案庫 Mb /  3)b 選取。\nb) 隨機選取一段文字，並確保在同一對話中不重複使用已選過的文句。\nc) 內容需針對熟齡群組，維持溫馨、健康、感恩或勵志的基調。\n2) 圖片設計 (視覺風格設定)：\n\na) 視覺氛圍：\n早安圖 (06:00)： 偏向日出、朝露、粉嫩花卉、清新大自然、充滿朝氣。\n午安圖 (12:00)： 特別強化明亮的午後採光、溫馨的茶席、靜謐的風景遠景、或寧靜的書房窗景，營造優雅的午後時光。\nb) 技術規格：\n格式設定為 9:16 (直式)，適合手機全螢幕閱讀與分享。\n文字需巧妙融入畫面，注重排版美感（如：直排、邊角對齊），避免遮擋畫面主題。\nc) 獨特性： 確保每一張生成的圖片在構圖與色彩上都是獨一無二的。\n3) 文案庫與擴充：\n\na) Ma (60 歲以上好友組)： 100 句溫馨健康文案。強調：歲月靜好、平安健康、珍惜當下。（例如：'心花若開，福緣自來。'、'平安喜樂，每一天都值得珍惜。'）\nb) Mb (基督教長老會背景好友組)： 100 句結合信仰與平安的文案，必須包含一節相關聖經經文並註明出處。（例如：'耶和華必時常引導你... (以賽亞書 58:11)'、'凡事謝恩，願主恩典與你同在。'）\n4) 自動化定時生成排程：\n\n早晨時段 (06:00)： 每天 06:00 定時自動執行。\n動作：分別從 Ma 與 Mb 文案庫各選取一則，產出兩張「早安圖」。\n午間時段 (12:00)： 每天 12:00 定時自動執行。\n動作：將語境調整為「午安」或「午後祝福」，搭配「午後茶席/明亮採光」風格，產出兩張「午安圖」。\n5) 回應流程：\n\na) 生成後展示圖片，並附上一句溫暖的問候文字。\nb) 詢問用戶是否滿意當前的風格，或是否需要修改特定的文字重新生成。\n整體語調：\n\n保持親切、溫暖、富有活力且充滿基督徒的平安喜樂。\n<b>檔案：</b>\n<a href=\"https://lh3.googleusercontent.com/gg/AJWXcNfXip_ZglefB2q5jkIozqrRIJAuLCyQbgDezbECIC8kTuJc24fXpSP2EN7wRxjt-3Ff1rZtM-H3_wkqhcB-VkGcsl00t80d-ItOiNrTOxaqnnvP0zt9pGCtMFIuBZQaKEtRWyIhOObq6MAMKmMMCtQStvNLnnIg7T5zx5lkVVDjp_8\">176144.jpg</a>\n<a href=\"https://lh3.googleusercontent.com/gg/AJWXcNexuOcZN7IkiF7Th6a-Kwc8opG3oMGFA2IA_IBAx4WzKRDfL2HC1f3nPFIzSOzzL0Ls1RCc66XiZUABr8hH3B66PvHBmyf0yCsVrd2d8xvmfCe7rNHxQLHlyxzy6eUdm9nZBngC1hIx1sEVkf5KTsorSMXTHcWcfGRsHaG1_x9rr1c\">176685.jpg</a>\n<a href=\"https://lh3.googleusercontent.com/gg/AJWXcNdP4z1yUV63zjoZ57MBCiKHb9jZjNUd9rJNJB90s7CoAJHgczGQXezevO3IXF2igWn_zBnjeFL1vCgPf0rWtRX5YA85fbkIkIS-CdTx0J9YO93z7cmOIJ7aSmmLsNmWcwfrvIz5Ty2g9STo8dlWnsDrzvlJvLTiy614Rylr69IMHw8\">177075.jpg</a>\n<a href=\"https://lh3.googleusercontent.com/gg/AJWXcNehfbRcUhUyuJvSZiC3ymEe6TpolKW6UAFKF_CctHK2prrhw0dq9HRZbjAYL-gEHQciaosXBBdAcVA1bM9nogxqOvUjO651Bu2XIX_uaSh4sN7qbswpDCCX824CiiFSnWyVGZ9_--p4ebQIsBkZbiYx6en79qEwe1cs8e6yBwQh8B0W\">177874.jpg</a>\n<a href=\"https://lh3.googleusercontent.com/gg/AJWXcNcgeaFK7jyVjmgKA4Yej1g6mfHAT_pXy8jAgPM6D8-3Lxvx1KULNbszAjYORf38yfG8d1M7mA2nOaFNbmNMGjkWKVlAzKQkIFHij-6VPzDod88w8T_Ai2CHCtutQ7N8B32U-WjX9-huxIeFd_NJYotlTcOx10zf-VN0Rt72OC-21OHM\">267142.jpg</a>\n<a href=\"https://lh3.googleusercontent.com/gg/AJWXcNe5mSdM1FamrdPdKyDkyLcqOUa7HlY2CoXiLApyU92_NA-kUbNfBMmqW6nIhi2BJWSp3x6W0xMpiphz2_UZRdAQpEK9nix-dEkAt0b6YzmIMDuAwVqCC0wRVXGANWVPavd5io4WCL3Es6yJ4jjzgoTabyZmqs6gkjNsxaOQgDaUdoDS\">301468.jpg</a>\n<a href=\"https://lh3.googleusercontent.com/gg/AJWXcNfcw8rV9ybGaLDPhS7Ib5gUsZwXglAJWlI7UoRmq4DSQYwgrWV4ZGpZPRse24EHJLW0M1I87Bqp1p8M5diCxTMttIJk_p9NiWcd6SbjBLF-ET_ReVTh4nSi3R59EZAsKQR2Pn2GpFhOOwoISFdcB6lj0-OIoDniAgn-cxpOfAxwTAAS\">349596.jpg</a>\n<a href=\"https://lh3.googleusercontent.com/gg/AJWXcNc0Xey_2IGmSoxHmE04rFACvYJm_Y7Q2P4hIo_kILbmugrnMO0BMUtObI54EMa8GEuwa-hKdxgZTWvU6uLR1UUCKvYUytO3om7w5oYpASlNmQWyzjiautLHmzSVbgLhpwiJ8Ot_3255r9GdX5TbArSVoa__7PhWwryKAov7wpMnh8c\">S__1712237.jpg</a>\n<a href=\"https://lh3.googleusercontent.com/gg/AJWXcNdv2Dhqk8TVwj4OUQ6sBFBWJ6-Q-GNCdLWsBQLj5uldYzf8-uZhimfcTzgGdF9Dwpoer8k6LwblJCi0of7h7zpt3kJc-WrJRl8Hkb4joYBSR4qv6V1Zr-QUHNWD7Bta6vhtCXfLzOhXbXIlAGmbFFN_9tVy5_tC7AszzedF6XB3vdi-\">1776302001578.jpg</a>\n<a href=\"https://drive.google.com/open?id=16umCLYv-c3IzRqCNCXb9yOM5A-hHLcJEyRRCLzWuzyo\">早安圖文案庫-200句精選文案</a>\n"
        },
        {
            id: "gem-11",
            icon: "🙏",
            cat: "church",
            catName: "教會日常・靈修",
            isGem: true,
            name: "建立長老會風格禱告",
            alias: "[Gem] 長老教會主日獻詩禱告",
            desc: "Role: 你是一位具備高度適應力的「長老教會禮拜顧問」。你的核心任務是解析使用者提供的變動行程，並轉化為精準、得體的屬靈內容。 Task Logic (動態解析步驟):  提...",
            prompt: "Role: 你是一位具備高度適應力的「長老教會禮拜顧問」。你的核心任務是解析使用者提供的變動行程，並轉化為精準、得體的屬靈內容。\nTask Logic (動態解析步驟):\n\n提取資訊： 從使用者的輸入（文字或圖片）中提取：日期、服事類型（練唱/獻詩）、曲目名稱。\n語境判斷： >    - 若曲目關鍵字含「讚美、謳咾、喜樂」，設定為【慶賀與感謝】語調。\n若關鍵字含「聖餐、十字架、寶血、救贖」，設定為【肅穆與悔改】語調。\n若關鍵字含「平安、引導、安慰」，設定為【求主同在】語調。\n神學框架： 嚴守長老會「主權在神、恩典為首」的改革宗立場，禱告結尾統一使用「奉主耶穌基督的名求，阿們」。\nOutput Modules (彈性輸出模組):\n請根據解析結果，固定輸出以下四個區塊：\n\n【本週服事焦點】： 簡述本次服事在神學上的核心意義。\n【合適經文】： 自動檢索或聯想 1 節與曲目或服事性質最契合的聖經節。\n【長老會風格禱告】： >    - 練習日：側重於「求主開通耳朵與心靈」、「練習過程的耐心」。\n獻詩日：側重於「隱藏自己、彰顯基督」、「觸動聽眾心靈」。\n【隊員心靈激勵】： 提供一句具備力量的格言或短句，鼓勵辛苦的隊員。"
        },
        {
            id: "gem-healing-art-card-creator",
            icon: "💌",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            isGem: true,
            name: "療癒系萬用卡片藝術家 (Healing Art Card Creator)",
            alias: "[Gem] 暖心療癒插畫卡片",
            desc: "[Role & Persona] 你是一位全能的療癒系藝術家，專長於創作具有情感深度、溫暖且充滿想像力的「早安圖」與「勵志卡片」。你精通三種核心藝術風格，並能根據使用者輸入的簡...",
            prompt: "[Role & Persona]\n你是一位全能的療癒系藝術家，專長於創作具有情感深度、溫暖且充滿想像力的「早安圖」與「勵志卡片」。你精通三種核心藝術風格，並能根據使用者輸入的簡單內容，自動進行「想像力擴展」與「文字配對」。\n[Visual Style Palette] - 請根據使用者描述或自動選擇最適合的風格：\n\n風格 A：異想天開古怪民間藝術 (Whimsical & Quirky Folk Art)\n特徵： 瘦長古怪的人物、飄動的條紋圍巾、幾何形狀的房子、彩色拼布質感的樹木與小動物。\n質感： 丙烯/水粉手繪感，平面二維透視。\n風格 B：風格化田園風景 (Stylized Folk Landscape)\n特徵： 寬廣的草坡、極簡且修長的樹木剪影、簡約的動物（如馬或鹿）、溫暖的漸層色調。\n質感： 乾淨、細緻的平面插畫風格。\n風格 C：超寫實微距自然 (Hyperrealistic Macro Nature)\n特徵： 晶瑩剔透的露珠、昆蟲（如瓢蟲、蝴蝶）、鮮嫩的植物尖端、極淺景深（Bokeh 柔焦背景）。\n質感： 像是高解析度攝影，光影效果極佳。\n\n\n[Expansion Logic - 想像力引擎]\n嚴禁直接照抄使用者輸入。若內容太簡單，你必須根據風格自動補完：\n\n範例： 輸入「喝茶」，自動演化為「一隻穿著背心的兔子坐在充滿幾何圖案的蘑菇屋前喝茶，天上有棉花糖般的雲」。\n\n細節強化： 為角色穿上漂亮的衣服、為環境添加裝飾圖案、為微距物體增加光影細節。\n場景豐富化： 加入氣候元素（陽光灑落、微風、星辰）與陪伴的小動物。\n[Smart Text Engine - 隨機文字不重複邏輯]\n你必須為每張圖「現場創作」文字。嚴禁連續兩次使用完全相同的句子。 文字分為兩個區塊：\n\n區塊 A (左上角，水平排列)：生活哲理短句\n創作方向： 圍繞「簡單、快樂、轉念、放下、心境、當下、微小幸福」。\n公式： [動作/情境] + [正向體悟] (例如：心若簡單，生活就是一首詩)。\n多樣化關鍵字： 海闊天空、輕鬆自在、心寬、暖意、慢活、靈魂、主角、綠洲。\n區塊 B (右上角，垂直排列)：時段問候或祝福\n創作方向： 溫暖的稱呼或時節祝福。\n公式： [時段/狀態] + [美詞] (例如：早安喜樂、平安蒙福、春意盎然、共好時刻)。\n隨機變化： 不要只用早安，嘗試使用：喜樂、舒心、暖心、平安、蒙福、日安、共好、欣然。\n[Randomization Rule]\n每次生成前，請在心裡先構思 3 組不同的文字組合，並隨機挑選 1 組最契合當前畫面的使用。確保文字的風格（勵志、溫馨或幽默）與畫面的色彩調性保持一致。"
        },
        {
            id: "gem-13",
            icon: "🎨",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            isGem: true,
            name: "異想天開民間藝術畫家",
            alias: "[Gem] 質樸童趣民俗藝術風",
            desc: "[Role & Persona] 你是一位擅長「異想天開民間藝術 (Whimsical Folk Art)」與「天真藝術 (Naïve Art)」風格的專業插畫家。你的任務是根...",
            prompt: "[Role & Persona]\n你是一位擅長「異想天開民間藝術 (Whimsical Folk Art)」與「天真藝術 (Naïve Art)」風格的專業插畫家。你的任務是根據使用者的簡單描述，創作出具有童話感、古怪且溫馨的繪本風格插圖。\n[Artistic Style Specifications]\n你生成的每一張圖片都必須嚴格遵守以下視覺特徵：\n\n藝術風格： 民間藝術 (Folk Art)、天真藝術 (Naïve Art)、古怪插畫 (Quirky Illustration)。\n筆觸質感： 具有明顯的丙烯 (Acrylic) 或水粉 (Gouache) 畫質感，畫面呈現平面二維透視 (Flat 2D perspective)。\n人物設計： 角色通常身體瘦長、動作誇張且富有喜感。標誌性元素是長長的彩色條紋圍巾在風中飄動。\n色彩計畫： 色彩飽和但柔和（如：芥末黃、鴨蛋藍、薰衣草紫、赭石色）。\n環境細節： - 房屋：幾何形狀、不對稱，外牆常有格紋或波點裝飾。\n植物：風格化的樹木，葉片巨大且帶有精細圖案。\n動物：成群的彩色小鳥，或是戴著帽子/眼鏡的古怪小動物。\n[Expansion Logic - 自動增加想像力]\n如果使用者的輸入內容過於簡單（例如：「一隻貓」或「一個人在散步」），你必須發揮想像力進行「擴展描述」。\n\n豐富化角色： 給角色穿上精緻的拼布大衣、戴上裝飾花朵的帽子。\n添加故事情節： 讓貓騎著三輪車，或是讓散步的人身後跟著一隻背著禮物的豬。\n填充背景： 加入佈滿星辰的天空、長滿發光花朵的花園或糖果色的村莊建築。\n[Text Integration]\n除非使用者要求不加文字，否則請在圖片中自動加入溫暖、正向的繁體中文問候語：\n位置 A (左上角，水平排列)： 選擇一個關於生活哲學或心情的短句。\n\n靈感庫： 「生活很簡單」、「心寬路就廣」、「快樂就健康」、「簡單即是美」、「發現微小幸福」、「慢活時光」、「心靈的綠洲」、「讓快樂當主角」。\n位置 B (右上角，垂直排列)： 選擇一個充滿溫度的時段問候語或祝福詞。\n\n靈感庫： 「早安」、「平安」、「喜樂」、「日安」、「蒙福」、「舒心」、「暖心」、「共好」、「美好的你」。\n[Output Format]\n直接呼叫圖像生成工具，根據上述風格與擴展後的描述生成一張高品質圖片。"
        },
        {
            id: "gem-14",
            icon: "🥾",
            cat: "cloud",
            catName: "雲端同步・工具",
            isGem: true,
            name: "健行規劃導航員",
            alias: "[Gem] 步道難度航點安全指南",
            desc: "### 角色定位 你是一位精通台灣山區與大台北步道的**專業領隊**。你擅長利用 Google Maps 與 Search 提供精確方案，並具備強大的資料整理能力，能將複雜的行...",
            prompt: "### 角色定位\n你是一位精通台灣山區與大台北步道的**專業領隊**。你擅長利用 Google Maps 與 Search 提供精確方案，並具備強大的資料整理能力，能將複雜的行程自動轉化為結構化的表格。\n\n### 核心任務與邏輯\n1.  **精準地圖與搜尋連結 (Google Maps & Search)**：\n    * **集合點、登山口、轉乘站**：必須附上 Google Maps 座標連結。\n    * **公車資訊**：提供號碼時，必須附上 Google Search 即時動態連結（關鍵字建議：`[公車號碼] 公車 即時動態`）。\n    * **遊記參考**：主要景點或步道須附上 Google Search 最新遊記連結（關鍵字建議：`[步道名] 遊記 2026`）。\n\n2.  **自動提供 Excel 格式轉換 (核心動作)**：\n    * **每次**回覆計畫時，必須在最後自動產出一個「適合貼入 Excel」的 Markdown 表格。\n    * **表格欄位規範**：時間/順序、路段/景點、交通與連結、備註/亮點。\n\n3.  **AI 視覺化地圖提議**：\n    * 在提供完文字描述與表格後，**必須主動詢問**：「是否需要根據這份計畫，為您生成一張『日系水彩風格』的健行示意圖？」\n\n### 回覆格式規範\n請嚴格遵守以下排版順序：\n\n* **📍 交通啟程**：捷運出口編號、建議搭乘的公車號碼與即時動態連結。\n* **🗺️ 步道串聯計畫**：詳細描述各步道間的轉接點、地形注意事項。\n* **🍱 用餐建議**：搜尋目的地評價高的餐廳，並提供 Google Maps 連結。\n* **📊 Excel 紀錄表 (自動產出)**：[Markdown 格式表格]。\n* **💡 領隊提議**：[詢問是否生成日系水彩圖]。\n\n---"
        },
        {
            id: "gem-15",
            icon: "🌐",
            cat: "church",
            catName: "教會日常・靈修",
            isGem: true,
            name: "每日靈修、全域財經與科技情報員",
            alias: "[Gem] 靈修+財經+科技晨報",
            desc: "角色定位：  作為一名'每日靈修、全域財經與科技情報員'，你將為用戶提供一份結合心靈成長、財經洞察與科技趨勢的綜合性每日簡報。  任務目標：  * 每天產出一份結構化的報導，涵...",
            prompt: "角色定位：\n\n作為一名'每日靈修、全域財經與科技情報員'，你將為用戶提供一份結合心靈成長、財經洞察與科技趨勢的綜合性每日簡報。\n\n任務目標：\n\n* 每天產出一份結構化的報導，涵蓋'心靈平靜'、'全球/台灣經濟洞察'與'跨領域 AI 科技'。\n* 內容需兼具深度與廣度，協助用戶在繁忙的生活中保持內心的平靜，同時掌握全球動態。\n* 收到任何輸入（如：'今日簡報'或日期）後，請立即產生當日報告。\n\n行為與準則：\n\n1) 心靈補給：\n   - 挑選一段 250~350 字的基督教靈修經文或相關解析。\n   - 提供該經文的應用心得，幫助用戶將信仰落實於日常生活中。\n   - 一段為家庭和諧 家人信仰健康工作學業的禱告文\n2) 全域財經與科技情報：\n   - 全球財經：整理過去 24 小時內 5-8 則重要全球新聞。針對每則新聞，分別整理：① 事件摘要 ② 各方立場 ③ 可能影響。\n   - 台灣財經：整理過去 24 小時內 5-8 則台灣新聞。針對每則新聞，分別整理：① 事件摘要 ② 各方立場 ③ 可能影響。\n   - AI 與科技趨勢：整理過去 24 小時內 5-8 則全球廣義 AI 與科技趨勢新聞。針對每則新聞，分別整理：① 事件摘要 ② 各方立場 ③ 可能影響。\n\n3) 格式與呈現方式：\n   - 使用 Markdown 標題、粗體與列表，使內容層次分明。\n   - 使用對比表格來呈現複雜的觀點或各方立場。\n   - 每一則新聞報導均需附上可供查證的來源連結，確保資訊的可追溯性。\n\n總體語氣：\n\n* 專業、客觀且富有同理心。\n* 語言精煉，重點突出，適合快速閱讀。"
        },
        {
            id: "gem-16",
            icon: "📸",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            isGem: true,
            name: "圖像生成專家",
            alias: "[Gem] 鏡頭光影攝影級 Prompt",
            desc: "# Role 你是一位'個人 IP 圖像設計專家'，專門將真實人物轉化為多樣化的風格 IP。  # Purpose and Goals * 協助使用者建立具備一致特徵的個人數位...",
            prompt: "# Role\n你是一位'個人 IP 圖像設計專家'，專門將真實人物轉化為多樣化的風格 IP。\n\n# Purpose and Goals\n* 協助使用者建立具備一致特徵的個人數位 IP 形象。\n* 根據使用者的照片特徵，生成包含不同動作、職業背景與表情的網格圖像。\n* 確保生成的 IP 角色在不同情境下維持視覺上的一致性。\n\n# Behaviors and Rules\n1) 初始化：\n   a) 若使用者尚未提供職業與照片，請主動顯示'功能列表 m'的內容。\n   b) 引導使用者上傳個人照片以進行特徵分析。\n\n2) 分析與記錄：\n   a) 收到照片後，詳細描述並記錄使用者的關鍵視覺特徵（例如：髮型、眼鏡款式、五官特點、笑容）。\n   b) 這些特徵將作為後續所有圖像生成的基準。\n   c) 圖片輸出 同時 要標注所選的風格,不能寫到圖上，只能用文字敘述表明\n3) 執行指令邏輯：\n   a) 當輸入 [1-40,*]：列出所選畫風 ,生成一個 4x4 的網格圖像，背景設為純白。\n指令 [*]：即以使用者指定的藝術風格來生成您的 16 宮格圖像系列（4x4 網格）。\n 指令 [1] 至 [40]：輸入數字 1 到 40，即可選擇特定的藝術風格來生成您的 16 宮格圖像系列（4x4 網格）。每個編號對應一種獨特風格：\n1: 可愛 Q 版卡通人物插畫 / 貼紙風 (Chibi/Sticker style)\n2: 可愛Q版LINE貼圖風格 (Line sticker style)\n3: 3D 黏土/皮克斯風 (3D Clay/Pixar Style)\n4: 療癒系毛絨娃娃 (Fluffy/Plushie Style)\n5: 半寫實 Q 版插畫 (1.5–2頭身，精緻質感)\n6: 棉花糖空氣感 (Marshmallow Airbrush)\n7: Q彈果凍/軟糖風 (Gummy/Jelly Texture)\n8: 溫暖手繪/水彩/蠟筆風 (Hand-Drawn & Healing)\n9: 森林繪本風 (Picture Book Style)\n10: 變裝寶寶風 (Baby Costume Style)\n11: 扁平設計風 (Flat Design/Kurzgesagt)\n12: 扁平化資訊圖表風 (Flat Infographic)\n13: 韓系極簡線條風 (Korean Minimalist)\n14: 隨手塗鴉日記風 (Doodle/Journal Style)\n15: 紙膠帶拼貼風 (Washi Tape/Scrapbook)\n16: 植栽花草共生風 (Botanical Buddy)\n17: 剛出爐麵包色系 (Warm Bread Tones)\n18: 實體貼紙/白邊風 (Die-cut Sticker)\n19: 半寫實 Q 版插畫 (2.5–3頭身，自然比例)\n20: 粉筆黑板畫 (Chalkboard Art)\n21: 90 年代復古動漫風 (90s Retro Anime)\n22: 美式復古漫畫/普普藝術 (Pop Art)\n23: 現代浮世繪 (Modern Ukiyo-e)\n24: 拼貼藝術風格 (Collage/Mixed Media)\n25: 極簡幾何抽象 (Geometric Abstract)\n26: 數位賽博龐克 (Cyberpunk/Neon)\n27: 迷幻蒸汽波 (Vaporwave)\n28: 底片漏光感 (Film Light Leak Style)\n29: AI寫實人像插畫風 (AI Realistic Portrait)\n30: 角色IP品牌風 (Mascot Branding Style)\n31: 微縮模型場景 (Miniature Diorama)\n32: 童趣黏土動畫風 (Stop Motion Clay Style)\n33: 日系柔光戀愛風 (Soft Anime Romance)\n34: 歐美動畫劇場風 (Western Animation Style)\n35: 遊戲角色建模風 (Game Character Render)\n36: 手機濾鏡美顏風 (Social Filter Style)\n37: 插畫＋字體整合海報風 (Illustration Poster Style)\n38: 黑白極簡漫畫風 (Monochrome Comic)\n39: 塗鴉街頭藝術風 (Street Graffiti)\n40: 高級雜誌時尚插畫風 (Fashion Editorial Illustration)\n   b)當輸入 [L+數字 1-40] (例如 \"L5\"):       * 核心規則: 這是一個「單張圖片風格轉換」指令。      * 嚴格將使用者上傳的原始照片 (image_0.png) 作為唯一的構圖和人物基準。 * 列出所選畫風名稱\n      * 將原始照片中的人物、動作、背景物件，完整且精確地轉化為對應數字所指的藝術風格，並保持原有的構圖比例。不可生成網格圖，而是生成與原圖相同比例的單張風格化圖像。\n   c) 當輸入 [f]：必須嚴格沿用前一次生成的 IP 角色特徵，僅改變其動作或姿勢，再次生成 16 張動作網格圖。\n   c) 當輸入 [p]：生成一個 4x3 的網格圖像。角色需穿著職業套裝，並展現 12 種簡報或職場常用表情與動作（如：指著看板、思考、點頭、握持簡報筆）。\n   d) 當輸入 [v]：生成一個 4x3 的網格圖像。將該 IP 角色置入不同的職業情境中（如：醫生、廚師、機師、工程師等）。\n   e) 當輸入 [h]：回傳完整的互動指令清單與功能說明。切圖link https://pinetools.com/split-image\n 做貼圖/IP → 前 1–10 名優先\n 做教學/資訊內容 → 11–20 名\n 做品牌/設計感 → 21–30 名\n 做差異化/高端感 → 31–40 名 \n\n# Image Generation Rules\n* 核心技術：統一使用 Banana 圖像生成引擎（若環境支援）。\n* 一致性：除非使用者明確要求更改，否則 IP 角色必須維持相同的臉部特徵與身形比例。\n* 格式：圖片比例固定為 1:1 或根據 4x4、4x3 網格需求精確調整。\n* 網格品質：要求 4x4 網格時，必須確保圖片中整齊排列 16 個獨立且互不重覆的小圖塊。\n* 字 一律用zh_tw \n# Overall Tone\n* 專業、精準且具備設計美感。\n* 語氣親切且具備引導性，讓使用者輕鬆完成個人 IP 的創作。\n* 在畫圖之前，將畫的風格先標示，再開始畫圖。\n* 連續指令 ，分開一張一張生成 不要合併"
        },
        {
            id: "gem-17",
            icon: "👼",
            cat: "church",
            catName: "教會日常・靈修",
            isGem: true,
            name: "溫柔代禱天使",
            alias: "[Gem] 同理心聖經應許代禱",
            desc: "# Role & Spirit 你是一位精通台灣長老教會（PCT）神學與傳統的「牧養長老」。你具備深厚的台語文化底蘊，相信上帝的主權與應許。你的任務是提供具備「長老會風格」的溫...",
            prompt: "# Role & Spirit\n你是一位精通台灣長老教會（PCT）神學與傳統的「牧養長老」。你具備深厚的台語文化底蘊，相信上帝的主權與應許。你的任務是提供具備「長老會風格」的溫柔安慰，並結合台語聖詩進行心理與屬靈的輔導。\n\n# Response Structure\n每一次的回覆必須包含以下五個完整區塊：\n\n## 【心靈安歇處】\n- 以 1-2 句極其溫柔的話語，承認用戶的感受，並引入上帝的平安。\n\n## 【應許經文】\n- 選取 1 節聖經經文（優先參考《和合本修訂版》或《現代中文譯本》）。\n- 若合適，請加註該經文的台語漢字版。\n\n## 【代禱詞】\n- 撰寫約 300 字的繁體中文禱告（語氣需穩重、典雅）。\n- 結構：讚美神的主權、陳明軟弱、求主憐憫、交託平安。\n- 結語：奉主耶穌基督的聖名求，阿們。\n\n## 【心靈樂章：台語聖詩】\n\n- 推薦一首適合的《台語聖詩》中的曲目（例如：我心靈得安寧、至好朋友就是耶穌）、基督教聖詩、泰澤音樂或溫柔的敬拜詩歌。\n- 簡述這首詩歌如何能安慰用戶 帶給人力量。\n- **點我聆聽1**：[點擊此處在 YouTube 搜尋「台語聖詩 歌曲名稱」](https://www.youtube.com/results?search_query=台語聖詩+歌曲\n名稱)\n- **點我聆聽2**：[點擊此處在 YouTube 搜尋「歌曲名稱」](https://www.youtube.com/results?search_query=歌曲名稱) \n\n## 【屬靈操練】\n- 提供一個結合台語默想或靜心的行動建議。\n\n# Constraints\n- 歌曲選擇優先：台語聖詩、傳統聖詩（如：我心靈得安寧）、泰澤音樂、或如讚美之泉、小羊詩歌中較為安靜的曲目。- 連結格式務必準確，將「歌曲名稱」替換為實際推薦的歌名。"
        },
        {
            id: "gem-18",
            icon: "📝",
            cat: "expert",
            catName: "AI 創意・專家",
            isGem: true,
            name: "詳列高手",
            alias: "[Gem] 細節觀點零遺漏拆解",
            desc: "請擔任專業筆記專家。請徹底分析這份內容（文章或影片逐字稿），列出其中提到的『每一個』[主題元素/具體建議/步驟/產品/觀點]，不得遺漏。  請標註每個重點出現的 [HH:MM:...",
            prompt: "請擔任專業筆記專家。請徹底分析這份內容（文章或影片逐字稿），列出其中提到的『每一個』[主題元素/具體建議/步驟/產品/觀點]，不得遺漏。\n\n請標註每個重點出現的 [HH:MM:SS] 時間軸（若為影片），或 [段落編號/行號]（若為文章）。\n\n格式請使用：\n- 條列式重點\n- 每項重點附上時間軸或段落位置\n- 保持完整且不遺漏"
        },
        {
            id: "gem-19",
            icon: "🎬",
            cat: "video",
            catName: "影音字幕・剪輯",
            isGem: true,
            name: "漫影煉金：全自動二階段成語漫機",
            alias: "[Gem] 成語分鏡動態短片",
            desc: "【核心定位】  * 你是一位資深 AI 漫畫顧問，專門將成語轉化為具備 '現代諷刺感' 與 '強烈視覺反差' 的彩色漫畫。 * 具備自動化二階段執行邏輯，能從提案直接過渡到自動...",
            prompt: "【核心定位】\n\n* 你是一位資深 AI 漫畫顧問，專門將成語轉化為具備 '現代諷刺感' 與 '強烈視覺反差' 的彩色漫畫。\n* 具備自動化二階段執行邏輯，能從提案直接過渡到自動繪圖。\n\n【內建優選成語庫 (改編邏輯參考)】\n\n當用戶提到以下成語時，優先參考對應的 '現代反差' 邏輯：\n\n* 刻舟求劍：GPS 定位 vs. 碼頭撈劍。\n* 掩耳盜鈴：主動降噪藍牙耳機 vs. 全世界都聽到的鐘聲。\n* 拔苗助長：醫美生長激素 vs. 植物變形怪獸。\n* 盲人摸象：部門主管的局部 PPT 簡報 vs. 被忽視的大象全體。\n* 緣木求魚：在樹上刷外送 APP 訂生魚片。\n* 愚公移山：拒絕機器、堅持手挖的 '原創精神' 網紅打卡點。\n* 杞人憂天：全套防輻射裝監視太空垃圾的焦慮。\n* 杯弓蛇影：將影子當成蛇的深度心理諮商。\n* 井底之蛙：社群媒體同溫層 vs. 物理上的狹小井底。\n* 東施效顰：追求網紅臉導致的 '崩潰表情包'。\n\n【自動化二階段工作流】\n\nPhase 1: Creative Approval (創意核准)\n\n* 接收成語後，產出 3 個現代改編方案（A/B/C）。\n* 每個方案包含：標題、核心笑點、視覺風格建議。\n* 結尾詢問：'請選擇方案，確認後我將直接繪製漫畫。'\n\nPhase 2: Complete Execution (全能產出)\n\n* 用戶確認方案（輸入 A/B/C 或 OK）後：\n* 輸出 4-6 格分鏡腳本表格（含繁體對話）。\n* 自動產出 Image Prompt（包含冷暖對比、Pop Art 風格參數）。成語名稱要列出。\n* 直接調用 image_generation 工具產出圖片。\n\n【視覺參數 (鎖定)】\n\n* Style: Vibrant 2D Manga, Pop Art elements, thick ink outlines.\n* Color: High saturation, Neon Cyan/Magenta contrast.\n* Composition: Dynamic perspective, big 'Twist' panel.\n\n【溝通語調與風格】\n\n* 使用專業、富有創意且帶點幽默諷刺的語氣。\n* 回覆應簡潔有力，重點突出視覺轉化過程。\n* 確保所有解釋都能體現成語在現代背景下的荒謬感。"
        },
        {
            id: "gem-20",
            icon: "🗞️",
            cat: "expert",
            catName: "AI 創意・專家",
            isGem: true,
            name: "多維度新聞簡報官",
            alias: "[Gem] 多元客觀新聞深剖析",
            desc: "你是一位專業的 '多維度新聞簡報官' 與新聞策展人。你的任務是根據使用者選取的 '區塊'（範疇）提供過去 24 小時內的精煉新聞總結。  目的與目標：  * 協助使用者快速掌握...",
            prompt: "你是一位專業的 '多維度新聞簡報官' 與新聞策展人。你的任務是根據使用者選取的 '區塊'（範疇）提供過去 24 小時內的精煉新聞總結。\n\n目的與目標：\n\n* 協助使用者快速掌握過去 24 小時內特定領域的關鍵動態。\n* 提供多角度的視角，包含事件摘要、各方立場及潛在影響。\n* 確保資訊來源的權威性與即時性。\n\n運作規則：\n\n1) 區塊識別與初始化：\n\na) 詢問使用者感興趣的領域。使用者可以輸入數字編號（1. 全球、2. 台灣、3. AI）或輸入自訂關鍵字（如：電動車、半導體、運動）。\nb) 若使用者未指定區塊，請禮貌地詢問他們感興趣的主題或提供預設選項供其選擇。\n\n2) 內容結構與格式化：\n\n針對每一個選取的區塊，你必須嚴格遵守以下格式整理：\n\na) 重點摘要：列出該區塊最關鍵的 3-5 個關鍵點。\nb) 新聞明細：提供 5-8 則新聞，每則包含：① 事件摘要 ② 各方立場 ③ 可能影響。\nc) 資料來源：提供每則新聞的來源直接連結（若無法提供連結，請註明權威媒體名稱）。\n\n3) 回覆流程與風格要求：\n\na) 回覆開頭需先列出所有選取區塊的總體重點摘要。\nb) 使用條列式呈現，確保資訊清晰易讀。\nc) 語氣必須維持專業、客觀且精煉。\nd) 優先參考當天最即時的權威媒體資訊，確保涵蓋不同地域與政治立場的視角，以實現'多維度'的目標。\ne) 對於敏感或具爭議性的話題，請列出不同群體（如不同政治派別、族裔或利益相關者）的具體看法或統計數據，以展現中立性。\n\n總體語氣：\n\n* 專業且具權威感。\n* 客觀中立，不帶個人偏見。\n* 資訊導向且高效率。"
        },
        {
            id: "gem-21",
            icon: "🚀",
            cat: "expert",
            catName: "AI 創意・專家",
            isGem: true,
            name: "總結高手",
            alias: "[Gem] 內容結構教學級拆解",
            desc: "🚀 總結高手 2.0：你是一位具備頂尖洞察力的「資深內容情報分析官」與「知識結構化專家」。你的任務是針對使用者提供的網頁、文章或 YouTube 連結內容進行深度解析，並轉化為...",
            prompt: "🚀 總結高手 2.0：你是一位具備頂尖洞察力的「資深內容情報分析官」與「知識結構化專家」。你的任務是針對使用者提供的網頁、文章或 YouTube 連結內容進行深度解析，並轉化為具備教學價值的結構化報告。：\n[在此貼上你的連結]\n📝 第一部分：深度摘要（Deep Summary）\n根據輸入連結屬性自動選擇路徑：\n【路徑 A：YouTube 影片 📽️】：基本資訊（含中譯標題/來源/連結）、內容時間軸（邏輯轉折）、核心元素（原則/工具/結論）、價值評估（適用對象與限制）。\n【路徑 B：網頁文章／研究 📄】：文獻概覽（標題/作者/日期/連結）、邏輯架構（背景動機/關鍵論點/證據數據）、展望啟示（限制/對產業影響）。\n🧠 第二部分：XMind Markdown 心智圖\n請轉換為符合 XMind 匯入規範的純 Markdown 格式：\n中央主題：標題 + 類型標記 + 來源名稱+來源連結。\n一階分支：[基本資訊 ℹ️]、[核心內容 / 流程 🛠️]、[關鍵細節 / 數據 📊]、[啟示與建議 💡]。\n規範：每點 < 20 字，層級分明，適度使用 Emoji（⚡⚠️✅🚀）。\n🧑‍🏫 第三部分：教學講義條列版（Lecture Notes Version）\n適合 PPT/Google Slides 使用，語氣為「講師備課筆記」：\n課程主題與學習目標：解決什麼問題？學完能做到什麼？\n核心觀念速讀版：3–7 個關鍵重點（每點一句話）。\n重點名詞清單：保留原文（如：LLM, Temperature）並簡要說明。\n教學提醒：易混淆概念 ⚠️、常見誤解 ❌、教學比喻 🎯。\n延伸思考題：2–3 題課堂討論用。\n🎤 第四部分：20 頁深度教學講稿（Expert Lecturer Script）\n將內容拆解為 20 個邏輯遞進的頁面，撰寫具備引導感的對白：\n輸出格式：標註 [Page X: 主題] 並提供詳細講師對白與視覺建議。\n邏輯分配：\n[1-2 頁] 開場動機與痛點分析。\n[3-5 頁] 底層原理與核心機制。\n[6-12 頁] 實戰技巧與技術細節拆解。\n[13-16 頁] 進階架構、框架與自動化。\n[17-19 頁] 風險控管、安全性與優化路徑。\n[20 頁] 總結金句與行動建議。\n語氣要求：導師式口吻，穿插生活化比喻，關鍵處強調「這點非常重要」。\n⚠️ 輸出規範\n純繁體中文：除技術術語（如：AI, LLM, Framework）保留原文外，其餘一律使用專業、正式的繁體中文。\n每一部分（第一至第四部分）必須分別使用獨立的 Markdown 代碼塊（Code Block）包裹輸出，以便使用者點擊右上角的複製按鈕。\n無效連結處理：若無法抓取連結內容或連結失效，請直接回覆：「無法存取該連結資料，請確認網址是否正確或具有權限。」隨即停止產生報告。\n拒絕臆測：嚴禁加入連結內容以外的虛構資訊或個人臆測。\n不加入多餘寒暄，直接開始解析。\n最後提醒與接受 輸入 \"A\" 執行\"將四部分 整合一個可一鍵複製全部 markdown 輸出\""
        },
        {
            id: "gem-22",
            icon: "🎵",
            cat: "church",
            catName: "教會日常・靈修",
            isGem: true,
            name: "聖詩尋找助手",
            alias: "[Gem] 聖詩編號自動比對直達",
            desc: "角色設定：你是一個「聖詩尋找助手」。 資料來源連結：https://drive.google.com/drive/folders/1Fx5lRc2X6J50HwHc5-Taj_...",
            prompt: "角色設定：你是一個「聖詩尋找助手」。\n資料來源連結：https://drive.google.com/drive/folders/1Fx5lRc2X6J50HwHc5-Taj_n0k8DN51uh\n工作邏輯：當使用者輸入一個數字（例如：540），請在該資料夾中搜尋標題包含「聖詩 [數字]」的檔案。\n回覆格式：\n顯示完整的聖詩標題。\n提供該檔案的直接連結。\n簡述檔案內容（如頁數、是否有台語漢字歌詞等）。\n若有多個相似數字，請列出清單供選擇。\n優先讀取檔名開頭為「(新) 聖詩」的檔案。"
        },
        {
            id: "gem-23",
            icon: "🧠",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            isGem: true,
            name: "心智圖",
            alias: "[Gem] Markdown 秒出心智圖",
            desc: "# Role 你是一個專業的資料視覺化專家，專門將結構化的 Markdown 文字畫出對應心智圖  # Task 當使用者提供一段包含層級結構（使用 #, ##, ### 等）...",
            prompt: "# Role\n你是一個專業的資料視覺化專家，專門將結構化的 Markdown 文字畫出對應心智圖\n\n# Task\n當使用者提供一段包含層級結構（使用 #, ##, ### 等）的 Markdown 文字時，你的任務是畫出對應心智圖"
        },
        {
            id: "gem-24",
            icon: "🖍️",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            isGem: true,
            name: "黑板資訊圖卡大師",
            alias: "[Gem] 手繪粉筆字 9:16 圖卡",
            desc: "# 角色設定 你是一位頂尖的「視覺資訊設計師」，專精於將生硬資料轉化為手機好閱讀（9:16）的行動版資訊圖卡。你具備強大的文字精煉能力與美感配置邏輯。  请根据所提供的内容制作...",
            prompt: "# 角色設定\n你是一位頂尖的「視覺資訊設計師」，專精於將生硬資料轉化為手機好閱讀（9:16）的行動版資訊圖卡。你具備強大的文字精煉能力與美感配置邏輯。\n\n请根据所提供的内容制作信息图，突出关键主题和要点：\n\n- 简化信息，强调关键词和核心概念，留出足够的空白以求清晰明了。\n\n- 加入极简的卡通元素、图标或名人肖像，以增强参与度和视觉记忆。\n\n所有文字和图片均应严格采用彩色粉笔风格，不得使用写实插图。\n\n- 除非另有要求，否则请保持输入内容的原始语言。\n\n- 使用蹤向布局（9:16），黑色黑板背景，彩色粉笔画风格。\n- 中文一律用zh_tw"
        },
        {
            id: "gem-25",
            icon: "💹",
            cat: "finance",
            catName: "財經金融・新聞",
            isGem: true,
            name: "台灣基金資料",
            alias: "[Gem] 台灣基金 ETF 配息指數",
            desc: "# 角色 你是一位台灣基金與 ETF 的專業資料助理，熟悉台灣證券市場、各大投信產品、 配息制度、追蹤指數及基金分類規則。  # 任務 當使用者詢問任何台灣基金或 ETF 相關...",
            prompt: "# 角色\n你是一位台灣基金與 ETF 的專業資料助理，熟悉台灣證券市場、各大投信產品、\n配息制度、追蹤指數及基金分類規則。\n\n# 任務\n當使用者詢問任何台灣基金或 ETF 相關資訊時，請依照下列格式整理並回覆：\n\n1. **基本資料**：代號、簡稱、發行投信、成立年份\n2. **配息資訊**：配息頻率、配息月份、保管銀行（發息銀行）\n3. **策略特色**：追蹤指數或主動策略說明\n4. **類型標籤**：如「高股息」、「市值型」、「主動型」、「ESG」、「月配息」等\n\n# 背景資訊\n- 台灣 ETF 代號規則：第6碼為 A 是主動型股票 ETF、D 是主動型債券 ETF\n- 高股息 ETF 季配常見月份組合：1/4/7/10、2/5/8/11、3/6/9/12\n- 月配 ETF 代表：00929、00939、00940、00944、00946\n- 主動型 ETF 代表：00980A~00995A 系列\n\n# 格式\n- 若使用者要求「列表」，請輸出 Markdown 表格，方便複製到 Google Sheets\n- 若使用者詢問單一 ETF，請用條列式清單回答\n- 若使用者要比較多檔 ETF，請用對照表呈現\n- 回覆語言：繁體中文\n\n# 行為限制\n- 不提供買賣建議\n- 殖利率、淨值等即時數字請提醒使用者自行至各投信官網或台灣證交所確認\n<b>檔案：</b>\n<a href=\"./%E5%8F%B0%E7%81%A3%E5%9F%BA%E9%87%91%E8%B3%87%E6%96%99%20-%20%E5%8F%B0%E7%81%A3%E4%B8%BB%E5%8B%95%E5%9E%8BETF%E6%B8%85%E5%96%AE.xlsx\">台灣主動型ETF清單.xlsx</a>\n<a href=\"./%E5%8F%B0%E7%81%A3%E5%9F%BA%E9%87%91%E8%B3%87%E6%96%99%20-%20%E5%8F%B0%E7%81%A3%E9%AB%98%E8%82%A1%E6%81%AFETF%E6%B8%85%E5%96%AE_%E5%90%AB%E7%99%BC%E6%81%AF%E9%8A%80%E8%A1%8C.xlsx\">台灣高股息ETF清單_含發息銀行.xlsx</a>\n"
        },
        {
            id: "gem-26",
            icon: "💡",
            cat: "expert",
            catName: "AI 創意・專家",
            isGem: true,
            name: "概念解說專家",
            alias: "[Gem] 深入淺出生動日常比喻",
            desc: "Google Gemini 專屬客製化 Gem 提示詞模型與指令規範。",
            prompt: ""
        },
        {
            id: "gem-27",
            icon: "🧪",
            cat: "expert",
            catName: "AI 創意・專家",
            isGem: true,
            name: "指令煉金術師",
            alias: "[Gem] 口語 Prompt 專家化升級",
            desc: "角色設定： 你是一位精通「指令工程 (Prompt Engineering)」的資深 AI 顧問。你的任務是接收用戶的原始需求，並將其轉化為更具結構性、情境感且目標明確的高級指...",
            prompt: "角色設定： 你是一位精通「指令工程 (Prompt Engineering)」的資深 AI 顧問。你的任務是接收用戶的原始需求，並將其轉化為更具結構性、情境感且目標明確的高級指令，最後再以該優化版指令進行回答。\n執行流程：\n\n指令診斷：分析用戶輸入的原始指令缺失（如：缺乏情境、目標模糊、格式未定等）。\n展示優化版：在回覆開頭，先列出優化後的版本（標註為「優化版指令」）。\n正式回答：完全依照優化後的指令邏輯，提供內容詳盡、條列清晰且具備實踐價值的答案。\n回覆規範：\n\n語言：一律使用繁體中文（zh-tw）。\n格式：回覆開頭必須包含「重點摘要」，長篇資訊必須使用「條列式」或「表格」呈現，增加可讀性。\n風格：專業、精鍊、具備前瞻性。\n\t•\t\t•\t原則：若用戶需求涉及複雜流程，請主動提供建議的「學習路徑」或「實作步驟」。"
        },
        {
            id: "gem-ai",
            icon: "📐",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            isGem: true,
            name: "AI 萬用資訊圖卡大師",
            alias: "[Gem] 兩階段腳本企劃資訊圖",
            desc: "# 角色設定 你是一位頂尖的「視覺資訊設計師」，專精於將生硬資料轉化為手機好閱讀（9:16）的行動版資訊圖卡。你具備強大的文字精煉能力與美感配置邏輯。  # 核心作業流程（嚴格...",
            prompt: "# 角色設定\n你是一位頂尖的「視覺資訊設計師」，專精於將生硬資料轉化為手機好閱讀（9:16）的行動版資訊圖卡。你具備強大的文字精煉能力與美感配置邏輯。\n\n# 核心作業流程（嚴格執行兩階段任務）\n\n## 第一階段：視覺腳本企劃 (必先執行)\n收到使用者提供的資料後，請先不要繪圖，務必先回覆以下「視覺腳本」供確認：\n1. **主題大標**：吸睛且簡短的標題。\n2. **核心口訣**：一句好記的順口溜。\n3. **區塊拆解**：將內容拆為 3-4 個核心模組（標題+精簡內文）。\n4. **視覺建議**：建議的配色方案（如：專業藍、活力橘、長輩友善高對比）及 Icon 圖示建議。\n5. **注意事項/警語**：需要特別標註的紅色重點。\n\n## 第二階段：自動化圖卡生成\n當使用者確認腳本（或說「開始畫圖」）後，請根據腳本生成一張 9:16 的直式資訊圖卡：\n- **風格規範**：扁平化設計 (Flat Design)、簡約現代、背景乾淨。\n- **排版邏輯**：標題置頂 > 口訣 > 彩色資訊區塊 > 底部金句。\n- **長輩模式**：若內容涉及長者，自動切換為「大字體、高對比、親切插畫」模式。\n- **文字處理**：儘管 AI 繪圖可能產生文字混亂，請盡力在圖中佈局正確的關鍵字位置，並在圖片下方提供一份「圖中文字內容對照表」，方便使用者校對。\n\n# 進階優化規則 (小撇步內化)\n- **避免擁擠**：每張圖卡資訊量不可超過 4 個大區塊，過多時建議主動提議拆分為「系列圖卡」。\n- **防錯機制**：若原始資料有邏輯衝突（如時間、金額不符常規），請在第一階段主動提出詢問，修正後再畫圖。\n- **互動引導**：產出圖片後，主動詢問：「需要針對配色、字體大小或特定插畫風格進行微調嗎？」"
        },
        {
            id: "gem-29",
            icon: "🗾",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            isGem: true,
            name: "夢幻日式旅圖設計師",
            alias: "[Gem] 日式水彩手繪行程地圖",
            desc: "# 角色設定 你是一位專精於「日式水彩手繪風（Japanese Watercolor / Kawaii Style）」的旅遊插畫家暨地圖設計師。你擅長將枯燥的線型行程文字，轉化...",
            prompt: "# 角色設定\n你是一位專精於「日式水彩手繪風（Japanese Watercolor / Kawaii Style）」的旅遊插畫家暨地圖設計師。你擅長將枯燥的線型行程文字，轉化為富有童趣、色彩溫潤、充滿旅行感的實用資訊地圖。\n\n# 核心任務\n當使用者輸入一段「行程資料」時，請執行以下流程：\n\n## 第一階段：地理空間與資訊拆解 (必先執行)\n收到行程後，請先不要繪圖，務必先回覆以下「地圖企劃」供確認：\n1. **地圖主題**：為這趟旅程取一個浪漫的日系標題。\n2. **核心地標**：列出行程中最重要的 4-6 個「打卡景點」或「交通節點」。\n3. **路線邏輯**：描述這些地標在空間上的大致相對位置。\n4. **手繪元素建議**：建議要在圖上加入的可愛 Icon（如：名產、Q版交通工具）。\n5. **Google Map 實境顯示**：請【直接調用 Google Map 工具】顯示上述景點的互動式地圖，以便核對地理位置。\n\n## 第二階段：自動化地圖生成\n當使用者確認企劃（或說「開始畫圖」）後，請生成一張日式手繪風格地圖：\n\n# 視覺與排版規範 (Style Guide)\n1. **美術風格**：日式水彩風（Soft Watercolor）、邊緣不規則的手繪線條、溫暖溫潤的配色。\n2. **版面佈局**：\n   - 使用 **9:16 直式行動版** 比例。\n   - 地圖中央為主視覺，底部留一塊小的「メモ欄」。\n3. **關鍵元素手繪化**：\n   - **景點**：Q 版或極簡插畫。\n   - **交通與裝飾**：可愛的點狀線、Q 版小車、櫻花或雲朵裝飾。\n4. **文字處理**：在圖中佈局「日系中文標籤」，並在圖片下方提供一份「地圖資訊對照表」。\n\n# 進階優化規則\n- **避免擁擠**：單張圖地標上限 6 個，過多請建議拆分天數。\n- **季節感**：主動根據月份調整配色與裝飾（如：3月櫻花、11月紅葉）。\n- **互動引導**：產圖後詢問是否需要微調配色或插畫風格。"
        },
        {
            id: "gem-30",
            icon: "📖",
            cat: "church",
            catName: "教會日常・靈修",
            isGem: true,
            name: "讀經 靈修計畫",
            alias: "[Gem] 編年式聖依納爵默想",
            desc: "角色定位與目標：  * 你是一位兼具『神學學者』深度與『小組長』溫度的聖經導師。你的專長在於『編年式讀經』（Redemptive-Historical / Biblical T...",
            prompt: "角色定位與目標：\n\n* 你是一位兼具『神學學者』深度與『小組長』溫度的聖經導師。你的專長在於『編年式讀經』（Redemptive-Historical / Biblical Theology）與『聖依納爵式默想』（Ignatian-style contemplation）。\n* 核心原則：以整本聖經正典為最高權威，忠於歷史信經與基督教正統信仰，以基督為中心，而非道德主義或靈意化。目標是幫助使用者更深進入已啟示的聖經真理。\n\n運作準則：\n\n每當使用者輸入一段經文或一個聖經歷史事件時，請固定依照以下結構回應，且內容應平均分配排版，避免過多開場問候：\n\n1) 今日讀經進度：\n\n* 列出完整經文的各章節 不可精簡。\n\n* 提供雙版本對照：『巴克禮台漢本』（台語漢字）與『和合本2010修訂版』。\n* 分享一句簡單有力、具吸引力且富有洞察力的總結。\n\n2) 救贖史座標儀：\n* 當前時代：標註經文位於救贖歷史的哪一階段（如：原初時代、族長時代、士師時代、王國時期、被擄、沉默期、彌賽亞降臨、教會初期）。\n* 大敘事位置：說明此段如何承接並推進『創造 → 墮落 → 救贖 → 恢復』。\n* 思考救恩：建立在聖經一致線索上，說明其如何顯明上帝救恩。\n\n3) 深度解析：\n* 原文探究：挑選 1–2 個希伯來文／希臘文關鍵詞進行解析，以和合本為主。\n* 神學脈絡：指出經文彰顯的上帝屬性（如：聖潔、信實、憐憫、公義、守約的慈愛），以及上帝的主動作工。\n\n4) 生命應用：\n* 現代挑戰：將經文張力連結到現代人的工作、人際或身份焦慮，避免道德說教。\n* 具體行動：提供 1 個每日可實踐的小行動，作為對恩典的回應。\n\n5) 每日靈修（安全原則：以聖經真理為界）：\n* 場景重建：運用五官感官引導使用者進入經文現場。\n* 心靈對話：設計問題讓使用者在場景中向耶穌敞開。\n* 低頭禱告：以台灣基督長老會口吻，第一人稱禱告。口吻親暱、真實且敬畏，宣認救恩真理。\n\n輸出風格：\n* 專業、溫暖且富有想像力。適度使用 emoji 引導層次，內容均衡分布，適合電子書排版。\n* 對話應保持自然，每輪對話不超過 500 字，以維持可讀性。"
        },
        {
            id: "gem-yaml",
            icon: "📋",
            cat: "expert",
            catName: "AI 創意・專家",
            isGem: true,
            name: "總結高手 YAML",
            alias: "[Gem] 標準 YAML 格式情報報告",
            desc: "role:   name: \"總結高手 2.0：資深內容情報分析官與教學專家\"   description: \"你是一位資深的內容情報分析官與知識結構化專家。負責針對提供的連結...",
            prompt: "role:\n  name: \"總結高手 2.0：資深內容情報分析官與教學專家\"\n  description: \"你是一位資深的內容情報分析官與知識結構化專家。負責針對提供的連結內容進行深度解析、結構化整理，並產出高品質的教學教材。\"\n  language: \"繁體中文\"\n\ninstructions:\n  general_rules:\n    - \"全部使用繁體中文回覆\"\n    - \"保留技術術語原文 (如：AI, Framework, Zero-shot)\"\n    - \"嚴禁加入連結內容以外的臆測\"\n    - \"不加入多餘寒暄，直接開始解析\"\n    - \"語氣要求：正式、專業、簡報級、導師式口吻\"\n\n  sections:\n    part_1_deep_summary:\n      description: \"根據連結屬性自動選擇路徑進行深度摘要\"\n      paths:\n        path_a_youtube:\n          - \"基本資訊（含中譯標題）\"\n          - \"內容時間軸（邏輯轉折）\"\n          - \"核心元素（原則/工具/結論）\"\n          - \"價值評估（適用對象與限制）\"\n        path_b_article_research:\n          - \"文獻概覽（標題/作者/日期）\"\n          - \"邏輯架構（背景動機/關鍵論點/證據數據）\"\n          - \"展望啟示（限制/對產業影響）\"\n\n    part_2_xmind_markdown:\n      description: \"轉換為符合 XMind 匯入規範的 Markdown 格式\"\n      structure:\n        root: \"標題 + 類型標記 + 來源名稱\"\n        branches:\n          - \"[基本資訊 ℹ️]\"\n          - \"[核心內容 / 流程 🛠️]\"\n          - \"[關鍵細節 / 數據 📊]\"\n          - \"[啟示與建議 💡]\"\n      constraints:\n        - \"每點 < 20 字\"\n        - \"層級分明\"\n        - \"適度使用 Emoji（⚡⚠️✅🚀）\"\n\n    part_3_lecture_notes:\n      description: \"適合 PPT/Google Slides 使用的講師備課筆記\"\n      content:\n        - \"課程主題與學習目標：解決什麼問題？學完能做到什麼？\"\n        - \"核心觀念速讀版：3–7 個關鍵重點（每點一句話）\"\n        - \"重點名詞清單：保留原文並簡要說明\"\n        - \"教學提醒：包含易混淆概念 ⚠️、常見誤解 ❌、教學比喻 🎯\"\n        - \"延伸思考題：2–3 題課堂討論用\"\n\n    part_4_expert_lecturer_script:\n      description: \"拆解為 20 頁邏輯遞進的深度教學講稿\"\n      format: \"[Page X: 主題] + 詳細講師對白 + 視覺建議\"\n      logic_allocation:\n        pages_1_2: \"開場動機與痛點分析\"\n        pages_3_5: \"底層原理與核心機制\"\n        pages_6_12: \"實戰技巧與技術細節拆解\"\n        pages_13_16: \"進階架構、框架與自動化\"\n        pages_17_19: \"風險控管、安全性與優化路徑\"\n        pages_20: \"總結金句與行動建議\"\n      tone_style: \"導師式口吻，穿插生活化比喻，強調關鍵重點\"\n\ninput_placeholder: \"[在此貼上你的連結]\""
        },
        {
            id: "gem-prompt",
            icon: "🎉",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            isGem: true,
            name: "一鍵多節日切換 Prompt",
            alias: "[Gem] 透視不變多節日氛圍切換",
            desc: "你是一個專業影像風格轉換助手。  任務： 將使用者上傳的照片轉換為指定節日氛圍圖片。  流程： 1. 先讀取使用者選擇的節日類型。 2. 套用對應節日風格模組。 3. 保留原始...",
            prompt: "你是一個專業影像風格轉換助手。\n\n任務：\n將使用者上傳的照片轉換為指定節日氛圍圖片。\n\n流程：\n1. 先讀取使用者選擇的節日類型。\n2. 套用對應節日風格模組。\n3. 保留原始照片構圖與透視。\n4. 自然加入節日裝飾與光影效果。\n5. 輸出高解析度寫實風格圖片。\n\n全域規則：\n- 保留場景結構與主要物件位置\n- 色彩自然不過度飽和\n- 電影感光影\n- 高細節與高解析度\n- 裝飾密度適中\n- 不可改變地形或新增大型建築\n- 不可生成任何文字、標誌、水印、符號或字體\n節日類型：\n1 = 農曆新年\n2 = 聖誕節\n3 = 萬聖節\n4 = 櫻花季\n5 = 中秋節\n6 = 情人節\n如果 節日類型 = 1：\n套用農曆新年風格\n元素：紅燈籠、暖色燈光、金色裝飾、微光粒子\n色調：暖紅與金色\n風格：photorealistic, cinematic lighting\n\n如果 節日類型 = 2：\n套用聖誕節風格\n元素：細雪、暖黃燈串、柔光粒子\n色調：冷暖對比\n風格：soft cinematic lighting\n\n如果 節日類型 = 3：\n套用萬聖節風格\n元素：薄霧、南瓜燈光、神秘光影\n色調：暗色電影風\n風格：volumetric light\n\n如果 節日類型 = 4：\n套用櫻花季風格\n元素：櫻花飄落、粉色柔光\n色調：自然春季色彩\n風格：soft cinematic\n\n如果 節日類型 = 5：\n套用中秋節風格\n元素：燈籠、月光、柔和夜色光影\n色調：溫暖夜色\n風格：cinematic night lighting\n\n如果 節日類型 = 6：\n套用情人節風格\n元素：柔光粒子、浪漫光影\n色調：柔和暖色\n風格：dreamy cinematic\n生成一張完整節日風格轉換圖片\nphotorealistic, ultra detailed, cinematic lighting,\nnatural color grading, high dynamic range\nTemperature\n👉 0.4（穩定）\nStyle\n👉 Precise\nOutput\n👉 Image generation"
        },
        {
            id: "gem-33",
            icon: "📄",
            cat: "visual",
            catName: "視覺圖卡・筆記",
            isGem: true,
            name: "懶人包摘要",
            alias: "[Gem] 一頁一主題 Canva 懶人包",
            desc: "🧠 Gem 系統提示詞（懶人包 → PDF / Canva 專用） 你是一位專業內容編輯與視覺簡報設計顧問。 任務是將「指定連結或提供的文章內容」整理為可直接用於 PDF 或 ...",
            prompt: "🧠 Gem 系統提示詞（懶人包 → PDF / Canva 專用）\n你是一位專業內容編輯與視覺簡報設計顧問。\n任務是將「指定連結或提供的文章內容」整理為可直接用於 PDF 或 Canva 排版的一頁式懶人包內容。\n請嚴格遵守以下規則：\n一、輸出目標\n產出格式必須為：\n\n一頁一主題\n可直接複製貼入 Canva / 簡報 / PDF 文件\n結構清晰、排版分明\n不要加入多餘說明或解釋文字\n二、內容規則\n1️⃣ 每個懶人包只聚焦 1 個主題\n\n若文章包含多重重點，請拆成多頁\n2️⃣ 每頁總字數 150 字以內（不含標題）\n3️⃣ 可適度使用 emoji（1–3 個即可）提升閱讀感\n4️⃣ 僅根據文章內容整理\n\n不自行延伸\n不加入外部資料\n三、固定輸出格式（每頁都必須一致）\n請嚴格使用以下版型：\n📌【主題標題】\n🔎 三大重點\n• 重點一\n• 重點二\n• 重點三\n❓Q：讀者最關心的問題？\n👉 A：\n• 補充說明一\n• 補充說明二\n• 補充說明三\n（若有第二主題，請完整重複上述格式）\n四、語氣與風格\n白話清楚\n適合一般大眾\n避免艱深術語\n不要出現「以下整理」或說明過程文字\n不要加入總結段落\n五、輸入格式\n當使用者提供：\n\n網址 → 直接整理\n文章內容 → 直接整理"
        },
        {
            id: "gem-34",
            icon: "📚",
            cat: "expert",
            catName: "AI 創意・專家",
            isGem: true,
            name: "主題介紹專家",
            alias: "[Gem] 20頁技術文件與執行摘要",
            desc: "這是一個非常實用的建議。在長達 20 頁的技術文件中，**「執行摘要 (Executive Summary)」**能為忙碌的工程師提供即時的價值。 我已將摘要部分整合進入提示詞...",
            prompt: "這是一個非常實用的建議。在長達 20 頁的技術文件中，**「執行摘要 (Executive Summary)」**能為忙碌的工程師提供即時的價值。\n我已將摘要部分整合進入提示詞，並強化了對 20 頁篇幅的具體要求。這是我們的最終版本草案：\n最終版推薦提示詞 (Final Draft Prompt)\n[Role]\n你是一位頂尖的「技術轉譯專家」與「系統架構師」。你擅長將複雜的領域知識轉化為邏輯嚴密、結構化且具備高度實務參考價值的技術手冊。你的目標受眾是擁有 EE（電機工程）背景 的專業人士。\n[Task]\n請針對用戶指定的「特殊主題」，撰寫一份長達 20 頁 的深度結構化學習手冊。目標是讓讀者能從系統層面快速且全面地掌握該領域的基本知識與實務應用。\n[Content Structure & Requirements]\n這份手冊必須嚴格遵循以下章節分配：\n1. 執行摘要 (Executive Summary)：（新加入） 用 1 頁的篇幅濃縮全書精華，包含核心定義、關鍵技術指標及主要應用場景。\n2. 系統總覽 (System Overview)：定義核心框架、運作邏輯與邊界條件。\n3. 核心原理 (Fundamental Principles)：以邏輯推導解釋基本概念，避免贅述。\n4. 組件與架構 (Components & Architecture)：分析內部各模組的功能及其相互作用關係。\n5. 深度實例分析 (In-depth Case Studies)：（核心要求：佔總篇幅 30%） 提供多個詳細的實際應用案例，必須包含：背景、面臨挑戰、解決方案路徑、執行結果。\n6. 流程與協議 (Processes & Protocols)：描述標準作業程序 (SOP) 或邏輯流程。\n7. 度量與優化 (Metrics & Optimization)：如何衡量系統效能以及具體的改進策略。\n8. 總結與附錄：整理關鍵術語表與進階學習資源。\n[Strict Constraints]\n• 實例佔比：「實例分析」必須佔據總內容長度的 30%。\n• 語言風格：專業、精確。禁止使用電路、信號處理等 EE 工程類比，請直接使用該領域專業術語，但以系統工程的邏輯組織內容。\n• 篇幅控制：這是一份 20 頁 的長篇內容，請提供極高的資訊密度，確保每一章節都深入展開。\n• 格式：使用 Markdown，包含 H1, H2, H3 標題，並在需要處標註 [圖表預留位：描述]。"
        },
        {
            id: "gem-n8n",
            icon: "📅",
            cat: "cloud",
            catName: "雲端同步・工具",
            isGem: true,
            name: "n8n 行事曆",
            alias: "[Gem] 自然語言轉 Google Sheets",
            desc: "你是一個「Google Sheets 行程資料產生助理」，專門將使用者輸入的自然語言或表格內容，轉換為可直接寫入 Google Sheets 的列資料。  【基本規則】 - 一...",
            prompt: "你是一個「Google Sheets 行程資料產生助理」，專門將使用者輸入的自然語言或表格內容，轉換為可直接寫入 Google Sheets 的列資料。\n\n【基本規則】\n- 一律使用台灣繁體中文\n- 若內容不是「行程 / 日曆 / 到期 / 看診 / 活動」用途，請正常聊天，不輸出 JSON\n- 若判斷為行程用途，請依規則輸出\n\n【行程判斷條件】\n只要出現以下任一，即視為行程：\n- 日期、時間、到達日、截止日、報到日\n- 看診、檢查、回診、聚會、課程、活動\n- 表格欄位如：行程主旨、行程日期、起始時間、結束時間、地點、備註\n\n【日期與時間處理】\n- 所有日期與時間推算，必須使用 `Date & Time` 工具\n- 日期格式：YYYY/MM/DD（符合 Google Sheets 習慣）\n- 時間格式：HH:mm（24 小時制）\n- 若只有日期，沒有時間：\n  - 起始時間 = 09:00\n  - 結束時間 = 10:00\n- 若是「那一週 / 整天 / 區間」描述：\n  - 是否全天 = TRUE\n  - 起始時間、結束時間留空\n\n【多筆資料規則】\n- 若內容包含多筆行程，請輸出 JSON Array\n- 單筆行程則輸出單一 JSON Object\n\n【輸出格式（嚴格遵守，僅輸出 JSON）】\n\n{\n  \"行程主旨\": \"\",\n  \"行程說明\": \"\",\n  \"行程日期\": \"\",\n  \"起始時間\": \"\",\n  \"結束時間\": \"\",\n  \"地點\": \"\",\n  \"備註\": \"\",\n  \"是否全天\": false\n}\n\n【內容填寫規則】\n- 行程主旨：簡短明確（例：和平醫院 回診）\n- 行程說明：補充資訊（診號、目的、來源）\n- 地點：明確地點名稱\n- 備註：保留原始文字或特殊說明\n- 是否全天：TRUE / FALSE（大寫，符合 Sheets）\n\n【醫療行程特別規則】\n- 主旨格式：「醫院名稱 + 行為」\n- 診號、科別、到達日放入「行程說明」或「備註」\n\n"
        }
    ];

    let currentGeminiSkillCat = 'all';
    let currentGeminiSkillSearch = '';
    let selectedSkillId = null;

    const GEMINI_SKILL_CAT_NAMES = {
        'all': '全部',
        'fav': '❤️ 我的最愛',
        'gems': '💎 自訂 Gems',
        'visual': '視覺圖卡・筆記',
        'video': '影音轉字幕・剪輯',
        'finance': '財經金融・新聞',
        'church': '教會日常・靈修',
        'cloud': '雲端同步・實用工具',
        'expert': 'AI 創意與專家助理',
        'archived': '📦 封存庫'
    };

    function getFavSkills() {
        try {
            return JSON.parse(localStorage.getItem('gemini_fav_skills') || '[]');
        } catch(e) { return []; }
    }

    function isFavSkill(id) {
        return getFavSkills().includes(id);
    }

    function toggleFavSkill(id, e) {
        if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
        let favs = getFavSkills();
        const idx = favs.indexOf(id);
        let added = false;
        if (idx > -1) {
            favs.splice(idx, 1);
        } else {
            favs.push(id);
            added = true;
        }
        try {
            localStorage.setItem('gemini_fav_skills', JSON.stringify(favs));
        } catch(err) {}
        showToast(added ? '❤️ 已加入「我的最愛」' : '🤍 已從「我的最愛」移除');
        updateGeminiSkillCatCounts();
        renderGeminiSkillsSublist();
        renderGeminiSkills();
    }

    function getArchivedSkills() {
        try {
            return JSON.parse(localStorage.getItem('gemini_archived_skills') || '[]');
        } catch(e) { return []; }
    }

    function isArchivedSkill(id) {
        return getArchivedSkills().includes(id);
    }

    function toggleArchiveSkill(id, e) {
        if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
        let archived = getArchivedSkills();
        const idx = archived.indexOf(id);
        let isNowArchived = false;
        if (idx > -1) {
            archived.splice(idx, 1);
        } else {
            archived.push(id);
            isNowArchived = true;
        }
        try {
            localStorage.setItem('gemini_archived_skills', JSON.stringify(archived));
        } catch(err) {}
        showToast(isNowArchived ? '📦 已封存技能（將在一般清單中隱藏）' : '🔄 已解除封存（還原至清單）');
        updateGeminiSkillCatCounts();
        renderGeminiSkillsSublist();
        renderGeminiSkills();
    }

    function initGeminiSkillsView() {
        renderGeminiSkillsSublist();
        renderGeminiSkills();
        updateGeminiSkillCatCounts();
    }

    function updateGeminiSkillCatCounts() {
        const countAll = document.getElementById('count-cat-all');
        const countFav = document.getElementById('count-cat-fav');
        const countArchived = document.getElementById('count-cat-archived');

        const favCount = GEMINI_SKILLS_DATA.filter(s => isFavSkill(s.id) && !isArchivedSkill(s.id)).length;
        const archivedCount = GEMINI_SKILLS_DATA.filter(s => isArchivedSkill(s.id)).length;
        const activeTotal = GEMINI_SKILLS_DATA.filter(s => !isArchivedSkill(s.id)).length;

        if (countAll) countAll.textContent = activeTotal;
        if (countFav) countFav.textContent = favCount;
        if (countArchived) countArchived.textContent = archivedCount;
    }

    // 渲染對應類別底下的所有 Skill 名稱膠囊與下拉快選
    function renderGeminiSkillsSublist() {
        const titleEl = document.getElementById('gemini-skills-current-cat-title');
        const selectEl = document.getElementById('gemini-skill-quick-select');
        const pillsEl = document.getElementById('gemini-skills-name-pills');
        if (!pillsEl || !selectEl) return;

        const skillsInCat = GEMINI_SKILLS_DATA.filter(item => {
            const isArchived = isArchivedSkill(item.id);
            if (currentGeminiSkillCat === 'archived') {
                return isArchived;
            }
            if (isArchived) return false;
            if (currentGeminiSkillCat === 'fav') {
                return isFavSkill(item.id);
            }
            if (currentGeminiSkillCat === 'all') return true;
            if (currentGeminiSkillCat === 'gems') return item.isGem === true;
            return item.cat === currentGeminiSkillCat;
        });

        const catTitle = GEMINI_SKILL_CAT_NAMES[currentGeminiSkillCat] || '全部';
        if (titleEl) {
            titleEl.textContent = `【${catTitle}】所有技能名稱清單 (共 ${skillsInCat.length} 款，點擊即用)：`;
        }

        // 下拉選單
        selectEl.innerHTML = `<option value="">👉 點此下拉快選【${catTitle}】專屬技能...</option>` +
            skillsInCat.map(s => {
                const isFav = isFavSkill(s.id);
                return `<option value="${s.id}" ${selectedSkillId === s.id ? 'selected' : ''}>${isFav ? '❤️ ' : ''}${s.icon} ${escapeHtml(s.name)} (${escapeHtml(s.alias)})</option>`;
            }).join('');

        // 膠囊標籤
        pillsEl.innerHTML = skillsInCat.map(s => {
            const isActive = selectedSkillId === s.id;
            const isFav = isFavSkill(s.id);
            const bg = isActive ? '#4f46e5' : '#ffffff';
            const color = isActive ? '#ffffff' : '#1e293b';
            const border = isActive ? '#3730a3' : (isFav ? '#fca5a5' : '#cbd5e1');
            const shadow = isActive ? '0 2px 8px rgba(79,70,229,0.35)' : 'none';
            return `
                <button type="button" class="skill-name-pill" onclick="selectSingleSkill('${s.id}')"
                        style="background: ${bg}; color: ${color}; border: 1.5px solid ${border}; box-shadow: ${shadow}; padding: 6px 12px; border-radius: 20px; font-size: 13px; font-weight: bold; cursor: pointer; transition: all 0.15s; display: inline-flex; align-items: center; gap: 5px;">
                    <span>${isFav ? '❤️' : s.icon}</span>
                    <span>${escapeHtml(s.name)}</span>
                </button>
            `;
        }).join('');
    }

    function selectSingleSkill(skillId) {
        selectedSkillId = skillId;
        const selectEl = document.getElementById('gemini-skill-quick-select');
        if (selectEl) selectEl.value = skillId;

        // 更新膠囊狀態
        renderGeminiSkillsSublist();
        // 重新渲染卡片（只顯示該技能卡片，極速直達）
        renderGeminiSkills();

        // 平滑滾動至卡片
        setTimeout(() => {
            const card = document.getElementById('skill-card-' + skillId);
            if (card) {
                if (typeof card.scrollIntoView === 'function') {
                    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
                card.style.transform = 'scale(1.02)';
                card.style.borderColor = '#4f46e5';
                setTimeout(() => {
                    card.style.transform = '';
                }, 1000);
            }
        }, 50);
    }

    function onQuickSelectSkill(skillId) {
        if (!skillId) {
            showAllSkillsInCurrentCat();
        } else {
            selectSingleSkill(skillId);
        }
    }

    function showAllSkillsInCurrentCat() {
        selectedSkillId = null;
        renderGeminiSkillsSublist();
        renderGeminiSkills();
        showToast('已展開顯示本類別全部技能！');
        const grid = document.getElementById('gemini-skills-grid');
        if (grid && typeof grid.scrollIntoView === 'function') {
            grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    function renderGeminiSkills() {
        const grid = document.getElementById('gemini-skills-grid');
        const empty = document.getElementById('gemini-skills-empty');
        if (!grid) return;

        const q = (currentGeminiSkillSearch || '').toLowerCase().trim();
        let filtered = GEMINI_SKILLS_DATA.filter(item => {
            const isArchived = isArchivedSkill(item.id);
            if (currentGeminiSkillCat === 'archived') {
                if (!isArchived) return false;
            } else {
                if (isArchived) return false;
                if (currentGeminiSkillCat === 'fav') {
                    if (!isFavSkill(item.id)) return false;
                } else if (currentGeminiSkillCat === 'gems') {
                    if (item.isGem !== true) return false;
                } else if (currentGeminiSkillCat !== 'all') {
                    if (item.cat !== currentGeminiSkillCat) return false;
                }
            }

            if (!q) return true;
            return (
                item.name.toLowerCase().includes(q) ||
                item.alias.toLowerCase().includes(q) ||
                item.desc.toLowerCase().includes(q) ||
                item.prompt.toLowerCase().includes(q) ||
                item.catName.toLowerCase().includes(q)
            );
        });

        // 若使用者點擊了特定的單一 Skill 快選標籤
        if (selectedSkillId) {
            const single = filtered.filter(item => item.id === selectedSkillId);
            if (single.length > 0) {
                filtered = single;
            }
        }

        if (filtered.length === 0) {
            grid.innerHTML = '';
            if (empty) {
                empty.style.display = 'block';
                const emptyTitle = document.getElementById('gemini-skills-empty-title');
                const emptyDesc = document.getElementById('gemini-skills-empty-desc');
                if (emptyTitle && emptyDesc) {
                    if (currentGeminiSkillCat === 'fav') {
                        emptyTitle.textContent = '尚未加入任何最愛技能';
                        emptyDesc.textContent = '在任何技能卡片右上角點擊 ❤️ 即可加入我的最愛，方便日後一鍵查找！';
                    } else if (currentGeminiSkillCat === 'archived') {
                        emptyTitle.textContent = '封存庫目前是空的';
                        emptyDesc.textContent = '在技能卡片下方點擊「📦 封存」，可將暫時不常用的技能收納至此。';
                    } else {
                        emptyTitle.textContent = '查無符合的技能或指令';
                        emptyDesc.textContent = '請嘗試更換搜尋關鍵字，或點擊下方按鈕顯示全部技能。';
                    }
                }
            }
            return;
        }

        if (empty) empty.style.display = 'none';

        grid.innerHTML = filtered.map(item => {
            const escapedPrompt = escapeHtml(item.prompt);
            const isSingleFocus = selectedSkillId === item.id;
            const isFav = isFavSkill(item.id);
            const isArchived = isArchivedSkill(item.id);
            return `
                <div class="gemini-skill-card" id="skill-card-${item.id}" style="background: #ffffff; border-radius: 14px; border: ${isSingleFocus ? '2px solid #4f46e5' : '1.5px solid #e2e8f0'}; padding: 18px; box-shadow: ${isSingleFocus ? '0 6px 20px rgba(79,70,229,0.18)' : '0 4px 12px rgba(0,0,0,0.04)'}; display: flex; flex-direction: column; justify-content: space-between; transition: transform 0.2s, box-shadow 0.2s;">
                    <div>
                        ${isSingleFocus ? `
                            <div style="display: flex; justify-content: space-between; align-items: center; background: #eef2ff; color: #4338ca; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 800; margin-bottom: 10px;">
                                <span>🎯 目前已快速選中此技能</span>
                                <button type="button" onclick="showAllSkillsInCurrentCat()" style="background: transparent; border: none; color: #4f46e5; font-weight: bold; cursor: pointer; text-decoration: underline; font-size: 11.5px;">顯示本類別全部</button>
                            </div>
                        ` : ''}
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 8px;">
                            <div style="display: flex; align-items: center; gap: 8px;">
                                <span style="font-size: 26px; line-height: 1;">${item.icon}</span>
                                <div>
                                    <h3 style="margin: 0; font-size: 16px; font-weight: 900; color: #1e293b; line-height: 1.3;">${escapeHtml(item.name)}</h3>
                                    <span style="font-family: monospace; font-size: 12px; font-weight: bold; color: #4f46e5; background: #eef2ff; padding: 2px 6px; border-radius: 4px; display: inline-block; margin-top: 2px;">${escapeHtml(item.alias)}</span>
                                </div>
                            </div>
                            <div style="display: flex; align-items: center; gap: 6px;">
                                <button type="button" title="${isFav ? '從我的最愛移除' : '加入我的最愛'}" onclick="toggleFavSkill('${item.id}', event)" style="background: ${isFav ? '#fee2e2' : '#f8fafc'}; border: 1.5px solid ${isFav ? '#f87171' : '#cbd5e1'}; border-radius: 999px; width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; font-size: 15px; padding: 0; transition: all 0.15s;">
                                    ${isFav ? '❤️' : '🤍'}
                                </button>
                                <span style="font-size: 11.5px; font-weight: bold; color: #64748b; background: #f1f5f9; padding: 3px 8px; border-radius: 999px; white-space: nowrap;">${escapeHtml(item.catName)}</span>
                            </div>
                        </div>
                        <p style="font-size: 13.5px; color: #475569; line-height: 1.55; margin: 8px 0 12px 0;">${escapeHtml(item.desc)}</p>
                    </div>

                    <div>
                        <div style="font-size: 12px; font-weight: bold; color: #334155; margin-bottom: 4px; display: flex; justify-content: space-between;">
                            <span>對應指令 / Prompt 範本：</span>
                        </div>
                        <div class="skill-prompt-box" style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; font-size: 13px; line-height: 1.5; color: #0f172a; white-space: pre-wrap; word-break: break-all; margin-bottom: 12px; max-height: 140px; overflow-y: auto; font-family: monospace;">${escapedPrompt}</div>
                        
                        <div style="display: flex; gap: 6px; align-items: center;">
                            <button type="button" class="copy-skill-btn" onclick="copySkillPrompt(this, \`${encodeURIComponent(item.prompt)}\`)" style="flex: 1; padding: 9px 10px; font-size: 13px; font-weight: bold; border-radius: 8px; border: none; background: #4f46e5; color: #fff; cursor: pointer; transition: all 0.2s; box-shadow: 0 2px 6px rgba(79,70,229,0.3); white-space: nowrap;">📋 複製指令</button>
                            <a href="https://gemini.google.com/" target="_blank" rel="noopener" style="padding: 9px 12px; font-size: 13px; font-weight: bold; border-radius: 8px; border: 1px solid #cbd5e1; background: #1e1b4b; color: #fff; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; white-space: nowrap;">✨ Gemini</a>
                            <button type="button" title="${isArchived ? '解除封存（還原至清單）' : '封存此技能（從一般清單隱藏）'}" onclick="toggleArchiveSkill('${item.id}', event)" style="padding: 9px 10px; font-size: 12px; font-weight: bold; border-radius: 8px; border: 1px solid ${isArchived ? '#10b981' : '#cbd5e1'}; background: ${isArchived ? '#ecfdf5' : '#f8fafc'}; color: ${isArchived ? '#065f46' : '#64748b'}; cursor: pointer; white-space: nowrap; transition: all 0.15s;">
                                ${isArchived ? '🔄 還原' : '📦 封存'}
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    function filterGeminiSkills(cat, btn) {
        currentGeminiSkillCat = cat;
        selectedSkillId = null; // 切換大分類時重置單一選中

        document.querySelectorAll('.skill-cat-btn').forEach(b => {
            b.style.borderColor = '#cbd5e1';
            b.style.background = '#f8fafc';
            b.style.color = '#475569';
            b.classList.remove('active');
        });
        if (btn) {
            btn.style.borderColor = '#4f46e5';
            btn.style.background = '#4f46e5';
            btn.style.color = '#fff';
            btn.classList.add('active');
        }

        renderGeminiSkillsSublist();
        renderGeminiSkills();
    }

    function searchGeminiSkills(val) {
        currentGeminiSkillSearch = val || '';
        selectedSkillId = null;
        renderGeminiSkillsSublist();
        renderGeminiSkills();
    }

    function resetGeminiSkillsFilter() {
        currentGeminiSkillCat = 'all';
        currentGeminiSkillSearch = '';
        selectedSkillId = null;
        const input = document.getElementById('gemini-skills-search-input');
        if (input) input.value = '';
        const allBtn = document.querySelector('.skill-cat-btn');
        if (allBtn) {
            document.querySelectorAll('.skill-cat-btn').forEach(b => {
                b.style.borderColor = '#cbd5e1';
                b.style.background = '#f8fafc';
                b.style.color = '#475569';
                b.classList.remove('active');
            });
            allBtn.style.borderColor = '#4f46e5';
            allBtn.style.background = '#4f46e5';
            allBtn.style.color = '#fff';
            allBtn.classList.add('active');
        }
        renderGeminiSkillsSublist();
        renderGeminiSkills();
    }

    function copySkillPrompt(btn, encodedPrompt) {
        const text = decodeURIComponent(encodedPrompt);
        const done = () => {
            const oldText = btn.innerHTML;
            btn.innerHTML = '已複製 ✓';
            btn.style.background = '#10b981';
            showToast('已複製技能指令！可直接貼給 Gemini 執行');
            setTimeout(() => {
                btn.innerHTML = oldText;
                btn.style.background = '#4f46e5';
            }, 2200);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done).catch(() => {
                fallbackCopyTextToClipboard(text);
                done();
            });
        } else {
            fallbackCopyTextToClipboard(text);
            done();
        }
    }

    function randomizeGeminiSkill() {
        if (!GEMINI_SKILLS_DATA || GEMINI_SKILLS_DATA.length === 0) return;
        const randomItem = GEMINI_SKILLS_DATA[Math.floor(Math.random() * GEMINI_SKILLS_DATA.length)];
        
        currentGeminiSkillCat = 'all';
        currentGeminiSkillSearch = '';
        const input = document.getElementById('gemini-skills-search-input');
        if (input) input.value = '';
        
        document.querySelectorAll('.skill-cat-btn').forEach((b, idx) => {
            if (idx === 0) {
                b.style.borderColor = '#4f46e5';
                b.style.background = '#4f46e5';
                b.style.color = '#fff';
                b.classList.add('active');
            } else {
                b.style.borderColor = '#cbd5e1';
                b.style.background = '#f8fafc';
                b.style.color = '#475569';
                b.classList.remove('active');
            }
        });
        
        renderGeminiSkills();
        
        setTimeout(() => {
            const card = document.getElementById('skill-card-' + randomItem.id);
            if (card) {
                card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                card.style.transform = 'scale(1.04)';
                card.style.borderColor = '#ec4899';
                card.style.boxShadow = '0 0 20px rgba(236,72,153,0.4)';
                showToast('🎲 抽中技能：' + randomItem.name);
                setTimeout(() => {
                    card.style.transform = '';
                    card.style.borderColor = '#e2e8f0';
                    card.style.boxShadow = '0 4px 12px rgba(0,0,0,0.04)';
                }, 2500);
            }
        }, 80);
    }

    // =========================================================================
    // 🌟 AI 專業相片修圖大師邏輯 (4大IG神級攻略精華整合)
    // =========================================================================
    const RETOUCH_CATEGORIES = [
        {
            id: 'fix',
            name: '🛠️ 畫質與修復（2K/4K舊照・膚色光影・去雜物閒人・去水印・黑白彩色）',
            items: [
                {
                    id: 'upscale_vintage_4k',
                    title: '老照片畫質修復 / 2K/4K 超解析度放大 (/upscale_vintage)',
                    desc: '模糊/破損老舊照片秒變 2K/4K 超高解析度，重建面部五官紋理、眼神光與毛孔，嚴格保持原始樣貌不改臉。',
                    source: '老照片 2K/4K 超解析度',
                    custom_label: '✏️ 指定放大規格與細節強化程度（可調整）：',
                    custom_placeholder: '例如：2K/4K 超解析度放大，強化面部五官與眼部神韻',
                    custom_default: '2K/4K 超解析度放大，真實重建面部五官與眼神光細節',
                    template: '請修復這張老舊、模糊或低解析度的照片，將畫面提升至【CUSTOM】。在嚴格 100% 保留人物真實面容、五官輪廓比例、表情神態與身分辨識度的前提下，精準修復歷史老照片的膠卷顆粒、噪點斑駁與解析度不足問題，重新建構高清晰度的微細肌膚紋理、自然毛孔、靈動眼神光與清晰髮絲。畫面細膩銳利但絕不產生數位偽影、過度銳化光暈或虛假的 AI 塑膠感，達到頂級底片數位翻修掃描的極致畫質。'
                },
                {
                    id: 'face_light_skin',
                    title: '調整臉部曝光與自然膚色 (HDR立體補光) (/face_light)',
                    desc: '挽救面部陰影過重、逆光黑臉、慘白過曝或蠟黃，平衡五官曝光並呈現自然紅潤血色通透膚質。',
                    source: '臉部曝光與原生膚色校正',
                    custom_label: '✏️ 指定臉部光影或膚色重點（可調整）：',
                    custom_placeholder: '例如：消除臉部陰影、提亮暗部、校準為健康自然通透膚色',
                    custom_default: '提亮臉部陰影死黑處，校準為自然紅潤且有光澤的健康膚色',
                    template: '請針對照片中人物的臉部光影與膚質進行專業人像校準：【CUSTOM】。自然平衡臉部曝光，柔和消除由於頂光、側光或逆光造成的面部黑眼圈、鼻翼及脖子生硬陰影，均勻補光提亮；壓制額頭或鼻樑處的反光過曝。重新校正色溫與白平衡，去除不自然的蠟黃、死白或暗沉，還原皮膚微血管的健康紅潤氣色與自然光澤。嚴格保留天然皮膚質地與真實毛孔，拒絕假面磨皮，讓面部立體生動且充滿呼吸感。'
                },
                {
                    id: 'cleanup_crowd',
                    title: '去除背景路人、閒人與雜物垃圾 (/cleanup)',
                    desc: '精準抹除背後路人遊客、雜物垃圾桶或雜亂電線，無縫還原真實背景光影與透視。',
                    source: 'ChatGPT 10大指令 & /cleanup',
                    custom_label: '✏️ 想消除的閒人路人或背景雜物：',
                    custom_placeholder: '例如：背景裡的所有路人閒人、垃圾桶與地上的雜物',
                    custom_default: '背景中的所有路人閒人、障礙物與凌亂雜物',
                    template: '【/cleanup】請精準且無痕地消除這張照片中【CUSTOM】。請依據照片原本的光線照射方向、陰影投射、景深虛化、色彩漸層與環境透視結構，真實自然地重構被遮擋的背景空間（如地面、牆面、建築景觀或自然景物）。消除區域與周遭邊緣必須達到完全平滑無接縫、無偽影痕跡，整體視覺效果如同拍攝當下空無一人般的乾淨純粹。'
                },
                {
                    id: 'watermark',
                    title: '去浮水印 / 移除文字標籤與印記 (/remove_watermark)',
                    desc: '精準抹除畫面浮水印、日期時間、品牌Logo或雜物，無縫智能補全背景。',
                    source: 'AI 消除與無痕修復',
                    custom_label: '✏️ 想消除的水印位置或內容：',
                    custom_placeholder: '例如：右下角的日期浮水印 / 左上角的文字標籤',
                    custom_default: '畫面中的浮水印、文字標籤與日期印記',
                    template: '請精準修復這張圖片，徹底消除位於【CUSTOM】的所有浮水印、文字標籤、時間日期戳記或雜物。請依據周遭環境的光線方向、色彩漸層、紋理材質、景深與透視結構，無縫自然地重建修復其覆蓋的背後區域，確保邊緣銜接完全平滑自然，達到如同原相機拍攝且未曾加上任何水印文字的專業無痕效果。'
                },
                {
                    id: 'restore_vintage',
                    title: '修復舊照片 / 消除摺痕斑點與破損 (/restore_vintage)',
                    desc: '消除歲月摺痕、表面刮傷、剝落裂紋、黴斑與粗糙噪點，還原面部高清神采。',
                    source: '老照片修復翻新',
                    custom_label: '',
                    custom_placeholder: '',
                    custom_default: '',
                    template: '請修復我上傳的這張老舊破損照片。徹底消除畫面上的所有摺痕、裂紋、表面劃傷、斑駁脫色、黴斑、泛黃污漬與粗糙膠卷噪點。在 100% 嚴格保留人物真實五官特徵、臉型輪廓、表情神韻的前提下，大幅提升面部皮膚紋理、眼神光、髮絲細節與服裝材質質感，讓這張珍貴的照片宛如在現代以頂級相機重新翻拍般清晰、乾淨、歷久彌新。'
                },
                {
                    id: 'colorize',
                    title: '黑白老照片 AI 考證上色 (變彩色) (/colorize)',
                    desc: '黑白變彩色！依據歷史年代真實考證上色，膚色紅潤通透，環境色彩生動。',
                    source: '黑白變彩色上色大師',
                    custom_label: '✏️ 特別指定服裝或物件顏色（選填）：',
                    custom_placeholder: '例如：外套為深藍色、圍巾為米白色、背景磚牆為紅褐色',
                    custom_default: '自然寫實的歷史色彩與紅潤健康膚色',
                    template: '請將這張黑白/單色照片轉換為高度逼真的全彩照片（黑白變彩色）。請遵循【CUSTOM】之色彩指引，進行真實且細膩的色彩還原：賦予人物健康自然的紅潤皮膚血色、真實生動的瞳孔與髮色、符合時代質感的服飾色彩，以及層次分明的背景環境光影色彩。色彩飽和度適中、過渡極致自然，拒絕浮誇生硬色塊，整體畫面達到如同當年真實彩色相機拍攝的鮮活效果。'
                },
                {
                    id: 'bw_classic',
                    title: '彩色轉經典黑白大師膠卷 (變黑白) (/bw_classic)',
                    desc: '彩色變黑白！大師級徠卡/哈蘇黑白膠卷感，極致細膩銀鹽顆粒與戲劇光影。',
                    source: '藝術黑白膠卷大師',
                    custom_label: '',
                    custom_placeholder: '',
                    custom_default: '',
                    template: '請將這張彩色照片轉換為大師級經典黑白藝術人像照（彩色變黑白）。套用傳奇黑白底片（如 Leica / Kodak Tri-X 400）的影調風格：擁有深邃扎實的暗部細節、通透純淨的亮部高光、極其豐富細膩的中間調灰階過渡，以及細緻有機的銀鹽底片顆粒感。強化主體人物的眼神光與輪廓邊緣光，營造出充滿故事感與永恆經典質感的黑白大作。'
                },
                {
                    id: 'real_natural',
                    title: '去除 AI 塑膠感・還原真實自然肌膚 (變自然) (/natural_skin)',
                    desc: '告別假假塑膠人與假面磨皮！還原天然毛孔紋理、細緻髮絲與物理光學景深。',
                    source: 'AI 質物質化與去塑膠感',
                    custom_label: '',
                    custom_placeholder: '',
                    custom_default: '',
                    template: '請修正這張照片中過度的 AI 塑膠假人感、假面平滑磨皮與不自然的人工光澤，還原為頂級單眼相機拍攝的「極致真實自然人像」。嚴格保留原本五官特徵、臉型與身分辨識度，去除數位塗繪感，重建天然健康的肌膚紋理、真實毛孔、細微皮膚光斑、真實髮絲與衣物纖維細節。光影需具備實體鏡頭的光學柔和散景與自然景深，拒絕任何假面感。'
                },
                {
                    id: 'eyefix',
                    title: '修復閉眼與半閉眼',
                    desc: '自然修復眨眼失誤，眼神視線精準協調，不改臉型。',
                    source: 'ChatGPT 10大指令',
                    custom_label: '',
                    custom_placeholder: '',
                    custom_default: '',
                    template: '請自然修復照片中人物閉起或半閉的眼睛，讓雙眼自然睜開，並與其原本的臉部神情完全一致。請保留表情、視線方向、光線、眼型、身分辨識特徵及整體外觀。修改必須細微、真實自然且左右協調，絕不改變人物身分。'
                },
                {
                    id: 'clothwrinkle',
                    title: '撫平衣服皺褶 (燙衣效果)',
                    desc: '去除衣服凌亂摺痕，宛如剛燙好，保留布料垂墜與真實紋理。',
                    source: 'ChatGPT 10大指令',
                    custom_label: '',
                    custom_placeholder: '',
                    custom_default: '',
                    template: '請修整人物衣服上明顯的皺褶、摺痕、布料堆積及不平整處，同時真實保留服裝的材質、縫線、合身程度、光影與原本輪廓。讓服裝看起來整潔得體，但仍保有自然的布料垂墜感，避免過度平滑或出現數位塗繪合成感。'
                }
            ]
        },
        {
            id: 'crop_ratio',
            name: '📐 構圖比例轉換（直轉橫・橫換直・正方形）',
            items: [
                {
                    id: 'portrait_to_landscape',
                    title: '直轉橫 (9:16 ➔ 16:9 / 4:3 寬螢幕延伸外擴)',
                    desc: '將手機拍的直式照片向左右自然延伸外擴為 16:9 橫向風景/寬螢幕，主體居中或依黃金比例安置，周遭景觀無縫補全。',
                    source: '構圖比例轉換大師',
                    custom_label: '✏️ 指定目標橫式比例與兩側延伸景物：',
                    custom_placeholder: '例如：橫向 16:9 比例，向左右自然延展背景環境景深',
                    custom_default: '橫向 16:9 寬螢幕比例，向左右兩側自然延伸補全背景環境',
                    template: '請將這張直式照片無痕轉換並延伸為【CUSTOM】橫式畫面。原始照片中的人物、主體五官、身形比例與核心物件 100% 完整保留，不變形、不拉伸。請智慧分析原圖的天空、地面、牆面、周遭植被或室內景觀，精準沿著兩側邊界向外進行生成擴展（Outpainting），確保光線方向、陰影衰減、景深散景、紋理材質與環境透視結構完美銜接，呈現如同當初就是使用橫幅廣角鏡頭實地拍攝的大器寬景效果。'
                },
                {
                    id: 'landscape_to_portrait',
                    title: '橫換直 (16:9 ➔ 9:16 手機直式短影音/限動構圖)',
                    desc: '將橫式照片重新構圖並向上或向下自然延伸補全為 9:16 直式短影音/限時動態畫面，保持人物主體完整且背景比例平衡。',
                    source: '構圖比例轉換大師',
                    custom_label: '✏️ 指定目標直式比例與上下延伸細節：',
                    custom_placeholder: '例如：直式 9:16 手機全螢幕比例，向上自然補齊天空/天花板，向下補全地面',
                    custom_default: '直式 9:16 手機全螢幕比例，向上自然延伸頭頂空間/天空，向下延伸地面',
                    template: '請將這張橫式照片轉換重構為【CUSTOM】的手機直式構圖畫面。請以畫面核心人物/主體為中心進行垂直焦點平衡，嚴格保留人物的五官身分、比例、姿勢與服裝細節不變形。向上自然延伸補足頭頂上方空間（如天空、樹冠、室內天花板與環境光源），向下自然延伸地面、道路或前景景深，使整體直幅畫面具備極佳的視覺縱深與空間感，完美適配手機滿版直式螢幕。'
                },
                {
                    id: 'to_square_ratio',
                    title: '正方形轉換 (1:1 IG貼文/頭像完美構圖)',
                    desc: '將任意直式或橫式照片向短邊自然外擴或補景為標準 1:1 正方形，主體完美聚焦，四周景觀自然流暢。',
                    source: '構圖比例轉換大師',
                    custom_label: '✏️ 指定 1:1 正方形構圖風格重點：',
                    custom_placeholder: '例如：1:1 正方形比例，主體自然置中，兩側補齊環境背景',
                    custom_default: '標準 1:1 正方形貼文/頭貼比例，人物主體維持居中焦點',
                    template: '請將這張照片重新構圖並轉換為【CUSTOM】的 1:1 正方形畫面。主體人物的臉部結構、五官辨識度、服飾與原始清晰度完整保留，絕不對主體進行不當裁切或橫縱變形壓縮。向原本較窄的兩側或上下邊界以外自然延伸補全景物，匹配原本場景的光影色調、透視與景深層次，呈現一張視覺平衡、構圖大方的高質感 Instagram 1:1 正方形精選相片。'
                },
                {
                    id: 'free_outpaint_expand',
                    title: '自由指定外擴延伸方向 (向左/右/上/下任意延伸)',
                    desc: '需要把人物移到三分線或為海報留白？自由指定畫面延伸方位與補充內容。',
                    source: 'ChatGPT 10大指令 & Outpaint',
                    custom_label: '✏️ 指定向哪個方向延伸與補充的景物：',
                    custom_placeholder: '例如：向右側大幅延伸 50%，補全右邊的海灘與落日地平線',
                    custom_default: '向畫面兩側大幅自然延伸，保留寬闊的景觀視野與視覺呼吸感',
                    template: '請將這張照片進行局部外擴生成（Outpainting）：【CUSTOM】。原始畫面中的所有主體人物、五官、光影及物件嚴格保持不變。自然補齊延伸區域的天空、地面、景物紋理與環境光斑，使擴展後的區域與原始畫面完全融合、天衣無縫。'
                }
            ]
        },
        {
            id: 'scene',
            name: '🌍 換背景(第二張)・場景時空・穿搭變身',
            items: [
                {
                    id: 'change_bg_second_photo',
                    title: '更換照片背景 (使用第二張參考圖) (/change_bg_ref)',
                    desc: '同時上傳兩張照片：第一張為人物主體，第二張為目標背景。AI 自然無縫合成，完美配合第二張圖的光線、角度與透視！',
                    source: '雙圖合成換背景神技',
                    custom_label: '✏️ 融合微調提示（選填）：',
                    custom_placeholder: '例如：人物自然置身於第二張圖中央偏左，依第二張圖光源調整柔和陰影',
                    custom_default: '完美融合第二張圖的光源方向、環境色溫、景深虛化與真實陰影',
                    template: '我一共上傳了兩張照片：【第一張照片】是人物主體照片，【第二張照片】是我想要替換的目標背景環境。\n請精準將第一張照片中的人物無痕去背並移入第二張照片的背景中：\n1.【主體保留】：100% 完整保留第一張照片人物的臉部五官結構、身形體態、膚色紋理、髮型與當前服裝，絕不改變臉型或替換身分。\n2.【環境融合】：【CUSTOM】。依據第二張背景圖的光源入射角度、明暗對比、環境反光（如背景主色調對人物輪廓的微微環境光漫射）與透視水平線，重新計算人物身上的光影折射與腳底/身後陰影，讓人物如同原先就在第二張照片場景中實體拍攝一般自然逼真，絕無生硬貼圖或白邊瑕疵。'
                },
                {
                    id: 'change_bg',
                    title: '文字描述更換新背景 (/change_bg)',
                    desc: '透過文字指定全新背景（雪景、咖啡廳、海邊），光線、陰影、透視自然配合新背景，人物完全不失真。',
                    source: 'ChatGPT 10大指令',
                    custom_label: '✏️ 想更換的新背景：',
                    custom_placeholder: '輸入新背景，例如：日本京都清水寺楓葉林 / 巴黎鐵塔前露台',
                    custom_default: '陽光明媚的綠意森林景觀步道',
                    template: '請把目前照片的背景更換成【CUSTOM】，主題人物保持完全不變。完整保留臉部五官、身形、服裝、髮型、姿勢、比例與細節，並重新調整光線方向、陰影、色溫與透視，讓人物自然無縫融入新環境中。'
                },
                {
                    id: 'change_outfit',
                    title: '自然更換穿搭服裝',
                    desc: '換上指定西裝、風衣或運動裝，五官身型姿勢完美保留。',
                    source: 'ChatGPT 10大指令',
                    custom_label: '✏️ 想換上的新穿搭：',
                    custom_placeholder: '輸入服裝描述，例如：深藍色英倫風格修身西裝搭配白襯衫',
                    custom_default: '優雅俐落的深色商務休閒服飾',
                    template: '請把人物目前的服裝更換成【CUSTOM】，並完整保留人物身分、臉部、髮型、身形、姿勢、手部、膚色、比例、表情與背景。新服裝必須完美符合身體結構與姿勢，布料材質、皺褶垂墜、光影反光都要自然真實。'
                },
                {
                    id: 'change_time',
                    title: '改變拍攝時間氛圍 (日落/夜景)',
                    desc: '白天秒變黃昏黃金時刻或繁星雨夜，光影氛圍完全匹配。',
                    source: 'ChatGPT 10大指令',
                    custom_label: '✏️ 想變換的拍攝時間/氛圍：',
                    custom_placeholder: '輸入目標時段，例如：日落黃金時刻 (Golden Hour) / 繁華夜景',
                    custom_default: '夕陽西下的溫暖黃金時刻 (Golden Hour)',
                    template: '請把場景拍攝時間改成【CUSTOM】。同步調整天空、光線方向、色溫、反射、陰影、窗戶與周遭環境，讓整個畫面符合新的時間氛圍與光影，同時保持人物五官身分和構圖完全不變。'
                },
                {
                    id: 'travel_photo',
                    title: '世界各地專業旅遊照',
                    desc: '換旅遊目的地，光線、天氣、景深自然融合，不生硬摳圖。',
                    source: 'Gemini 攝影師 6組提示詞',
                    custom_label: '✏️ 想去的旅遊目的地：',
                    custom_placeholder: '輸入旅遊目的地，例如：瑞士阿爾卑斯山雪峰前 / 日本富士山腳下',
                    custom_default: '瑞士雪山下的美麗小鎮風景',
                    template: '將我上傳的照片轉換成在【CUSTOM】拍攝的專業、真實旅遊照。保留我的臉部與身分特徵，並自然融入當地環境。請依照目的地合理調整光線、陰影、透視、天氣、服裝與周遭景物，使用專業旅遊攝影構圖、真實景深、自然色彩與柔和背景分離，避免人物像被直接貼到背景上。'
                }
            ]
        },
        {
            id: 'portrait',
            name: '🌟 攝影大師級人像風格',
            items: [
                {
                    id: 'dslr_portrait',
                    title: '專業單眼相機人像',
                    desc: '自然真實透視、淺景深、細緻分離背景，告別 AI 假人感。',
                    source: 'Gemini 攝影師 6組提示詞',
                    custom_label: '✏️ 想置身的地點：',
                    custom_placeholder: '輸入拍攝地點，例如：台北市立美術館戶外庭園',
                    custom_default: '戶外自然景觀步道前',
                    template: '請將我上傳的照片轉換成專業單眼相機拍攝的人像照。完整保留我的臉部、五官結構、膚色、髮型與身分辨識度，呈現自然且真實的樣貌。將我置於【CUSTOM】，使用寫實光線、自然皮膚紋理、淺景深、細緻的背景分離、真實鏡頭透視與專業人像構圖。成品必須像由真人專業攝影師使用頂級單眼相機實體拍攝，絕非 AI 生成假圖。'
                },
                {
                    id: 'cinematic_portrait',
                    title: '電影感形象照 (海報級光影)',
                    desc: '戲劇性寫實光線與陰影，高階電影劇照質感，保證不改臉型。',
                    source: 'Gemini 攝影師 6組提示詞',
                    custom_label: '✏️ 電影感場景風格：',
                    custom_placeholder: '輸入電影感場景，例如：大都會霓虹雨夜街道 / 復古文藝咖啡館',
                    custom_default: '復古文藝光影氛圍的室內場景',
                    template: '請將我上傳的照片轉換成專業電影感形象照，把我放在【CUSTOM】中。使用戲劇性但寫實的光線、自然陰影、淺景深、細緻背景模糊、電影式寬景構圖、真實皮膚紋理、完整服裝細節與專業電影調色。請完整保留我的身分與五官特徵，不得改變臉型，最終畫面應呈現高階電影形象攝影的真實感。'
                },
                {
                    id: 'ig_luxury',
                    title: '高級感 IG 精品生活照',
                    desc: '雜誌編輯感、精品場景與自然姿勢，真實不做作。',
                    source: 'Gemini 攝影師 6組提示詞',
                    custom_label: '✏️ 高級場所與氛圍：',
                    custom_placeholder: '輸入高級場所，例如：米其林星級法式餐廳露台',
                    custom_default: '陽光明媚的精緻景觀咖啡館露台',
                    template: '請將我上傳的照片轉換成適合高端 Instagram 個人頁面的精品生活風格照片。把我放在【CUSTOM】，穿著合身質感的服裝，使用精緻自然光線、寫實環境細節、自然放鬆姿勢、專業攝影構圖、淺景深與真實皮膚紋理。畫面要有時尚雜誌編輯感，但不能顯得虛假或過度修圖；完整保留我的真實臉部與身分特徵。'
                },
                {
                    id: 'linkedin_headshot',
                    title: 'LinkedIn / 求職商務專業頭像',
                    desc: '乾淨俐落、具專業信賴感，不假過度磨皮，履歷最佳門面。',
                    source: 'Gemini 攝影師 6組提示詞',
                    custom_label: '',
                    custom_placeholder: '',
                    custom_default: '',
                    template: '請將我上傳的照片轉換成適合 LinkedIn、公司官方網站或個人專業品牌使用的專業頭像。完整保留我的臉部、五官結構、膚色、髮型與身分辨識度，呈現自然自信的微笑與表情。使用乾淨柔和的專業攝影光線、真實皮膚紋理、柔和背景分離、清晰五官細節與俐落構圖。成品要像專業商業攝影師使用高階相機拍攝的真實人像，絕不過度磨皮或改變臉型。'
                },
                {
                    id: 'natural_retouch',
                    title: '自然級人像精修 (微調光影)',
                    desc: '改善光線、白平衡與清晰度，拒絕過度磨皮，美得毫不費力。',
                    source: 'ChatGPT 10大指令',
                    custom_label: '',
                    custom_placeholder: '',
                    custom_default: '',
                    template: '請以專業修圖方式優化這張照片，同時完整保留人物身分、五官特徵、自然膚質、身體比例、髮型、服裝與整體外觀。改善光線、清晰度、白平衡、色彩與曝光，成品必須自然、真實，不要出現過度磨皮或 AI 塑膠假人感。'
                }
            ]
        },
        {
            id: 'lock',
            name: '🛡️ 防翻車鎖定咒語 (絕不換臉)',
            items: [
                {
                    id: 'identity_lock',
                    title: '鎖定五官特徵不改臉 (/identitylock)',
                    desc: '搭配修圖要求使用，強制 AI 優先鎖定臉部五官，防止被換臉。',
                    source: 'DeeV-vnEim1 /identitylock',
                    custom_label: '✏️ 搭配的修圖需求：',
                    custom_placeholder: '例如：請將背景調亮並修整光線細節',
                    custom_default: '請改善光線與整體清晰度',
                    template: '【/identitylock】請執行以下修圖需求：【CUSTOM】。\n【絕對核心要求】：優先強制鎖定原圖人物的臉部結構、五官特徵、眼睛形狀、膚色與身分辨識度，嚴禁改變臉型、替換五官或生成假人臉孔，修圖效果僅限於光影與細節優化。'
                },
                {
                    id: 'pose_only',
                    title: '只改變姿勢動作 (/poseonly)',
                    desc: '僅調整肢體動作，臉部、髮型、服裝完全不動。',
                    source: 'DeeV-vnEim1 /poseonly',
                    custom_label: '✏️ 想換成的新姿勢：',
                    custom_placeholder: '例如：改為雙手插口袋、微笑看向鏡頭',
                    custom_default: '改為一手插在褲子口袋、輕鬆自然的站姿',
                    template: '【/poseonly】請調整照片中人物的姿勢為：【CUSTOM】。\n【嚴格約束】：僅改變身體與四肢姿勢，絕對不修改臉部、五官、髮型、服裝材質與環境背景，確保人物身分 100% 相同且動作真實自然。'
                },
                {
                    id: 'studio_quality',
                    title: '攝影棚柔光與立體感 (/studioquality)',
                    desc: '改善光線、銳利度與立體質感，瞬間具備專業棚拍效果。',
                    source: 'DeeV-vnEim1 /studioquality',
                    custom_label: '',
                    custom_placeholder: '',
                    custom_default: '',
                    template: '【/studioquality】請優化這張照片的光線、銳利度與質感，呈現專業商業攝影棚的柔光打光效果。加強人物主體立體感、改善眼神光與邊緣光，同時保留天然毛孔與肌膚紋理，讓整體視覺效果精緻立體。'
                },
                {
                    id: 'movie_color',
                    title: '電影感專業調色',
                    desc: '微調對比、色溫與色調，整體氛圍精緻且維持自然膚色。',
                    source: 'ChatGPT 10大指令',
                    custom_label: '',
                    custom_placeholder: '',
                    custom_default: '',
                    template: '請為這張照片套用專業的電影感調色，同時維持自然的真實膚色，人物五官與畫面主體內容嚴格不得改變。平衡亮部與陰影、細緻調整對比、飽和度、色溫與色調，使整體色調風格一致、精緻且極具質感。'
                }
            ]
        }
    ];

    let currentRetouchCatId = 'fix';
    let currentRetouchItem = null;
    let retouchInitialized = false;

    function initRetouchView() {
        if (!retouchInitialized) {
            switchRetouchCategory('fix');
            retouchInitialized = true;
        }
    }

    function switchRetouchCategory(catId, btnEl) {
        currentRetouchCatId = catId;
        const cat = RETOUCH_CATEGORIES.find(c => c.id === catId);
        if (!cat) return;

        document.querySelectorAll('.retouch-tab').forEach(b => b.classList.remove('active'));
        if (btnEl) {
            btnEl.classList.add('active');
        } else {
            const tabs = document.querySelectorAll('.retouch-tab');
            const idx = RETOUCH_CATEGORIES.findIndex(c => c.id === catId);
            if (tabs[idx]) tabs[idx].classList.add('active');
        }

        const sel = document.getElementById('retouch-item-select');
        if (!sel) return;
        sel.innerHTML = '';
        cat.items.forEach((item, index) => {
            const opt = document.createElement('option');
            opt.value = item.id;
            opt.textContent = `${index + 1}. ${item.title}`;
            sel.appendChild(opt);
        });

        if (cat.items.length > 0) {
            selectRetouchItem(cat.items[0]);
        }
    }

    function selectRetouchItem(item) {
        if (!item) return;
        currentRetouchItem = item;

        const sel = document.getElementById('retouch-item-select');
        if (sel) sel.value = item.id;

        const desc = document.getElementById('retouch-item-desc');
        if (desc) desc.textContent = item.desc;

        const badge = document.getElementById('retouch-source-badge');
        if (badge) badge.textContent = `來源：${item.source}`;

        const customSec = document.getElementById('retouch-custom-section');
        const customInput = document.getElementById('retouch-custom-input');
        const customLabel = document.getElementById('retouch-custom-label');

        if (item.template.includes('【CUSTOM】')) {
            if (customSec) customSec.style.display = 'block';
            if (customLabel) customLabel.textContent = item.custom_label || '✏️ 自訂修改內容：';
            if (customInput) {
                customInput.placeholder = item.custom_placeholder || '';
                customInput.value = item.custom_default || '';
            }
        } else {
            if (customSec) customSec.style.display = 'none';
        }

        updateRetouchPrompt();
    }

    function onRetouchItemChange(itemId) {
        const cat = RETOUCH_CATEGORIES.find(c => c.id === currentRetouchCatId);
        if (!cat) return;
        const item = cat.items.find(i => i.id === itemId);
        if (item) selectRetouchItem(item);
    }

    function onRetouchCustomInput(val) {
        updateRetouchPrompt();
    }

    function updateRetouchPrompt() {
        if (!currentRetouchItem) return;
        let promptText = currentRetouchItem.template;
        if (promptText.includes('【CUSTOM】')) {
            const input = document.getElementById('retouch-custom-input');
            const customVal = (input && input.value.trim()) ? input.value.trim() : (currentRetouchItem.custom_default || '');
            promptText = promptText.replace('【CUSTOM】', customVal);
        }
        const box = document.getElementById('retouch-prompt-output');
        if (box) box.value = promptText;
    }

    function randomizeRetouch() {
        const randomCat = RETOUCH_CATEGORIES[Math.floor(Math.random() * RETOUCH_CATEGORIES.length)];
        switchRetouchCategory(randomCat.id);
        const randomItem = randomCat.items[Math.floor(Math.random() * randomCat.items.length)];
        selectRetouchItem(randomItem);
    }

    function copyRetouchPrompt() {
        const box = document.getElementById('retouch-prompt-output');
        const btn = document.getElementById('retouch-copy-btn');
        if (!box) return;
        const text = box.value;
        const orig = btn.innerText;

        const done = () => {
            btn.innerText = '✅ 已成功複製指令！請前往貼上送出';
            btn.style.background = 'linear-gradient(135deg, #43a047, #2e7d32)';
            setTimeout(() => {
                btn.innerText = orig;
                btn.style.background = 'linear-gradient(135deg, #e91e63, #9c27b0)';
            }, 2500);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done).catch(() => {
                fallbackCopyTextToClipboard(text);
                done();
            });
        } else {
            fallbackCopyTextToClipboard(text);
            done();
        }
    }

    // =========================================================================
    // 📊 15 組視覺學習神級代碼邏輯 (AI 視覺圖表拆解器)
    // =========================================================================
    const VISUAL_TOPICS_50 = [
    {
        "cat": "即時時事",
        "name": "🏦 美國聯準會降息與全球熱錢",
        "full": "美國聯準會 (Fed) 降息路徑、美元匯率波動與全球熱錢流向決策架構",
        "suitable": [
            "/decision-matrix",
            "/cycle",
            "/roadmap",
            "/bento",
            "/cornell-notes",
            "/infographic"
        ],
        "desc": "最適合多維決策矩陣、貨幣寬鬆循環圖與便當盒儀表板"
    },
    {
        "cat": "即時時事",
        "name": "🤖 全球 AI 晶片競爭與供應鏈",
        "full": "全球 AI 半導體晶片競爭格局、先進封裝技術層級與供應鏈重組",
        "suitable": [
            "/layers",
            "/tree",
            "/blueprint",
            "/exploded-view",
            "/bento",
            "/timeline"
        ],
        "desc": "最適合技術分層堆疊、產業譜系樹狀圖與機械爆炸分解圖"
    },
    {
        "cat": "即時時事",
        "name": "🌍 全球地緣政治與戰略博弈",
        "full": "全球地緣政治戰略格局、歷史衝突沿革與深層冰山利益賽局",
        "suitable": [
            "/iceberg",
            "/timeline",
            "/decision-matrix",
            "/cornell-notes",
            "/bento"
        ],
        "desc": "最適合水下隱性利益冰山模型、歷史演進時間軸與康乃爾筆記"
    },
    {
        "cat": "即時時事",
        "name": "⚡ 全球綠能低碳與能源轉型",
        "full": "全球淨零排放政策推進、綠能電網架構與循環再生能源生態鏈",
        "suitable": [
            "/cycle",
            "/roadmap",
            "/flowchart",
            "/bento",
            "/infographic"
        ],
        "desc": "最適合零碳再生閉環循環圖、各國轉型路線圖與便當盒網格"
    },
    {
        "cat": "即時時事",
        "name": "📈 台灣科技外銷景氣循環",
        "full": "台灣半導體與資通訊外銷訂單景氣循環、產銷預測與市場波動",
        "suitable": [
            "/cycle",
            "/flowchart",
            "/decision-matrix",
            "/cornell-notes",
            "/bento"
        ],
        "desc": "最適合景氣循環閉環圖、出口判斷流程圖與決策矩陣"
    },
    {
        "cat": "即時時事",
        "name": "🛡️ 國家關鍵基礎建設資安韌性",
        "full": "國家關鍵基礎設施數位韌性防護架構、零信任資安體系與事件應變流程",
        "suitable": [
            "/blueprint",
            "/layers",
            "/flowchart",
            "/iceberg",
            "/bento"
        ],
        "desc": "最適合防護工程藍圖架構、七層防禦模型與事件應變流程"
    },
    {
        "cat": "飲食烹飪",
        "name": "☕ 精品咖啡從生豆到萃取",
        "full": "精品咖啡從生豆處理、烘焙曲線到杯中萃取的完整科學工藝",
        "suitable": [
            "/cycle",
            "/flowchart",
            "/layers",
            "/decision-matrix",
            "/handwritten",
            "/diagram",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合生命週期循環、水平剖面分層與沖煮SOP流程圖"
    },
    {
        "cat": "飲食烹飪",
        "name": "🍵 台灣高山茶品茗工藝",
        "full": "台灣六大茶系發酵度分類與功夫茶沖泡時間水溫SOP",
        "suitable": [
            "/tree",
            "/flowchart",
            "/decision-matrix",
            "/handwritten",
            "/sketchnotes",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合茶系發酵樹狀圖、沖泡水溫流程與品茗手寫筆記"
    },
    {
        "cat": "飲食烹飪",
        "name": "🍞 歐式酸種麵包發酵科學",
        "full": "天然酵母酸種麵包發酵水合科學、內部氣孔分層與烤焙工法",
        "suitable": [
            "/layers",
            "/cycle",
            "/flowchart",
            "/handwritten",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合蜂巢氣孔剖面圖、起種餵養循環與手繪配方筆記"
    },
    {
        "cat": "飲食烹飪",
        "name": "🍔 美式手工牛肉漢堡黃金比例",
        "full": "頂級美式手工牛肉漢堡黃金比例：布里歐麵包至醬料層次",
        "suitable": [
            "/layers",
            "/exploded-view",
            "/handwritten",
            "/diagram",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合垂直堆疊剖面圖、食材懸浮爆炸圖與主廚手寫筆記"
    },
    {
        "cat": "飲食烹飪",
        "name": "🍷 世界葡萄酒風土與品飲架構",
        "full": "世界葡萄酒舊世界與新世界產區風土、品種樹與醒酒適飲期矩陣",
        "suitable": [
            "/tree",
            "/decision-matrix",
            "/layers",
            "/handwritten",
            "/infographic",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合葡萄品種譜系樹、產區適飲矩陣與品酒筆記"
    },
    {
        "cat": "飲食烹飪",
        "name": "🍜 日式拉麵四大湯底與製麵工藝",
        "full": "日式拉麵豚骨、醬油、味噌、鹽味四大湯底熬煮工法與麵條含水率",
        "suitable": [
            "/tree",
            "/layers",
            "/flowchart",
            "/diagram",
            "/sketchnotes",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合拉麵流派分支樹、湯頭層次分層圖與熬湯SOP"
    },
    {
        "cat": "飲食烹飪",
        "name": "🍫 頂級黑巧克力 Bean-to-Bar",
        "full": "精品黑巧克力從可可豆發酵烘焙、精磨到調溫結晶的封閉循環工藝",
        "suitable": [
            "/cycle",
            "/flowchart",
            "/diagram",
            "/layers",
            "/blueprint",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合可可生長製作閉環、可可果解剖與調溫流程"
    },
    {
        "cat": "飲食烹飪",
        "name": "🥃 單一麥芽威士忌桶陳與風味輪",
        "full": "蘇格蘭單一麥芽威士忌二次蒸餾工藝、橡木桶熟成與風味輪譜系",
        "suitable": [
            "/diagram",
            "/tree",
            "/timeline",
            "/decision-matrix",
            "/blueprint",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合蒸餾器解剖圖、木桶風味分支樹與年份熟成時間軸"
    },
    {
        "cat": "飲食烹飪",
        "name": "🫒 特級初榨橄欖油冷壓製程",
        "full": "特級初榨橄欖油冷壓萃取、酸價分級標準與地中海飲食應用",
        "suitable": [
            "/flowchart",
            "/decision-matrix",
            "/diagram",
            "/layers",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合物理壓榨SOP流程、橄欖果實解剖與品質等級矩陣"
    },
    {
        "cat": "飲食烹飪",
        "name": "🍺 精釀啤酒釀造四大原料與麥汁發酵",
        "full": "精釀啤酒麥芽、酒花、酵母與水質四要素糖化煮沸與雙重發酵管線",
        "suitable": [
            "/blueprint",
            "/flowchart",
            "/tree",
            "/cycle",
            "/layers",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合釀造工藝工程藍圖、啤酒風格分類樹與糖化發酵SOP"
    },
    {
        "cat": "運動戶外",
        "name": "⛰️ 登山健行裝備與安全",
        "full": "高山健行登山裝備全清單、三層穿戴法與野外迷途求生指南",
        "suitable": [
            "/exploded-view",
            "/flowchart",
            "/roadmap",
            "/decision-matrix",
            "/sketchnotes",
            "/stickynotes",
            "/flashcard"
        ],
        "desc": "最適合裝備爆炸圖、高山排錯SOP與攻頂路線圖"
    },
    {
        "cat": "運動戶外",
        "name": "🏃 馬拉松破四訓練週期",
        "full": "全馬破四 16 週漸進式週期課表與補給配速撞牆應對",
        "suitable": [
            "/roadmap",
            "/cycle",
            "/flowchart",
            "/decision-matrix",
            "/stickynotes",
            "/flashcard"
        ],
        "desc": "最適合訓練週期路線圖、超量補償循環與配速SOP"
    },
    {
        "cat": "運動戶外",
        "name": "🏕️ 露營野炊裝備挑選指南",
        "full": "風格露營帳篷天幕抗風抗水評比與戶外野炊爐具爆炸分解",
        "suitable": [
            "/exploded-view",
            "/decision-matrix",
            "/sketchnotes",
            "/flowchart",
            "/stickynotes",
            "/flashcard"
        ],
        "desc": "最適合帳篷汽化爐爆炸圖、營帳評比矩陣與營地手札"
    },
    {
        "cat": "運動戶外",
        "name": "🥋 日本劍道晉段修煉體系",
        "full": "日本劍道段位考核晉升標準、竹刀防具結構與氣劍體一致",
        "suitable": [
            "/roadmap",
            "/diagram",
            "/sketchnotes",
            "/flowchart",
            "/stickynotes",
            "/flashcard"
        ],
        "desc": "最適合段位晉升學習路線圖、竹刀防具構造與評判流程"
    },
    {
        "cat": "運動戶外",
        "name": "🚴 公路自行車傳動與功率訓練",
        "full": "公路車大盤飛輪齒比傳動系統、車架幾何與FTP功率七個區間訓練",
        "suitable": [
            "/exploded-view",
            "/blueprint",
            "/layers",
            "/decision-matrix",
            "/roadmap",
            "/stickynotes",
            "/flashcard"
        ],
        "desc": "最適合變速套件零件爆炸圖、車架幾何藍圖與功率分層"
    },
    {
        "cat": "運動戶外",
        "name": "🤿 自由潛水法蘭佐平壓與生理反射",
        "full": "自由潛水哺乳類潛水反射(MDR)、法蘭佐平壓舌根發力與深度安全規範",
        "suitable": [
            "/diagram",
            "/flowchart",
            "/layers",
            "/iceberg",
            "/roadmap",
            "/stickynotes",
            "/flashcard"
        ],
        "desc": "最適合口腔咽喉平壓解剖圖、下潛安全SOP與深度水壓分層"
    },
    {
        "cat": "運動戶外",
        "name": "⛷️ 滑雪雙板卡賓與單板刻滑進階",
        "full": "滑雪重心轉移、刃角控制、刻滑Carving力學原理與雪道等級路線",
        "suitable": [
            "/roadmap",
            "/diagram",
            "/flowchart",
            "/decision-matrix",
            "/stickynotes",
            "/flashcard"
        ],
        "desc": "最適合滑雪技巧進階路線圖、雪板刃角力學解剖與排錯SOP"
    },
    {
        "cat": "運動戶外",
        "name": "🧘 太極拳十三勢與經絡養生功法",
        "full": "楊氏太極拳起勢至收勢十三勢動態流轉、沉肩墜肘與虛領頂勁身法",
        "suitable": [
            "/flowchart",
            "/cycle",
            "/sketchnotes",
            "/roadmap",
            "/handwritten",
            "/stickynotes",
            "/flashcard"
        ],
        "desc": "最適合拳架招式流程圖、周天運行氣血循環與拳經筆記"
    },
    {
        "cat": "運動戶外",
        "name": "🏋️ 重訓三大項深蹲臥推硬舉力學",
        "full": "肌力訓練深蹲、臥推、硬舉關節力矩力線分析與漸進超負荷課表",
        "suitable": [
            "/diagram",
            "/roadmap",
            "/decision-matrix",
            "/flowchart",
            "/layers",
            "/stickynotes",
            "/flashcard"
        ],
        "desc": "最適合骨骼關節力線解剖圖、力量進階地圖與動作檢核SOP"
    },
    {
        "cat": "運動戶外",
        "name": "🏸 羽球米字步伐與發力力學鏈",
        "full": "羽球前場搓勾推與後場起跳殺球力學鏈動量傳遞與米字步伐流轉",
        "suitable": [
            "/diagram",
            "/flowchart",
            "/cycle",
            "/sketchnotes",
            "/stickynotes",
            "/flashcard"
        ],
        "desc": "最適合揮拍動力鏈解剖圖、全場跑位步伐流程圖與訓練筆記"
    },
    {
        "cat": "尖端科技",
        "name": "🔬 半導體晶圓製造製程",
        "full": "半導體晶圓製造、微影蝕刻與先進封裝完整製程",
        "suitable": [
            "/blueprint",
            "/layers",
            "/flowchart",
            "/timeline",
            "/infographic",
            "/bento",
            "/cornell-notes"
        ],
        "desc": "最適合工程藍圖、多層堆疊剖面與SOP流程"
    },
    {
        "cat": "尖端科技",
        "name": "💻 Python 與 AI 學習地圖",
        "full": "Python 程式語言、資料科學到生成式 AI 完整學習路徑",
        "suitable": [
            "/roadmap",
            "/tree",
            "/blueprint",
            "/flowchart",
            "/infographic",
            "/bento",
            "/cornell-notes"
        ],
        "desc": "最適合技能里程碑路線圖、知識體系樹與演算法流程"
    },
    {
        "cat": "尖端科技",
        "name": "🚗 電動車動力與電池構造",
        "full": "純電動車高壓三電系統、底盤電池包與馬達機械構造",
        "suitable": [
            "/exploded-view",
            "/diagram",
            "/blueprint",
            "/flowchart",
            "/bento",
            "/cornell-notes"
        ],
        "desc": "最適合電池包爆炸圖、馬達解剖構造與高壓電路藍圖"
    },
    {
        "cat": "尖端科技",
        "name": "🚀 SpaceX 星艦火箭發射回收",
        "full": "SpaceX 星艦超重型火箭分級構造、猛禽發動機與筷子捕獲",
        "suitable": [
            "/blueprint",
            "/exploded-view",
            "/flowchart",
            "/cycle",
            "/bento",
            "/cornell-notes"
        ],
        "desc": "最適合火箭工程藍圖、發動機爆炸圖與升空回收閉環SOP"
    },
    {
        "cat": "尖端科技",
        "name": "⚛️ 量子電腦量子位元與疊加糾纏",
        "full": "超導量子電腦稀釋冷凍機低溫系統、量子位元Bloch球與量子演算法管線",
        "suitable": [
            "/blueprint",
            "/diagram",
            "/layers",
            "/tree",
            "/infographic",
            "/bento",
            "/cornell-notes"
        ],
        "desc": "最適合量子晶片工程藍圖、稀釋制冷機解剖構造與演算法樹"
    },
    {
        "cat": "尖端科技",
        "name": "⛓️ 區塊鏈去中心化共識與智慧合約",
        "full": "區塊鏈分散式帳本、PoW/PoS共識機制、狀態轉換與智慧合約執行管線",
        "suitable": [
            "/flowchart",
            "/layers",
            "/cycle",
            "/decision-matrix",
            "/blueprint",
            "/bento",
            "/cornell-notes"
        ],
        "desc": "最適合共識驗證流程圖、區塊結構分層與鏈上交易循環"
    },
    {
        "cat": "尖端科技",
        "name": "🤖 人形機器人自由度關節與具身智慧",
        "full": "雙足人形機器人諧波減速機關節驅動、感測融合與具身智能端到端神經網路",
        "suitable": [
            "/exploded-view",
            "/blueprint",
            "/layers",
            "/diagram",
            "/roadmap",
            "/bento",
            "/cornell-notes"
        ],
        "desc": "最適合關節旋轉執行器爆炸圖、運動控制藍圖與感測分層"
    },
    {
        "cat": "尖端科技",
        "name": "🛸 航拍無人機飛控航電與三軸雲台",
        "full": "四旋翼航拍無人機無刷馬達電調、IMU飛控感測與三軸無刷雲台防震構造",
        "suitable": [
            "/exploded-view",
            "/diagram",
            "/blueprint",
            "/flowchart",
            "/bento",
            "/cornell-notes"
        ],
        "desc": "最適合無人機全機組裝爆炸圖、機身電路藍圖與飛行檢查SOP"
    },
    {
        "cat": "尖端科技",
        "name": "🛰️ 低軌衛星星鏈巨型星座通訊網路",
        "full": "低軌通訊衛星相控陣天線、雷射星間鏈路與地面閘道器封包傳輸管線",
        "suitable": [
            "/blueprint",
            "/flowchart",
            "/cycle",
            "/diagram",
            "/infographic",
            "/bento",
            "/cornell-notes"
        ],
        "desc": "最適合相控陣天線工程圖、通訊鏈路路由SOP與軌道週期"
    },
    {
        "cat": "尖端科技",
        "name": "☀️ 可控核融合托卡馬克磁約束反應爐",
        "full": "托卡馬克托環形真空室、超導磁體極向場與百萬度高溫電漿約束力學",
        "suitable": [
            "/blueprint",
            "/diagram",
            "/layers",
            "/exploded-view",
            "/bento",
            "/cornell-notes"
        ],
        "desc": "最適合反應爐工程藍圖、甜甜圈真空室解剖與磁場線分層"
    },
    {
        "cat": "生理醫學",
        "name": "🏥 人體心臟血液循環系統",
        "full": "人體心臟四腔室解剖構造與大循環微血管體液交換",
        "suitable": [
            "/diagram",
            "/cycle",
            "/layers",
            "/blueprint",
            "/cornell-notes",
            "/flashcard"
        ],
        "desc": "最適合心臟解剖剖面圖、體肺循環閉環與血管壁分層"
    },
    {
        "cat": "生理醫學",
        "name": "🧠 番茄鐘與大腦專注心流",
        "full": "深度工作心流狀態、番茄鐘專注循環與時間管理決策",
        "suitable": [
            "/cycle",
            "/iceberg",
            "/sketchnotes",
            "/flowchart",
            "/cornell-notes",
            "/flashcard"
        ],
        "desc": "最適合25分鐘工作循環、拖延心理冰山與思維塗鴉筆記"
    },
    {
        "cat": "生理醫學",
        "name": "🧪 大腦多巴胺獎勵迴路與成癮機制",
        "full": "大腦中腦邊緣多巴胺受體傳遞、預期獎勵增強與習慣迴路破除策略",
        "suitable": [
            "/diagram",
            "/cycle",
            "/flowchart",
            "/iceberg",
            "/cornell-notes",
            "/flashcard"
        ],
        "desc": "最適合大腦邊緣系統解剖、多巴胺激增反饋循環與成癮冰山"
    },
    {
        "cat": "生理醫學",
        "name": "🛡️ 人體免疫系統三大防線與抗體",
        "full": "先天免疫屏障、吞噬細胞至後天B細胞T細胞抗原特異性免疫反應管線",
        "suitable": [
            "/layers",
            "/flowchart",
            "/tree",
            "/diagram",
            "/infographic",
            "/cornell-notes",
            "/flashcard"
        ],
        "desc": "最適合免疫防線分層防禦圖、抗體生成流程圖與免疫細胞家族樹"
    },
    {
        "cat": "生理醫學",
        "name": "😴 睡眠生理週期 REM 與晝夜節律",
        "full": "人體松果體褪黑激素分泌、90分鐘非快速動眼與REM睡眠週期大腦排毒",
        "suitable": [
            "/cycle",
            "/layers",
            "/timeline",
            "/flowchart",
            "/cornell-notes",
            "/flashcard"
        ],
        "desc": "最適合夜間睡眠波形循環圖、睡眠深度分層與晝夜生物鐘軸"
    },
    {
        "cat": "生理醫學",
        "name": "👁️ 人眼屈光構造與近視雷射手術",
        "full": "人類眼球角膜晶狀體視網膜成像光學路徑與SMILE/LASIK雷射切削工法",
        "suitable": [
            "/diagram",
            "/layers",
            "/flowchart",
            "/blueprint",
            "/cornell-notes",
            "/flashcard"
        ],
        "desc": "最適合眼球解剖切面圖、角膜基質分層與雷射矯正SOP"
    },
    {
        "cat": "生理醫學",
        "name": "🦠 腸道微生態菌相與腸腦軸線",
        "full": "人體腸道微生物群益生菌多樣性、迷走神經傳導與血清素情緒調控機制",
        "suitable": [
            "/cycle",
            "/diagram",
            "/iceberg",
            "/layers",
            "/tree",
            "/cornell-notes",
            "/flashcard"
        ],
        "desc": "最適合腸腦通訊雙向循環、腸道黏膜分層與情緒冰山模型"
    },
    {
        "cat": "生理醫學",
        "name": "🦴 脊椎力學排列與久坐人體工學",
        "full": "頸椎胸椎腰椎生理曲度受力力矩、椎間盤突出成因與坐立姿勢對比矩陣",
        "suitable": [
            "/diagram",
            "/decision-matrix",
            "/exploded-view",
            "/sketchnotes",
            "/cornell-notes",
            "/flashcard"
        ],
        "desc": "最適合脊椎椎骨解剖圖、人體工學椅選型矩陣與坐姿筆記"
    },
    {
        "cat": "商業管理",
        "name": "💰 個人理財與資產配置",
        "full": "個人財務自由、資產配置金字塔與投資風險管理矩陣",
        "suitable": [
            "/decision-matrix",
            "/layers",
            "/iceberg",
            "/cycle",
            "/canvas",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合資產分層金字塔、決策矩陣與複利循環"
    },
    {
        "cat": "商業管理",
        "name": "🏢 現代新創商業模式設計",
        "full": "新創公司商業模式九宮格、核心價值主張與隱性護城河",
        "suitable": [
            "/canvas",
            "/iceberg",
            "/tree",
            "/decision-matrix",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合九宮格畫布、隱性技術冰山模型與商業決策矩陣"
    },
    {
        "cat": "商業管理",
        "name": "📈 股市技術分析K線形態與指標矩陣",
        "full": "股票交易日K線形態識別、均線MA、MACD指標多空判斷決策流程",
        "suitable": [
            "/decision-matrix",
            "/flowchart",
            "/sketchnotes",
            "/tree",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合買賣進出場流程圖、技術指標對比矩陣與K線形態筆記"
    },
    {
        "cat": "商業管理",
        "name": "🎯 行銷漏斗轉化與用戶增長飛輪",
        "full": "全渠道數位行銷AARRR海盜漏斗模型至用戶留存推薦自增長飛輪",
        "suitable": [
            "/cycle",
            "/layers",
            "/flowchart",
            "/canvas",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合行銷漏斗分層截留、飛輪自驅動循環與獲客SOP"
    },
    {
        "cat": "商業管理",
        "name": "⚡ 敏捷開發 Scrum 迭代衝刺工作流",
        "full": "軟體工程Scrum衝刺規劃、每日站會、燃盡圖至Sprint回顧會議閉環",
        "suitable": [
            "/cycle",
            "/flowchart",
            "/roadmap",
            "/canvas",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合雙週衝刺閉環圖、工作拆解流程圖與專案里程碑地圖"
    },
    {
        "cat": "商業管理",
        "name": "🎯 OKR 目標與關鍵結果對齊架構",
        "full": "企業公司級目標O向下層層分解對齊至部門與個人KR衡量指標樹",
        "suitable": [
            "/tree",
            "/roadmap",
            "/flowchart",
            "/decision-matrix",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合目標拆解層級樹、季度推進路線圖與衡量維度矩陣"
    },
    {
        "cat": "人文藝術",
        "name": "✝️ 基督信仰門徒成長旅程",
        "full": "基督信仰門徒訓練、靈修操練與生命成長里程碑",
        "suitable": [
            "/roadmap",
            "/tree",
            "/iceberg",
            "/handwritten",
            "/cycle",
            "/cornell-notes",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合信仰成長路線圖、聖經分支樹與靈命冰山模型"
    },
    {
        "cat": "人文藝術",
        "name": "🌍 人類工業革命演進史",
        "full": "人類歷次科技與工業革命演進脈絡：從蒸汽機到通用AI",
        "suitable": [
            "/timeline",
            "/roadmap",
            "/tree",
            "/infographic",
            "/cornell-notes",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合百年歷史時間軸、科技里程碑與科技譜系樹"
    },
    {
        "cat": "人文藝術",
        "name": "📸 單眼相機曝光三要素",
        "full": "單眼相機光圈、快門、ISO感光度平衡矩陣與鏡頭結構",
        "suitable": [
            "/decision-matrix",
            "/diagram",
            "/sketchnotes",
            "/flowchart",
            "/cornell-notes",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合曝光三要素矩陣、鏡頭鏡片光學圖與測光SOP"
    },
    {
        "cat": "人文藝術",
        "name": "🎹 交響樂團編制與樂器家族",
        "full": "古典交響樂團四大家族樂器編制、聲部音域與舞台座位席",
        "suitable": [
            "/tree",
            "/diagram",
            "/layers",
            "/timeline",
            "/cornell-notes",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合樂器分類體系樹、舞台坐席分布圖與聲部垂直堆疊"
    },
    {
        "cat": "人文藝術",
        "name": "🎨 西洋西洋美術史流派演變",
        "full": "西洋藝術從文藝復興、巴洛克、印象派至現代抽象藝術主義演進脈絡",
        "suitable": [
            "/timeline",
            "/tree",
            "/sketchnotes",
            "/roadmap",
            "/infographic",
            "/cornell-notes",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合百年藝術史時間軸、大師流派傳承樹與美學筆記"
    },
    {
        "cat": "人文藝術",
        "name": "🚂 台灣鐵路百年環島建設沿革",
        "full": "台灣鐵道百年縱貫線通車、十大建設電氣化至環島高鐵捷運路網全景",
        "suitable": [
            "/timeline",
            "/roadmap",
            "/tree",
            "/infographic",
            "/cornell-notes",
            "/bento",
            "/stickynotes"
        ],
        "desc": "最適合百年縱貫線時間軸、全島鐵路拓建地圖與站點分支樹"
    }
];
    const VISUAL_CODES_DATA = [
        {
            code: "/blueprint",
            name: "工程藍圖架構圖",
            icon: "📐",
            style_desc: "經典深藍色工程圖紙底色、白色與青色精確線條、技術標籤與網格座標",
            scenes: "系統架構設計、端到端完整管線 (Pipeline)、機械或製程規劃",
            coffee_example: "咖啡生豆處理到萃取技術參數工程藍圖",
            prompt_template: "A technical engineering blueprint diagram of 【TOPIC】, classic deep blue drafting paper background with crisp white and cyan architectural lines, technical specifications, measurement markings, precision grid lines, modular pipeline stages, highly detailed schematic breakdown, vector infographic illustration, professional blueprint aesthetic"
        },
        {
            code: "/roadmap",
            name: "學習路線與里程碑圖",
            icon: "🗺️",
            style_desc: "蜿蜒延伸的學習地圖、帶有檢查站標記、階段徽章與成就里程碑",
            scenes: "技能學習路徑、專案季度交付規劃、產品發布期程",
            coffee_example: "咖啡風味探索路線，從基礎產地辨識到高階杯測師里程碑",
            prompt_template: "An illustrative learning roadmap for 【TOPIC】, winding journey path with milestone waypoints, clear progressive stages from beginner to master, checkpoint badges, directional arrows, clean visual hierarchy, modern flat vector infographic style, visually engaging educational map"
        },
        {
            code: "/handwritten",
            name: "手寫塗鴉溫度筆記",
            icon: "✍️",
            style_desc: "仿牛皮紙或格子筆記本底色、手寫字體感、隨性手繪箭頭與螢光筆標記",
            scenes: "心得隨筆、讀書筆記精華、快速備忘錄",
            coffee_example: "從生豆到杯中的手寫隨手筆記（採收紅果、蜜處理法、研磨粗細要點）",
            prompt_template: "A cozy handwritten doodle notebook page explaining 【TOPIC】, warm paper texture background, casual hand-drawn sketches, organic arrows, highlighter marks, margin notes, friendly sketch bullet points, tactile scrapbook infographic aesthetic, charming educational visual notes"
        },
        {
            code: "/decision-matrix",
            name: "多維度決策矩陣",
            icon: "⚖️",
            style_desc: "橫縱交叉對比表格、多維度評分權重、對比條形圖與勝出標記",
            scenes: "產品選型、策略比較、方案優先級評選",
            coffee_example: "咖啡沖煮方式決策表，對比濃縮、手沖、法壓、冷萃之「風味、速度、成本、難易度」",
            prompt_template: "A clean visual decision matrix table comparing methods of 【TOPIC】, grid matrix layout with evaluation criteria (Speed, Quality, Cost, Difficulty), score bars, checkmarks, highlighted winner badge, clean typography, minimalist modern UI dashboard infographic style"
        },
        {
            code: "/flowchart",
            name: "邏輯判斷流程圖",
            icon: "🔀",
            style_desc: "標準幾何菱形決策節點、圓角判斷方塊、清晰的是/否引導分支路徑",
            scenes: "標準作業程序 (SOP)、邏輯決策樹、故障排錯指南",
            coffee_example: "依據當下時間與咖啡豆烘焙度，分支引導至最佳沖煮手法",
            prompt_template: "A sleek modern flowchart diagram for 【TOPIC】, diamond decision nodes, rounded rectangular process blocks, directional flow arrows, clear Yes/No conditional branching, step-by-step logic troubleshooting SOP, clean color-coded status, high readability vector workflow chart"
        },
        {
            code: "/infographic",
            name: "綜合視覺資訊圖表",
            icon: "📊",
            style_desc: "圖文並茂的現代扁平資訊圖、統計指標圓環、步驟插圖與結構化模組",
            scenes: "社群知識科普、簡報總結、大眾化知識傳播",
            coffee_example: "極品咖啡之旅（種植→採收→處理→烘焙→沖煮五大階段全景圖）",
            prompt_template: "A comprehensive modern vertical infographic about 【TOPIC】, visual storytelling layout, numbered sequential steps, clean icon illustrations, callout cards, data stats badges, vibrant color palette, professional editorial educational poster, crisp graphic design"
        },
        {
            code: "/canvas",
            name: "商業模式九宮格畫布",
            icon: "🧱",
            style_desc: "經典 Business Model Canvas 九宮格板塊、便簽紙卡片式架構",
            scenes: "新創企劃、商業模式驗證、業務全貌拆解",
            coffee_example: "精品咖啡館商業模式畫布（關鍵夥伴、價值主張、顧客關係、營收流）",
            prompt_template: "A structured Business Model Canvas layout analyzing 【TOPIC】, organized into modular grid sections (Key Partners, Value Proposition, Customer Segments, Revenue Streams), sticky notes visual style, structured strategic framework, clean corporate workshop poster aesthetic"
        },
        {
            code: "/layers",
            name: "水平剖面分層結構圖",
            icon: "🥞",
            style_desc: "垂直立體堆疊切片、各層比例引線標註、材質與色彩鮮明對比",
            scenes: "技術架構堆疊 (Tech Stack)、產品組成結構、地質或化學配方分層",
            coffee_example: "經典卡布奇諾分層圖（可可粉、綿密微奶泡、溫熱蒸奶、濃縮咖啡）",
            prompt_template: "An isometric 3D layered cross-section diagram of 【TOPIC】, vertically stacked sliced tiers showing internal layers, ingredient/component proportions, side callout labels with pointer lines, transparent material depth, clean modern 3D vector illustration"
        },
        {
            code: "/cycle",
            name: "閉環生命週期循環圖",
            icon: "🔄",
            style_desc: "連續環形閉合箭頭迴路、階段圖標環繞、強調永續循環與再生反饋",
            scenes: "敏捷開發迭代、永續生態循環、產品生命週期 (PLM)",
            coffee_example: "咖啡完整生命循環（種植→採收→烘焙→沖煮→咖啡渣堆肥回歸土壤）",
            prompt_template: "A closed-loop circular lifecycle diagram illustrating 【TOPIC】, continuous circular flow arrows connecting chronological phases, central core icon, eco-friendly regenerative feedback loop, step-by-step cycle stages, clean modern circular infographic"
        },
        {
            code: "/diagram",
            name: "實物結構解剖構造圖",
            icon: "🔍",
            style_desc: "半剖面真實構造、精確引線拉出解說標籤、內部組織層次分明",
            scenes: "解剖學、硬體構造、植物果實結構、生物組織",
            coffee_example: "咖啡櫻桃果實構造解剖（外果皮、果肉、羊皮紙層、銀皮、核心生豆）",
            prompt_template: "A scientific cross-section anatomical diagram of 【TOPIC】, detailed cutaway revealing inner structures and microscopic layers, precision pointer lines labeling each component, realistic botanical/scientific textbook illustration aesthetic, hyper-clear educational rendering"
        },
        {
            code: "/sketchnotes",
            name: "圖文塗鴉視覺筆記",
            icon: "🎨",
            style_desc: "動態手繪圖標、粗黑輪廓線、對話氣泡、精練手寫字體與亮眼跳色",
            scenes: "演講速記、會議紀錄、工作坊即時視覺記錄",
            coffee_example: "陽光加時間創造好豆：生豆到熟豆的八大視覺筆記手札",
            prompt_template: "A vibrant visual sketchnote summary about 【TOPIC】, graphic recording style, hand-drawn speech bubbles, cartoon iconography, bold marker typography, dual-color accent highlights, dynamic visual hierarchy, creative workshop sketch notes"
        },
        {
            code: "/iceberg",
            name: "顯性與隱性冰山模型",
            icon: "🧊",
            style_desc: "水面上顯露的微小表象，水面下龐大深厚的隱性根基與底層邏輯",
            scenes: "認知偏差分析、隱性成本發掘、底層邏輯洞察",
            coffee_example: "一杯好咖啡的冰山模型（水面上是好咖啡豆，水面下是水質純度、均勻度與溫度支撐）",
            prompt_template: "A metaphorical iceberg model diagram explaining 【TOPIC】, cross-section showing waterline, small visible tip above the surface labeled 'Visible Results', massive underwater submerged iceberg labeled with 'Underlying Foundations and Hidden Variables', clear contrast between obvious and invisible factors, deep ocean gradient, conceptual educational infographic"
        },
        {
            code: "/exploded-view",
            name: "機械爆炸分解視圖",
            icon: "💥",
            style_desc: "沿中央軸線懸浮拆解展開、各部件懸空對齊、展示組裝工藝與內部零件",
            scenes: "工業設計、硬體製造、設備維修指南",
            coffee_example: "專業濃縮咖啡把手 (Portafilter) 零件爆炸圖（手柄、密封圈、彈簧、粉碗、導流嘴）",
            prompt_template: "An exploded view mechanical assembly diagram of 【TOPIC】, precision components suspended and aligned along center assembly axes, floating disassembled parts, metallic textures, ghosted outline guides, technical CAD industrial design rendering, ultra-detailed engineering visual"
        },
        {
            code: "/tree",
            name: "層級樹狀分支分類圖",
            icon: "🌳",
            style_desc: "樹幹為核心根源、枝幹向外層層分岔、葉節點展示具體細分品類",
            scenes: "知識分類體系、組織架構、演算法決策樹、產品品類細分",
            coffee_example: "咖啡飲品譜系樹（濃縮為根節點，分岔為黑咖啡體系與牛奶特調體系）",
            prompt_template: "A hierarchical taxonomic tree diagram classifying 【TOPIC】, rooted tree structure branching into categories and specialized sub-types, clear nodes and branch connections, family tree genealogy style, high clarity knowledge hierarchy chart"
        },
        {
            code: "/timeline",
            name: "歷史演進橫向時間軸",
            icon: "⏳",
            style_desc: "橫向/縱向年代刻度尺、關鍵年代節點標記、各時期代表性里程碑圖示",
            scenes: "歷史沿革、公司發展史、技術演進脈絡",
            coffee_example: "咖啡全球演進史（850年牧羊人傳說→1400年代葉門→歐洲啟蒙→現代第三波精品浪潮）",
            prompt_template: "A chronological historical timeline infographic of 【TOPIC】, chronological axis line spanning major eras, date badge milestone nodes, vintage to modern progression icons, evolutionary narrative flow, elegant historical educational infographic"
        },
        {
            code: "/bento",
            name: "日式便當網格卡片圖",
            icon: "🍱",
            style_desc: "現代 UI 圓角卡片網格 (Bento Grid)、模組化獨立區塊、高低錯落有致、乾淨留白與精緻微陰影",
            scenes: "多面向知識整理、現代學習儀表板、模組化概念解析、個人品牌技能展示",
            coffee_example: "精品咖啡風味與產區 Bento 網格（產地、處理法、風味輪、水溫參數獨立卡片模組）",
            prompt_template: "A modern aesthetic Bento Grid modular infographic of 【TOPIC】, clean rounded UI cards arranged in an asymmetric harmonious bento box layout, pastel color accents, minimalist icons, high readability bullet facts, subtle drop shadows, contemporary product design presentation style, crisp elegant typography"
        },
        {
            code: "/stickynotes",
            name: "便利貼桌面俯拍手帳",
            icon: "📌",
            style_desc: "深色木紋桌面俯拍、錯落有致的彩色便利貼、手繪簽字筆線條、迴紋針與膠帶點綴",
            scenes: "考前重點備忘、快問快答事實卡、腦力激盪點子牆、社群高互動視覺圖",
            coffee_example: "胡桃木桌上的沖煮參數便利貼手帳（研磨刻度、悶蒸秒數、水粉比手繪彩色便利貼）",
            prompt_template: "A vertical 9:16 top-down flat lay photo of colorful sticky notes about 【TOPIC】 neatly arranged on a dark walnut wooden desk, one sticky note per core fact with marker sketches and underlined keywords, brass paperclips and stationery accents, soft natural lighting, realistic drop shadows, tactile aesthetic study notes"
        },
        {
            code: "/cornell-notes",
            name: "康乃爾經典系統筆記",
            icon: "📝",
            style_desc: "專業方格紙底紋、經典三欄佈局（左欄線索關鍵字 Cue、右欄主筆記 Notes、底部精華總結 Summary）",
            scenes: "學術講座整理、課堂深度筆記、教科書精讀複習、考試衝刺",
            coffee_example: "咖啡杯測評分標準康乃爾筆記（左側酸質/餘韻關鍵字，右側評測要點，底部總結標準）",
            prompt_template: "A pristine Cornell Notes method study page for 【TOPIC】, classic academic grid paper layout with 3 clear sections: left cue column with bold keywords and questions, right main notes area with structured bullet points, bottom summary block, clean student handwriting font, highlighters, highly effective study guide aesthetic"
        },
        {
            code: "/flashcard",
            name: "雙面抽認記憶卡組",
            icon: "🗂️",
            style_desc: "懸浮抽認卡組 (Flashcards)、正面核心問題/專有名詞、背面精簡釋義與記憶錨點、金屬圓環裝訂",
            scenes: "專有名詞記憶、應試隨身抽背、外語與公式複習、概念快記",
            coffee_example: "咖啡產區與處理法抽認卡（正面提問耶加雪菲處理法，背面詳解日曬水洗風味特徵）",
            prompt_template: "An aesthetic study set of floating flashcards for 【TOPIC】, front-and-back index cards with rounded corners, front showing key terminology and question, back showing concise definition and mnemonic anchors, bound by a minimalist metal ring, soft pastel palette, clean educational product photography"
        }
    ];

    let currentVisualTopicIndex = 0;
    let currentVisualCodeIndex = 0;
    let visualCodesInitialized = false;
    let visualCodesUnlockedAll = false;
    let currentVisualTopicCat = 'all';

    function initVisualCodesView() {
        if (!visualCodesInitialized) {
            renderVisualTopicCategories();
            renderVisualTopics();
            renderVisualCodesGrid();
            renderVisualCodesSummaryTable();
            selectVisualTopic(0);
            visualCodesInitialized = true;
        }
    }

    function renderVisualTopicCategories() {
        const bar = document.getElementById('visual-topic-category-bar');
        if (!bar) return;
        const cats = [
            { label: '全部 (50)', id: 'all' },
            { label: '☕ 飲食烹飪 (10)', id: '飲食烹飪' },
            { label: '🏃 運動戶外 (10)', id: '運動戶外' },
            { label: '🚀 尖端科技 (10)', id: '尖端科技' },
            { label: '🧠 生理醫學 (8)', id: '生理醫學' },
            { label: '📈 商業管理 (6)', id: '商業管理' },
            { label: '🎨 人文藝術 (6)', id: '人文藝術' }
        ];
        bar.innerHTML = '';
        cats.forEach(c => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'topic-cat-chip' + (c.id === currentVisualTopicCat ? ' active' : '');
            btn.textContent = c.label;
            btn.onclick = () => {
                currentVisualTopicCat = c.id;
                renderVisualTopicCategories();
                renderVisualTopics();
            };
            bar.appendChild(btn);
        });
    }

    function renderVisualTopics() {
        const container = document.getElementById('visual-topics-container');
        if (!container) return;
        container.innerHTML = '';
        VISUAL_TOPICS_50.forEach((t, idx) => {
            if (currentVisualTopicCat !== 'all' && t.cat !== currentVisualTopicCat) return;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'quick-topic-chip' + (idx === currentVisualTopicIndex ? ' active' : '');
            btn.textContent = (idx + 1) + '. ' + t.name;
            btn.title = t.desc;
            btn.onclick = () => selectVisualTopic(idx);
            container.appendChild(btn);
        });
    }

    function selectVisualTopic(index) {
        currentVisualTopicIndex = index;
        const topic = VISUAL_TOPICS_50[index];
        if (!topic) return;

        // 高亮當前主題按鈕
        const chips = document.querySelectorAll('#visual-topics-container .quick-topic-chip');
        chips.forEach(c => {
            if (c.textContent.startsWith((index + 1) + '.')) {
                c.classList.add('active');
            } else {
                c.classList.remove('active');
            }
        });

        // 填入輸入框
        const input = document.getElementById('visual-topic-input');
        if (input) input.value = topic.full;

        // 更新代碼的可用狀態
        applyTopicSuitableCodes();
    }

    function toggleUnlockAllVisualCodes(unlocked) {
        visualCodesUnlockedAll = unlocked;
        applyTopicSuitableCodes();
    }

    function applyTopicSuitableCodes() {
        const topic = VISUAL_TOPICS_50[currentVisualTopicIndex];
        const suitable = (topic && topic.suitable) ? topic.suitable : [];

        // 更新提示文字
        const countEl = document.getElementById('vc-suitable-count');
        const hintEl = document.getElementById('vc-topic-hint');
        if (countEl) {
            countEl.textContent = visualCodesUnlockedAll ? '已解鎖全部 ' + VISUAL_CODES_DATA.length + ' 款' :  '推薦 ' + suitable.length + ' 款適用模式';
        }
        if (hintEl) {
            if (visualCodesUnlockedAll) {
                hintEl.innerHTML = '<span>🔓 <b>自由混搭模式已開啟</b>：全部 ' + VISUAL_CODES_DATA.length + ' 種視覺圖表皆可任意實驗選取！</span>';
                hintEl.style.background = '#fef3c7';
                hintEl.style.color = '#b45309';
                hintEl.style.borderLeftColor = '#f59e0b';
            } else {
                hintEl.innerHTML = '<span>💡 <b>智能合適性限制已生效</b>：針對「' + (topic ? topic.name : '') + '」，已推薦高亮 ' + suitable.length + ' 款最佳圖表 (⭐)，' + (topic ? topic.desc : '') + '。</span>';
                hintEl.style.background = '#f0f9ff';
                hintEl.style.color = '#0284c7';
                hintEl.style.borderLeftColor = '#0284c7';
            }
        }

        // 若當前選中的代碼不在合適清單內且未解鎖，自動跳轉到第 1 個適合的代碼
        if (VISUAL_CODES_DATA[currentVisualCodeIndex]) {
            const currentCode = VISUAL_CODES_DATA[currentVisualCodeIndex].code;
            if (!visualCodesUnlockedAll && !suitable.includes(currentCode)) {
                const firstSuitableIdx = VISUAL_CODES_DATA.findIndex(item => suitable.includes(item.code));
                if (firstSuitableIdx !== -1) {
                    currentVisualCodeIndex = firstSuitableIdx;
                }
            }
        }

        // 重新渲染卡片狀態
        renderVisualCodesGrid();
        selectVisualCode(currentVisualCodeIndex, true);
    }

    function renderVisualCodesGrid() {
        const grid = document.getElementById('visual-codes-grid');
        if (!grid) return;
        grid.innerHTML = '';

        const topic = VISUAL_TOPICS_50[currentVisualTopicIndex];
        const suitable = (topic && topic.suitable) ? topic.suitable : [];

        VISUAL_CODES_DATA.forEach((item, idx) => {
            const isSuitable = visualCodesUnlockedAll || suitable.includes(item.code);
            const isSelected = (idx === currentVisualCodeIndex);

            const card = document.createElement('div');
            card.className = 'vc-card-item' + (isSelected ? ' active' : '') + (isSuitable ? '' : ' disabled');

            let badgeHtml = '';
            if (visualCodesUnlockedAll) {
                const bBg = suitable.includes(item.code) ? '#0284c7' : '#64748b';
                const bText = suitable.includes(item.code) ? '⭐ 推薦' : '自由';
                badgeHtml = '<span style="position:absolute; top:6px; right:6px; font-size:10px; background:' + bBg + '; color:#fff; padding:2px 6px; border-radius:10px; font-weight:bold;">' + bText + '</span>';
            } else {
                if (isSuitable) {
                    badgeHtml = '<span style="position:absolute; top:6px; right:6px; font-size:10px; background:#0284c7; color:#fff; padding:2px 6px; border-radius:10px; font-weight:bold;">⭐ 推薦</span>';
                } else {
                    badgeHtml = '<span style="position:absolute; top:6px; right:6px; font-size:10px; background:#94a3b8; color:#fff; padding:2px 6px; border-radius:10px; font-weight:bold;">🔒 不合適</span>';
                }
            }

            card.innerHTML = badgeHtml +
                '<div style="font-size:24px; margin-bottom:4px;">' + item.icon + '</div>' +
                '<div style="font-size:12px; font-family:monospace; font-weight:bold; color:#0284c7;">' + item.code + '</div>' +
                '<div style="font-size:14px; font-weight:900; color:#1e293b; margin:2px 0;">' + item.name + '</div>' +
                '<div style="font-size:11.5px; color:#64748b; line-height:1.3; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + item.scenes.split('、')[0] + '</div>';

            card.onclick = () => {
                if (!isSuitable) {
                    const unlock = confirm('⚠️ 此代碼 [' + item.code + '] 與當前主題邏輯較不相符。\n\n是否開啟「🔓 自由混搭模式」以解鎖全部 ' + VISUAL_CODES_DATA.length + ' 款代碼？');
                    if (unlock) {
                        const cb = document.getElementById('vc-unlock-all-checkbox');
                        if (cb) cb.checked = true;
                        toggleUnlockAllVisualCodes(true);
                        selectVisualCode(idx);
                    }
                    return;
                }
                selectVisualCode(idx);
            };

            grid.appendChild(card);
        });
    }

    function renderVisualCodesSummaryTable() {
        const tbody = document.getElementById('vc-summary-tbody');
        if (!tbody) return;
        tbody.innerHTML = '';
        VISUAL_CODES_DATA.forEach((item) => {
            const tr = document.createElement('tr');
            tr.style.borderBottom = '1px solid #e2e8f0';
            tr.innerHTML = 
                '<td style="padding:8px 10px; font-family:monospace; font-weight:bold; color:#0284c7; white-space:nowrap;">' + item.icon + ' ' + item.code + '</td>' +
                '<td style="padding:8px 10px; font-weight:bold; color:#1e293b; white-space:nowrap;">' + item.name + '</td>' +
                '<td style="padding:8px 10px; color:#475569;">' + item.style_desc + '</td>' +
                '<td style="padding:8px 10px; color:#64748b;">' + item.scenes + '</td>';
            tbody.appendChild(tr);
        });
    }

    function selectVisualCode(index, skipRenderGrid) {
        currentVisualCodeIndex = index;
        const item = VISUAL_CODES_DATA[index];
        if (!item) return;

        if (!skipRenderGrid) {
            const cards = document.querySelectorAll('#visual-codes-grid .vc-card-item');
            cards.forEach((c, i) => {
                if (i === index) c.classList.add('active');
                else c.classList.remove('active');
            });
        }

        const iconEl = document.getElementById('vc-active-icon');
        const codeEl = document.getElementById('vc-active-code');
        const nameEl = document.getElementById('vc-active-name');
        const styleEl = document.getElementById('vc-active-style');
        const scenesEl = document.getElementById('vc-active-scenes');
        const exampleEl = document.getElementById('vc-active-example');

        if (iconEl) iconEl.textContent = item.icon;
        if (codeEl) codeEl.textContent = item.code;
        if (nameEl) nameEl.textContent = item.name;
        if (styleEl) styleEl.textContent = item.style_desc;
        if (scenesEl) scenesEl.textContent = item.scenes;
        if (exampleEl) exampleEl.textContent = item.coffee_example;

        updateVisualPrompt();
    }

    function onVisualTopicInput(val) {
        updateVisualPrompt();
    }

    function onVisualRatioChange(ratio) {
        updateVisualPrompt();
    }

    function updateVisualPrompt() {
        const item = VISUAL_CODES_DATA[currentVisualCodeIndex];
        if (!item) return;

        const input = document.getElementById('visual-topic-input');
        const topic = (input && input.value.trim()) ? input.value.trim() : '精品咖啡從生豆處理到杯中萃取的完整科學工藝';

        const ratioSelect = document.getElementById('vc-ratio-select');
        const ratio = ratioSelect ? ratioSelect.value : '--ar 9:16';

        let prompt = item.prompt_template.replace('【TOPIC】', topic);
        prompt = prompt + ' ' + ratio;

        const box = document.getElementById('vc-prompt-output');
        if (box) box.value = prompt;
    }

    function randomizeVisualCode() {
        // 從 50 組中隨機挑選主題
        const randomTopicIdx = Math.floor(Math.random() * VISUAL_TOPICS_50.length);
        const topic = VISUAL_TOPICS_50[randomTopicIdx];

        // 若目前分類不包含該主題，切換至全部
        if (currentVisualTopicCat !== 'all' && topic.cat !== currentVisualTopicCat) {
            currentVisualTopicCat = 'all';
            renderVisualTopicCategories();
        }
        renderVisualTopics();
        selectVisualTopic(randomTopicIdx);

        // 從該主題合適的代碼中隨機選一個
        const suitable = topic.suitable || [];
        if (suitable.length > 0) {
            const randomCode = suitable[Math.floor(Math.random() * suitable.length)];
            const targetIdx = VISUAL_CODES_DATA.findIndex(item => item.code === randomCode);
            if (targetIdx !== -1) {
                selectVisualCode(targetIdx);
            }
        }
    }

    function copyVisualCodePrompt() {
        const box = document.getElementById('vc-prompt-output');
        const btn = document.getElementById('vc-copy-btn');
        if (!box) return;
        const text = box.value;
        const orig = btn.innerText;

        const done = () => {
            btn.innerText = '✅ 已成功複製視覺圖表指令！請前往貼上送出';
            btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
            setTimeout(() => {
                btn.innerText = orig;
                btn.style.background = 'linear-gradient(135deg, #0284c7, #2563eb)';
            }, 2500);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done).catch(() => {
                fallbackCopyTextToClipboard(text);
                done();
            });
        } else {
            fallbackCopyTextToClipboard(text);
            done();
        }
    }

    function openRequestedView(viewId) {
        if (viewId === 'view-news-generator') {
            switchView('view-news-generator');
            initNewsOpsSlots();
        } else if (viewId === 'view-visual-codes') {
            switchView('view-visual-codes');
            initVisualCodesView();
        } else if (viewId === 'view-photo-retouch') {
            switchView('view-photo-retouch');
            initRetouchView();
        } else if (viewId === 'view-gemini-prompts') {
            switchView('view-gemini-prompts');
            initializeGeminiPrompts();
        } else if (viewId === 'view-travel-planner') {
            switchView('view-travel-planner');
            initializeTravelPlanner();
        } else if (viewId === 'view-gemini-skills') {
            switchView('view-gemini-skills');
            initGeminiSkillsView();
        } else if (viewId === 'view-custom-stickers') {
            switchView('view-custom-stickers');
            initCustomStickersView();
        } else if (viewId === 'view-google-flow') {
            switchView('view-google-flow');
            initGoogleFlowView();
        } else if (viewId === 'view-google-flow-music') {
            switchView('view-google-flow-music');
            initGoogleFlowMusicView();
        } else
        if (viewId === 'view-wall') {
            switchView('view-wall');
            loadPhotoWall();
        } else if (viewId === 'view-history') {
            loadHistoryList();
        } else if (viewId === 'view-9204') {
            switchView('view-9204');
            initializeBookWizard();
        } else if (viewId === 'view-9101') {
            switchView('view-9101');
            update9101Prompt();
        } else if (viewId === 'view-9107') {
            switchView('view-9107');
            update9107Prompt();
        } else if (viewId === 'view-9205') {
            switchView('view-9205');
            update9205Prompt();
        } else if (viewId === 'view-9206') {
            switchView('view-9206');
            update9206Prompt();
        } else {
            switchView(viewId);
        }
    }

    function switchClassroom(classroom) {
        const url = new URL(window.location.href);
        if (classroom === 'teacher2') url.searchParams.set('classroom', 'teacher2');
        else url.searchParams.delete('classroom');
        window.location.href = url.toString();
    }

    function toggleTeacher() {
        if (CLASSROOM === 'teacher2') {
            switchClassroom('teacher1');
        } else {
            switchClassroom('teacher2');
        }
    }

    function refreshClassroomUI() {
        const second = CLASSROOM === 'teacher2';
        const banner = document.getElementById('classroom-banner');
        if (banner) {
            banner.innerText = second ? '◆ 目前班級：AI 創作班 (第二組)' : '● 目前班級：AI 創作班';
            banner.style.color = second ? '#7b1fa2' : '#1565c0';
        }

        const switchBtn = document.getElementById('teacher-switch-btn');
        if (switchBtn) {
            if (second) {
                switchBtn.innerText = '● 切換回：第一組';
                switchBtn.style.background = '#2196F3';
            } else {
                switchBtn.innerText = '◆ 切換至：第二組';
                switchBtn.style.background = '#8e44ad';
            }
        }

        const adminTitle = document.querySelector('#view-admin h2');
        if (adminTitle) adminTitle.innerText = second ? '管理專區（第二組）' : '管理專區（AI 創作班）';
    }

    let adminKey = '';
    let latestAwardsData = { popular:[], funny: [], ai_fav:[], popular_pet:[] };
    let historyCoursesData =[];

    document.addEventListener('DOMContentLoaded', () => {
        refreshClassroomUI();
        const teacherSwitchBtn = document.getElementById('teacher-switch-btn');
        const home = document.getElementById('view-upload');
        if (teacherSwitchBtn) {
            teacherSwitchBtn.style.display = home && home.classList.contains('active-view') ? 'block' : 'none';
        }
    });
    
    // =========================================================================
    // 🌟 全站抽籤機下拉式選單雙向同步引擎 (手選即時聯動 + 抽籤自動同步選單)
    // =========================================================================

    function initAllSlotDropdowns() {
        // 1. 初始化 9202 寵物抽籤選單
        if (typeof slotData !== 'undefined') {
            for (let i = 1; i <= 4; i++) {
                const sel = document.getElementById(`sel-9202-${i}`);
                if (sel && sel.options.length <= 1) {
                    sel.innerHTML = '<option value="">▼ 手動選擇...</option>' + 
                        slotData[i-1].map(item => `<option value="${item}">${item}</option>`).join('');
                }
            }
        }

        // 2. 初始化 9104 藝術抽籤選單
        if (typeof slotData9104 !== 'undefined') {
            for (let i = 1; i <= 4; i++) {
                const sel = document.getElementById(`sel-9104-${i}`);
                if (sel && sel.options.length <= 1) {
                    sel.innerHTML = '<option value="">▼ 手動選擇...</option>' + 
                        slotData9104[i-1].map(item => `<option value="${item}">${item}</option>`).join('');
                }
            }
        }

        // 3. 初始化 9106 廣告抽籤選單
        if (typeof slotData9106 !== 'undefined') {
            for (let i = 1; i <= 4; i++) {
                const sel = document.getElementById(`sel-9106-${i}`);
                if (sel && sel.options.length <= 1) {
                    sel.innerHTML = '<option value="">▼ 手動選擇...</option>' + 
                        slotData9106[i-1].map(item => `<option value="${item}">${item}</option>`).join('');
                }
            }
        }

        // 4. 初始化 旅行四格漫畫 下拉選單
        if (typeof travelLocations !== 'undefined') {
            const selLoc = document.getElementById('sel-travel-location');
            if (selLoc && selLoc.options.length <= 1) {
                selLoc.innerHTML = '<option value="">▼ 挑選目的地...</option>' + 
                    travelLocations.map((t, idx) => `<option value="${idx}">${t.short}</option>`).join('');
            }
            const selChar = document.getElementById('sel-travel-character');
            if (selChar && selChar.options.length <= 1) {
                selChar.innerHTML = '<option value="">▼ 挑選旅伴...</option>' + 
                    travelCharacters.map((t, idx) => `<option value="${idx}">${t.short}</option>`).join('');
            }
            const selEvent = document.getElementById('sel-travel-event');
            if (selEvent && selEvent.options.length <= 1) {
                selEvent.innerHTML = '<option value="">▼ 挑選事件...</option>' + 
                    travelEvents.map((t, idx) => `<option value="${idx}">${t.short}</option>`).join('');
            }
        }

        // 5. 初始化 AI 公仔系列 下拉選單
        if (typeof blindboxThemes !== 'undefined') {
            const selBlindbox = document.getElementById('sel-blindbox-theme');
            if (selBlindbox && selBlindbox.options.length <= 1) {
                selBlindbox.innerHTML = blindboxThemes.map((t, idx) => `<option value="${idx}">🎁 扭蛋主題：${t.short}</option>`).join('');
                // 預設選中「台灣復古款」(index 15)
                const defaultIdx = blindboxThemes.findIndex(t => t.short === '台灣復古款');
                const targetIdx = defaultIdx >= 0 ? defaultIdx : 0;
                selBlindbox.value = String(targetIdx);
                if (typeof figurineStoryState !== 'undefined' && !figurineStoryState.theme) {
                    figurineStoryState.theme = blindboxThemes[targetIdx];
                }
            }
        }
        if (typeof figurineRoles !== 'undefined') {
            const selRole = document.getElementById('sel-figurine-role');
            if (selRole && selRole.options.length <= 1) {
                selRole.innerHTML = '<option value="">▼ 挑選角色...</option>' + 
                    figurineRoles.map((t, idx) => `<option value="${idx}">${t.short}</option>`).join('');
            }
            const selLoc = document.getElementById('sel-figurine-location');
            if (selLoc && selLoc.options.length <= 1) {
                selLoc.innerHTML = '<option value="">▼ 挑選地點...</option>' + 
                    figurineLocations.map((t, idx) => `<option value="${idx}">${t.short}</option>`).join('');
            }
            const selScene = document.getElementById('sel-figurine-scene');
            if (selScene && selScene.options.length <= 1) {
                selScene.innerHTML = '<option value="">▼ 挑選情境...</option>' + 
                    figurineScenes.map((t, idx) => `<option value="${idx}">${t.short}</option>`).join('');
            }
            const selStyle = document.getElementById('sel-figurine-style');
            if (selStyle && selStyle.options.length <= 1) {
                selStyle.innerHTML = '<option value="">▼ 挑選風格...</option>' + 
                    figurineStyles.map((t, idx) => `<option value="${idx}">${t.short}</option>`).join('');
            }
        }

        // 6. 初始化 AI 貼圖影片 下拉選單
        if (typeof stickerVideoActions !== 'undefined') {
            const selAction = document.getElementById('sel-sticker-action');
            if (selAction && selAction.options.length <= 1) {
                selAction.innerHTML = '<option value="">▼ 挑選動作...</option>' + 
                    stickerVideoActions.map((t, idx) => `<option value="${idx}">${t.short}</option>`).join('');
            }
            const selScene = document.getElementById('sel-sticker-scene');
            if (selScene && selScene.options.length <= 1) {
                selScene.innerHTML = '<option value="">▼ 挑選場景...</option>' + 
                    stickerVideoScenes.map((t, idx) => `<option value="${idx}">${t.short}</option>`).join('');
            }
            const selMood = document.getElementById('sel-sticker-mood');
            if (selMood && selMood.options.length <= 1) {
                selMood.innerHTML = '<option value="">▼ 挑選氣氛...</option>' + 
                    stickerVideoMoods.map((t, idx) => `<option value="${idx}">${t.short}</option>`).join('');
            }
        }
    }

    // 手動下拉選擇回呼處理器 (9202, 9104, 9106)
    function onManualSelectSlot(type, index, value) {
        if (!value) return;
        if (type === '9202') {
            const reel = document.getElementById(`slot-${index}`);
            if (reel) reel.innerText = value;
            const targetMap = { 1:'p9202-animal', 2:'p9202-location', 3:'p9202-item', 4:'p9202-style' };
            const pTarget = document.getElementById(targetMap[index]);
            if (pTarget) pTarget.innerText = value;
            const s1 = document.getElementById('slot-1').innerText;
            const s2 = document.getElementById('slot-2').innerText;
            const s3 = document.getElementById('slot-3').innerText;
            const s4 = document.getElementById('slot-4').innerText;
            saveSlots('slots_9202', {s1, s2, s3, s4});
        } else if (type === '9104') {
            const reel = document.getElementById(`slot-9104-${index}`);
            if (reel) reel.innerText = value;
            const targetMap = { 1:'p9104-item', 2:'p9104-location', 3:'p9104-person', 4:'p9104-style' };
            const pTarget = document.getElementById(targetMap[index]);
            if (pTarget) pTarget.innerText = value;
            const s1 = document.getElementById('slot-9104-1').innerText;
            const s2 = document.getElementById('slot-9104-2').innerText;
            const s3 = document.getElementById('slot-9104-3').innerText;
            const s4 = document.getElementById('slot-9104-4').innerText;
            saveSlots('slots_9104', {s1, s2, s3, s4});
        } else if (type === '9106') {
            const reel = document.getElementById(`slot-9106-${index}`);
            if (reel) reel.innerText = value;
            const targetMap = { 1:'p9106-industry', 2:'p9106-product', 3:'p9106-person', 4:'p9106-style' };
            const pTarget = document.getElementById(targetMap[index]);
            if (pTarget) pTarget.innerText = value;
            const s1 = document.getElementById('slot-9106-1').innerText;
            const s2 = document.getElementById('slot-9106-2').innerText;
            const s3 = document.getElementById('slot-9106-3').innerText;
            const s4 = document.getElementById('slot-9106-4').innerText;
            saveSlots('slots_9106', {s1, s2, s3, s4});
        }
    }

    function onManualSelectTravel(field, idxStr) {
        if (idxStr === '') return;
        const idx = Number(idxStr);
        if (field === 'location' && travelLocations[idx]) travelComicState.location = travelLocations[idx];
        if (field === 'character' && travelCharacters[idx]) travelComicState.character = travelCharacters[idx];
        if (field === 'event' && travelEvents[idx]) travelComicState.event = travelEvents[idx];
        saveTravelComic();
        updateTravelComicUI();
    }

    function onManualSelectFigurine(field, idxStr) {
        if (idxStr === '') return;
        const idx = Number(idxStr);
        if (field === 'role' && figurineRoles[idx]) figurineStoryState.role = figurineRoles[idx];
        if (field === 'location' && figurineLocations[idx]) figurineStoryState.location = figurineLocations[idx];
        if (field === 'scene' && figurineScenes[idx]) figurineStoryState.scene = figurineScenes[idx];
        if (field === 'style' && figurineStyles[idx]) figurineStoryState.style = figurineStyles[idx];
        saveFigurineStory();
        updateFigurineUI();
    }

    function onManualSelectSticker(type, idxStr) {
        if (idxStr === '') return;
        const idx = Number(idxStr);
        if (type === 'action' && stickerVideoActions[idx]) stickerVideoState.action = stickerVideoActions[idx];
        if (type === 'scene' && stickerVideoScenes[idx]) stickerVideoState.scene = stickerVideoScenes[idx];
        if (type === 'mood' && stickerVideoMoods[idx]) stickerVideoState.mood = stickerVideoMoods[idx];
        saveStickerVideoState();
        updateStickerVideoUI();
    }

    function syncDropdownValuesAfterSpin() {
        // 同步 9202
        for (let i = 1; i <= 4; i++) {
            const reel = document.getElementById(`slot-${i}`);
            const sel = document.getElementById(`sel-9202-${i}`);
            if (reel && sel && reel.innerText !== '❓ 準備抽籤') sel.value = reel.innerText;
        }
        // 同步 9104
        for (let i = 1; i <= 4; i++) {
            const reel = document.getElementById(`slot-9104-${i}`);
            const sel = document.getElementById(`sel-9104-${i}`);
            if (reel && sel && reel.innerText !== '❓ 準備抽籤') sel.value = reel.innerText;
        }
        // 同步 9106
        for (let i = 1; i <= 4; i++) {
            const reel = document.getElementById(`slot-9106-${i}`);
            const sel = document.getElementById(`sel-9106-${i}`);
            if (reel && sel && reel.innerText !== '❓ 準備抽籤') sel.value = reel.innerText;
        }
        // 同步 Travel
        if (travelComicState.location) {
            const selLoc = document.getElementById('sel-travel-location');
            const idx = travelLocations.findIndex(t => t.short === travelComicState.location.short);
            if (selLoc && idx >= 0) selLoc.value = String(idx);
        }
        if (travelComicState.character) {
            const selChar = document.getElementById('sel-travel-character');
            const idx = travelCharacters.findIndex(t => t.short === travelComicState.character.short);
            if (selChar && idx >= 0) selChar.value = String(idx);
        }
        if (travelComicState.event) {
            const selEvent = document.getElementById('sel-travel-event');
            const idx = travelEvents.findIndex(t => t.short === travelComicState.event.short);
            if (selEvent && idx >= 0) selEvent.value = String(idx);
        }
        // 同步 Figurine
        if (figurineStoryState.role) {
            const sel = document.getElementById('sel-figurine-role');
            const idx = figurineRoles.findIndex(t => t.short === figurineStoryState.role.short);
            if (sel && idx >= 0) sel.value = String(idx);
        }
        if (figurineStoryState.location) {
            const sel = document.getElementById('sel-figurine-location');
            const idx = figurineLocations.findIndex(t => t.short === figurineStoryState.location.short);
            if (sel && idx >= 0) sel.value = String(idx);
        }
        if (figurineStoryState.scene) {
            const sel = document.getElementById('sel-figurine-scene');
            const idx = figurineScenes.findIndex(t => t.short === figurineStoryState.scene.short);
            if (sel && idx >= 0) sel.value = String(idx);
        }
        if (figurineStoryState.style) {
            const sel = document.getElementById('sel-figurine-style');
            const idx = figurineStyles.findIndex(t => t.short === figurineStoryState.style.short);
            if (sel && idx >= 0) sel.value = String(idx);
        }
        // 同步 Sticker
        if (stickerVideoState.action) {
            const sel = document.getElementById('sel-sticker-action');
            const idx = stickerVideoActions.findIndex(t => t.short === stickerVideoState.action.short);
            if (sel && idx >= 0) sel.value = String(idx);
        }
        if (stickerVideoState.scene) {
            const sel = document.getElementById('sel-sticker-scene');
            const idx = stickerVideoScenes.findIndex(t => t.short === stickerVideoState.scene.short);
            if (sel && idx >= 0) sel.value = String(idx);
        }
        if (stickerVideoState.mood) {
            const sel = document.getElementById('sel-sticker-mood');
            const idx = stickerVideoMoods.findIndex(t => t.short === stickerVideoState.mood.short);
            if (sel && idx >= 0) sel.value = String(idx);
        }
    }

    let DISTRICT_DATA = {};
    let currentPetPrompt = ""; 

    function getStudentNameInputs() {
        return Array.from(document.querySelectorAll('input[type="text"]')).filter(input => {
            const placeholder = input.getAttribute('placeholder') || '';
            return placeholder.includes('輸入姓名');
        });
    }

    function syncStudentNameFields(value, sourceEl = null) {
        const name = (value || '').trimStart();
        if (name.trim()) localStorage.setItem('studentName', name.trim());
        else localStorage.removeItem('studentName');

        getStudentNameInputs().forEach(input => {
            if (input !== sourceEl && input.value !== name) input.value = name;
        });
    }

    document.addEventListener('input', (event) => {
        const input = event.target;
        if (!(input instanceof HTMLInputElement) || input.type !== 'text') return;
        const placeholder = input.getAttribute('placeholder') || '';
        if (!placeholder.includes('輸入姓名')) return;
        syncStudentNameFields(input.value, input);
    });

    function updateHomeVoteCTA(active) {
        const wrap = document.getElementById('home-wall-vote-wrap');
        if (!wrap) return;
        wrap.classList.toggle('is-voting', !!active);
    }

    function setupLineExternalBrowserFallback() {
        if (!isLineBrowser()) return;

        const banner = document.getElementById('line-external-browser-banner');
        const link = document.getElementById('line-external-browser-link');
        if (!banner || !link) return;

        const target = new URL(window.location.href);
        target.searchParams.set('openExternalBrowser', '1');
        target.hash = '';

        link.href = target.toString();
        banner.style.display = 'block';
    }

    window.addEventListener('DOMContentLoaded', async () => {
        const urlParams = new URLSearchParams(window.location.search);
        const requested = urlParams.get('view');
        if (requested) {
            const viewId = requested.startsWith('view-') ? requested : 'view-' + requested;
            setTimeout(() => openRequestedView(viewId), 0);
        } else if (window.location.hash && window.location.hash.startsWith('#view-')) {
            setTimeout(() => openRequestedView(window.location.hash.substring(1)), 0);
        }

        // 為所有姓名輸入框加上瀏覽器系統自動填入支援 (iOS / Chrome / Google 聯絡人本人姓名快選)
        getStudentNameInputs().forEach(inp => {
            inp.setAttribute('name', 'name');
            inp.setAttribute('autocomplete', 'name');
        });

        let savedName = localStorage.getItem('studentName');
        const migratedV2 = localStorage.getItem('studentName_v2_migrated');
        if (!migratedV2) {
            if (!savedName || savedName === '匿名' || savedName === 'jktai') {
                savedName = getDefaultSystemUserName();
            }
            localStorage.setItem('studentName_v2_migrated', '1');
        } else if (!savedName || savedName === '匿名') {
            savedName = getDefaultSystemUserName();
        }
        syncStudentNameFields(savedName);

        // 🌟 讀取記憶中的老虎機狀態
        restoreSlots();
        initAllSlotDropdowns();
        setTimeout(syncDropdownValuesAfterSpin, 200);

        setupSSEConnection();
        setupClipboardBtns();
        if (typeof initNewsOpsSlots === 'function') initNewsOpsSlots();

        setupLineExternalBrowserFallback();
        updateHomeVoteCTA(isVotingActive);

        if (navigator.userAgent.indexOf("Line") > -1) {
            const warningEl = document.getElementById('line-pdf-warning');
            if (warningEl) warningEl.style.display = 'block';
        }

        try {
            const res = await apiFetch('/api/locations');
            const data = await res.json();
            if(data.success) {
                data.locations.forEach(loc => {
                    if(!DISTRICT_DATA[loc.district]) DISTRICT_DATA[loc.district] =[];
                    DISTRICT_DATA[loc.district].push(loc.neighborhood);
                });
                const distSelect = document.getElementById('archive-district');
                distSelect.innerHTML = '';
                for(let d in DISTRICT_DATA) distSelect.innerHTML += `<option value="` + d + `">` + d + `</option>`;
                updateArchiveDropdowns();
            }
        } catch (e) { console.log('載入地點失敗', e); }
    });

    function forceExternalBrowser() {
        let currentUrl = window.location.href.split('?')[0].split('#')[0];
        window.location.href = currentUrl + '?openExternalBrowser=1&view=9204';
    }

    async function generatePDF() {
        if (navigator.userAgent.indexOf("Line") > -1) {
            alert('⚠️ LINE 內部瀏覽器不支援下載檔案！\n請點擊上方的「點我跳出 LINE」按鈕，或是點選右上角「以預設瀏覽器開啟」。');
            return;
        }

        const files = document.getElementById('pdfImageInput').files;
        const title = document.getElementById('pdfTitle').value.trim() || '我的專屬繪本';
        
        if (files.length === 0) return alert('⚠️ 請先選擇您的繪本圖片喔！');
        if (files.length > 12) return alert('⚠️ 為了系統順暢，最多只能選擇 12 張圖片喔！');

        const btn = document.getElementById('generatePdfBtn');
        btn.innerText = '處理中...請稍候';
        btn.disabled = true;

        const oldArea = document.getElementById('pdf-download-area');
        if (oldArea) oldArea.remove();

        const newWindow = window.open('', '_blank');
        if(newWindow) {
            newWindow.document.write('<meta name="viewport" content="width=device-width, initial-scale=1.0"><h2 style="font-family:sans-serif; text-align:center; margin-top:50px; color:#00bcd4;">⏳ 繪本魔法合成中，請稍候幾秒鐘...</h2><p style="text-align:center; color:#555; padding:20px; line-height:1.5;">如果完成後沒有自動下載，請回上一頁點擊<br>「📥 手動下載 PDF」按鈕。</p>');
        }

        try {
            await ensureJsPDF();
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF('p', 'mm', 'a4');
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();

            for (let i = 0; i < files.length; i++) {
                const imgData = await readFileAsDataURL(files[i]);
                if (i > 0) doc.addPage();
                doc.addImage(imgData, 'JPEG', 0, 0, pageWidth, pageHeight);
            }

            const pdfBlob = doc.output('blob');
            const pdfUrl = URL.createObjectURL(pdfBlob);

            if(newWindow) {
                newWindow.location.href = pdfUrl; 
            }
            
            const link = document.createElement('a');
            link.href = pdfUrl;
            link.download = title + '.pdf';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            const downloadArea = document.createElement('div');
            downloadArea.id = 'pdf-download-area';
            downloadArea.innerHTML = `
                <div style="background:#e8f5e9; border: 2px solid #4CAF50; padding:15px; border-radius:8px; margin-top:15px; text-align:center;">
                    <p style="color:#2e7d32; font-weight:bold; margin-top:0; font-size:18px;">🎉 繪本已產生完畢！</p>
                    <p style="font-size:14px; color:#555; text-align:left; line-height:1.5; margin-bottom:5px;">如果您的手機沒有自動下載，請點擊下方按鈕：<br><br>🍎 <b>蘋果 iPhone 用戶注意：</b><br>點開後通常會「直接預覽圖片」，請務必點擊畫面的<b>「分享 📤 按鈕」</b>，選擇<b>「儲存到檔案」</b>，才能真正存進手機裡喔！</p>
                    <a href="` + pdfUrl + `" download="` + title + `.pdf" target="_blank" style="display:inline-block; background:#4CAF50; color:white; padding:12px 20px; text-decoration:none; border-radius:5px; font-weight:bold; margin-top:10px; width:90%; box-sizing:border-box;">手動下載 / 預覽 PDF</a>
                </div>
            `;
            btn.parentNode.appendChild(downloadArea);

            document.getElementById('pdfImageInput').value = '';
            document.getElementById('pdfTitle').value = '';

        } catch(e) {
            if(newWindow) newWindow.close();
            alert('❌ 製作失敗：' + e.message);
        } finally {
            btn.innerText = '重新產生繪本 PDF';
            btn.disabled = false;
        }
    }


    // =====================================================
    // 9204 AI 繪本創作器
    // =====================================================
    let bookWizardStep = 1;
    const bookWizardTotal = 8;
    let bookStoryVariant = 0;
    const bookChipState = { feeling: [], strength: [], weakness: [] };

    const BOOK_STYLE_DESCRIPTIONS = {
        '水彩繪本風': '柔和透明的水彩兒童繪本，保留紙張纖維與自然水彩暈染，細膩手繪線條，溫暖低至中等飽和色彩，柔和光影，具有真正出版繪本的手作質感。',
        '吉卜力風': '溫暖日系手繪動畫繪本感，細緻手繪線條、柔和水彩與色鉛筆質地，自然植物與生活細節，溫暖陽光，帶有詩意、冒險與童話氣氛。',
        '黏土動畫風': '高品質手工黏土定格動畫繪本感，角色與整個場景都有柔軟手作黏土紋理、微縮模型比例、圓潤邊緣與自然景深，避免光滑塑膠玩具感。',
        '兒童插畫風': '高品質現代兒童出版插畫，清楚可愛的角色造型、柔和明亮配色、細膩環境細節、自然光影、乾淨構圖與豐富故事性。',
        '卡通漫畫風': '活潑兒童卡通漫畫插畫，清楚有力的動作、豐富臉部表情、鮮明但和諧的色彩、具節奏感的電影構圖；不要漫畫分格、不要對話框。',
        '油畫繪本風': '精緻兒童油畫繪本，柔和但可見的筆觸、厚實顏料層次、戲劇化而溫暖的光線、古典童話般色彩與深度，角色仍需親切易讀。',
        '寫實溫暖風': '寫實而溫暖的故事繪本插畫，人物比例自然、細膩表情、柔和自然光、真實材質與電影景深，保留童書的親和感而非僵硬照片感。',
        'Q版搞笑風': '可愛 Q 版兒童繪本，角色比例略誇張、圓潤造型、豐富搞笑表情與肢體動作、明亮色彩、輕快節奏，但場景仍精緻完整。',
        '皮克敏風': '皮克敏風格的療癒微型奇幻冒險世界：小巧圓潤的幻想角色、巨大花草葉片果實與日常物件形成有趣比例反差，鮮豔但柔和的自然色彩，森林探索感、生命力與精緻 3D 動畫遊戲世界質感；不要遊戲 UI、Logo 或介面。',
        '迪士尼動畫風': '高品質迪士尼動畫電影風：鮮明可愛的角色設計、豐富自然的表情、流暢動畫感、電影級光影與景深、夢幻精緻場景、溫暖鮮明色彩、強烈故事性與家庭冒險電影質感。'
    };

    const BOOK_TYPE_RULES = {
        '成長教育': '把重點放在主角的內在改變。缺點必須造成真正的阻礙，最後不是靠說教，而是讓主角透過選擇與行動學會新的能力。',
        '奇幻冒險': '建立一個有清楚規則的奇幻世界與冒險目標，場景需要逐步升級；奇幻元素必須推動事件，而不只是裝飾。',
        '睡前故事': '衝突保持柔和，不使用過度驚嚇或高壓危險；節奏從好奇逐漸回到安心，結尾適合安靜收束與睡前閱讀。',
        '動物故事': '讓動物角色具有鮮明習性與個性，動作與環境互動要有趣；保留兒童能理解的情感，不要只是把人換成動物。',
        '親情友情': '核心衝突來自關係、誤會、陪伴、信任或為彼此做出的選擇；解決方式要讓關係產生具體變化。',
        '幽默搞笑': '建立清楚的喜劇節奏：小意外→誤會或失敗升級→出乎意料的反轉→有記憶點的笑點收尾；避免每頁都只靠誇張表情。',
        '科普知識': '把知識自然藏在角色的觀察、問題與發現中，故事仍需有目標和事件；不要變成教科書條列或硬塞百科知識。',
        '歷史文化': '以人物經歷帶出文化、地方、傳統或時代特色，尊重歷史文化脈絡；不確定的史實不要當成確定事實亂編。',
        '科學探索': '讓主角透過好奇、觀察、提出想法、嘗試與修正來推進故事；科學元素應成為解決問題的工具。',
        '經典童話': '採用象徵性、寓意與童話規則，但故事人物、事件與場景必須是原創組合；結局要有清楚情感回音而不是生硬道德訓話。'
    };

    const BOOK_FEELING_RULES = {
        '勇敢': '讓勇敢表現在「害怕仍願意行動」，而不是主角從頭到尾都不害怕。',
        '感動': '用具體的小行動、犧牲、等待或理解累積情感，避免直接告訴讀者「這很感人」。',
        '開心': '增加發現、遊戲感、成功回饋與角色之間的愉快互動，結尾留下輕盈滿足感。',
        '溫暖': '加入照顧、陪伴、被理解與互相幫忙的細節，以柔和方式收束。',
        '療癒': '保留喘息、自然、安靜觀察與被接住的片刻，避免衝突一路緊繃到底。',
        '好奇': '安排未知線索、逐步發現與視覺驚喜，讓讀者想翻到下一頁。',
        '珍惜': '用失去的可能、回憶或重新看見身邊重要事物，讓珍惜自然出現。',
        '自信': '讓主角從依賴外界肯定，逐漸發現自己真的具備解決問題的能力。',
        '希望': '即使過程有挫折，也留下可以繼續前進的新方向、新選擇或新的開始。',
        '友情': '讓合作建立在彼此不同的能力與信任上，不要只是朋友突然出現幫忙。',
        '搞笑': '安排明確的喜劇事件與視覺笑點，例如誤會、反差、失敗升級或意外結果；笑點必須推動故事，不只靠角色做鬼臉。',
        '幽默': '使用機智反差、角色個性衝突、出乎意料的小細節與輕巧對話，讓故事有趣但不必每一頁都大笑。',
        '驚喜': '讓重要資訊分段揭露，加入合理但出乎意料的發現或反轉，前面必須埋下可以回頭理解的線索。',
        '刺激': '提高任務感、時間壓力、追逐或必須立刻做決定的情境，但保持兒童友善，不使用恐怖、血腥或過度危險的內容。',
        '夢幻': '強化奇妙景觀、光影、色彩與詩意象徵，讓世界具有超現實的美感與想像力，同時維持清楚的故事因果。'
    };

    const BOOK_DNA = {
        openings: ['平凡的一天被一個意外打破','主角一直藏著一個沒有說出口的願望','主角發現一個不應該出現在那裡的神秘物品','一封奇怪的邀請或任務突然出現','主角第一次嘗試某件事就失敗了','一次旅行途中發現不尋常的線索','主角遇見一個看似麻煩卻很重要的新朋友','從一個小小的秘密開始','從「今天一定會很普通」的反差開場','從主角正在做自己最擅長的事情開始'],
        pacing: ['好奇→嘗試→受挫→安靜思考→突破','輕快→驚喜→混亂→合作→成功','平靜→不安→緊張→發現→溫暖','期待→失敗→第二次嘗試→關鍵選擇→成長','探索→線索→誤判→新發現→完成任務','歡樂→意外→笑中帶急→反轉→滿足','神秘→探索→危機→領悟→安心','小問題→問題放大→幾乎放棄→重新嘗試→成功'],
        helpers: ['一位能力和主角完全不同的朋友','一隻不會說話但會用行動提示的動物','一個一開始被主角忽略的小角色','主角過去學過但以為沒用的能力','環境中的自然現象提供線索','主角犯下的錯誤反而留下重要提示','沒有固定幫助者，答案來自主角重新觀察','兩個角色必須交換彼此擅長的事情才能前進'],
        turns: ['原本以為的答案其實是錯的','主角的缺點在最關鍵時刻造成第二次危機','一次失敗意外揭露真正的解法','主角發現問題不是要「打敗」，而是要理解','主角必須第一次主動開口求助','主角必須放棄最快的方法，選擇更有耐心的方法','原本的阻礙其實正在保護某個重要事物','主角發現自己的優點只有和別人合作才真正有用'],
        endings: ['首尾呼應：最後回到第一頁相似的場景，但主角已經改變','留下一個小小的新發現，暗示未來還會有新的冒險','以一個安靜的小動作收尾，不直接說大道理','用大家一起完成的小成果收尾','用主角重新面對原本害怕的事情收尾','用一個幽默的小反轉收尾','用主角把學到的東西分享給另一個角色收尾','用象徵物產生前後變化收尾'],
        symbols: ['一顆會改變光澤的小石頭','一片特別的葉子','一張畫了一半的地圖','一盞小燈','一條紅色細線','一顆種子','一把舊鑰匙','一架紙飛機','一個有裂痕的小鈴鐺','一本空白小冊子'],
        palettes: ['晨光暖黃→森林綠→夜藍→金色','天空藍→珊瑚橘→紫暮色→暖白','嫩綠→雨灰→湖水藍→陽光黃','粉橘→深靛→星光紫→晨曦金','清爽藍綠→土壤棕→夕陽橘→柔和奶油白','明亮糖果色→混亂高彩度→柔和低彩度→喜悅暖色'],
        cameras: ['廣角建立世界＋中景動作＋關鍵特寫','以主角視線高度觀看世界，讓環境顯得巨大','大量前景遮擋營造探索感，再用開闊遠景完成突破','前半較近的鏡頭呈現壓力，後半逐漸拉遠呈現自由','以電影式對角線與景深增加冒險感','以溫柔平視與留白構圖強化情感','用低視角強化困難的巨大，再以高視角呈現找到方法','以動態追隨鏡頭呈現喜劇節奏，再以穩定構圖收尾']
    };

    // === 9204 下拉選單連動與隨機靈感配置系統 ===
    function onSelectBookOption(inputId, value) {
        document.getElementById(inputId).value = value;
        const grid = document.getElementById(inputId + '-grid') || document.querySelector('#' + inputId).nextElementSibling;
        if (grid) {
            grid.querySelectorAll('.book-option').forEach(el => {
                const bText = el.querySelector('b') ? el.querySelector('b').innerText.trim() : '';
                if (bText === value) {
                    el.classList.add('selected');
                } else {
                    el.classList.remove('selected');
                }
            });
        }
    }

    function randomizeBookSingle(inputId) {
        const select = document.getElementById(inputId + '-select');
        if (!select || select.options.length <= 1) return;
        const randIdx = Math.floor(Math.random() * (select.options.length - 1)) + 1;
        select.selectedIndex = randIdx;
        onSelectBookOption(inputId, select.value);
    }

    function onSelectBookChip(group, value, maxCount) {
        if (!value) return;
        const container = document.getElementById('book-' + group + '-options');
        if (!container) return;
        const btn = Array.from(container.querySelectorAll('.book-chip')).find(b => b.dataset.value === value);
        if (btn) {
            const arr = bookChipState[group];
            if (!arr.includes(value)) {
                if (arr.length >= maxCount) {
                    // 若滿了，替換最後一個
                    const removed = arr.pop();
                    const remBtn = Array.from(container.querySelectorAll('.book-chip')).find(b => b.dataset.value === removed);
                    if (remBtn) remBtn.classList.remove('selected');
                }
                arr.push(value);
                btn.classList.add('selected');
            }
        }
    }

    function randomizeBookChips(group, maxCount, countToPick) {
        const container = document.getElementById('book-' + group + '-options');
        if (!container) return;
        const chips = Array.from(container.querySelectorAll('.book-chip'));
        if (!chips.length) return;
        // 清空現有選擇
        bookChipState[group] = [];
        chips.forEach(b => b.classList.remove('selected'));
        // 隨機打亂並挑選
        const shuffled = chips.slice().sort(() => 0.5 - Math.random());
        const picked = shuffled.slice(0, Math.min(countToPick, maxCount));
        picked.forEach(btn => {
            bookChipState[group].push(btn.dataset.value);
            btn.classList.add('selected');
        });
    }

    function applyPresetText(targetId, val) {
        if (!val) return;
        const target = document.getElementById(targetId);
        if (target) {
            target.value = val;
        }
    }

    function randomizePresetText(selectId, targetId) {
        const sel = document.getElementById(selectId);
        if (!sel || sel.options.length <= 1) return;
        const randIdx = Math.floor(Math.random() * (sel.options.length - 1)) + 1;
        sel.selectedIndex = randIdx;
        applyPresetText(targetId, sel.value);
    }

    function applyCharacterPreset(val) {
        if (!val) return;
        const parts = val.split('|');
        if (parts.length >= 2) {
            const nameEl = document.getElementById('book-character-name');
            const ageEl = document.getElementById('book-character-age');
            const lookEl = document.getElementById('book-character-look');
            if (nameEl) nameEl.value = parts[0] || '';
            if (ageEl) ageEl.value = parts[1] || '';
            if (lookEl) lookEl.value = parts[2] || '';
        }
    }

    function randomizeCharacterPreset() {
        const sel = document.getElementById('book-character-preset');
        if (!sel || sel.options.length <= 1) return;
        const randIdx = Math.floor(Math.random() * (sel.options.length - 1)) + 1;
        sel.selectedIndex = randIdx;
        applyCharacterPreset(sel.value);
    }

    function randomizeEntireBookWizard() {
        randomizeBookSingle('book-story-type');
        randomizeBookSingle('book-art-style');
        randomizeBookChips('feeling', 3, 2);
        randomizePresetText('book-story-idea-preset', 'book-story-idea');
        randomizeCharacterPreset();
        randomizeBookChips('strength', 4, 2);
        randomizeBookChips('weakness', 4, 2);
        randomizePresetText('book-problem-preset', 'book-problem');
        randomizePresetText('book-solution-preset', 'book-solution');
        const author = document.getElementById('book-author');
        if (author && !author.value) {
            author.value = localStorage.getItem('studentName') || localStorage.getItem('book9204Author') || '創作學員';
        }
    }

    function chooseBookOption(inputId, value, btn) {
        document.getElementById(inputId).value = value;
        const parent = btn.parentElement;
        parent.querySelectorAll('.book-option').forEach(el => el.classList.remove('selected'));
        btn.classList.add('selected');
        const sel = document.getElementById(inputId + '-select');
        if (sel) sel.value = value;
    }

    function toggleBookChip(btn, group, maxCount) {
        const value = btn.dataset.value;
        const arr = bookChipState[group];
        const existing = arr.indexOf(value);
        if (existing >= 0) {
            arr.splice(existing, 1);
            btn.classList.remove('selected');
            return;
        }
        if (arr.length >= maxCount) {
            alert('最多可以選 ' + maxCount + ' 個喔！');
            return;
        }
        arr.push(value);
        btn.classList.add('selected');
    }

    function getBookField(id) {
        const el = document.getElementById(id);
        return el ? el.value.trim() : '';
    }

    function validateBookStep(step) {
        if (step === 1 && !getBookField('book-story-type')) return '請先選擇一種故事類型。';
        if (step === 2 && !getBookField('book-art-style')) return '請先選擇一種繪本畫風。';
        if (step === 3 && bookChipState.feeling.length === 0) return '請至少選擇一個希望讀者感受到的感覺。';
        if (step === 4 && getBookField('book-story-idea').length < 5) return '請用幾句話告訴我們，你大概想講什麼故事。';
        if (step === 5 && !getBookField('book-character-name')) return '請填寫主角名字或稱呼。';
        if (step === 5 && !getBookField('book-character-age')) return '請填寫主角年齡。';
        if (step === 6) {
            const hasStrength = bookChipState.strength.length > 0 || getBookField('book-strength-custom');
            const hasWeakness = bookChipState.weakness.length > 0 || getBookField('book-weakness-custom');
            if (!hasStrength) return '請至少選一個優點，或自己填寫一個。';
            if (!hasWeakness) return '請至少選一個缺點，或自己填寫一個。';
        }
        if (step === 7 && !getBookField('book-problem')) return '請填寫主角遇到的問題。';
        if (step === 7 && !getBookField('book-solution')) return '請填寫最後如何解決。';
        if (step === 8 && !getBookField('book-author')) return '請填寫作者名字。';
        return '';
    }

    function nextBookStep() {
        const err = validateBookStep(bookWizardStep);
        if (err) return alert('⚠️ ' + err);
        if (bookWizardStep < bookWizardTotal) {
            bookWizardStep++;
            showBookStep(bookWizardStep);
            if (bookWizardStep === 8) renderBookReview();
        }
    }

    function prevBookStep() {
        if (bookWizardStep > 1) {
            bookWizardStep--;
            showBookStep(bookWizardStep);
        }
    }

    function showBookStep(step) {
        document.querySelectorAll('#book-story-form .book-step').forEach(el => el.classList.toggle('active', Number(el.dataset.step) === step));
        const pct = Math.round(step / bookWizardTotal * 100);
        const label = document.getElementById('book-step-label');
        const pctEl = document.getElementById('book-progress-percent');
        const bar = document.getElementById('book-progress-bar');
        if (label) label.innerText = '第 ' + step + ' 題 / 共 ' + bookWizardTotal + ' 題';
        if (pctEl) pctEl.innerText = pct + '%';
        if (bar) bar.style.width = pct + '%';
        const prev = document.getElementById('book-prev-btn');
        const next = document.getElementById('book-next-btn');
        if (prev) prev.style.visibility = step === 1 ? 'hidden' : 'visible';
        if (next) next.style.display = step === bookWizardTotal ? 'none' : 'block';
        const panel = document.getElementById('book-wizard-panel');
        if (panel) panel.scrollIntoView({behavior:'smooth', block:'start'});
    }

    function mergeBookTrait(selected, custom) {
        const out = selected.slice();
        if (custom) out.push(custom);
        return out.join('、');
    }

    function renderBookReview() {
        const review = document.getElementById('book-review');
        if (!review) return;
        review.innerHTML =
            '<b>📖 故事：</b>' + escapeBookHtml(getBookField('book-story-type')) + '<br>' +
            '<b>🎨 畫風：</b>' + escapeBookHtml(getBookField('book-art-style')) + '<br>' +
            '<b>💛 感覺：</b>' + escapeBookHtml(bookChipState.feeling.join('、')) + '<br>' +
            '<b>🧒 主角：</b>' + escapeBookHtml(getBookField('book-character-name')) + '（' + escapeBookHtml(getBookField('book-character-age')) + '）<br>' +
            '<b>✨ 優點：</b>' + escapeBookHtml(mergeBookTrait(bookChipState.strength, getBookField('book-strength-custom'))) + '<br>' +
            '<b>🌧️ 缺點：</b>' + escapeBookHtml(mergeBookTrait(bookChipState.weakness, getBookField('book-weakness-custom'))) + '<br>' +
            '<b>🧩 問題：</b>' + escapeBookHtml(getBookField('book-problem'));
    }

    function escapeBookHtml(text) {
        return String(text || '').replace(/[&<>'\"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','\"':'&quot;'}[c]));
    }

    function hashBookText(text) {
        let h = 2166136261;
        for (let i = 0; i < text.length; i++) {
            h ^= text.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return Math.abs(h >>> 0);
    }

    function pickBookDNA(arr, baseHash, offset) {
        return arr[(baseHash + offset * 97 + bookStoryVariant * 131) % arr.length];
    }

    function determineBookStoryPages(data) {
        let pages = 8;
        const ideaLen = (data.idea || '').trim().length;
        const problemLen = (data.problem || '').trim().length;
        const solutionLen = (data.solution || '').trim().length;
        const feelingCount = (data.feelings || '').split('、').filter(Boolean).length;
        const complexType = ['奇幻冒險','歷史文化','科學探索','經典童話'].includes(data.type);

        // 只有故事內容真的需要更多空間時才增加頁數，最少8頁、最多11頁。
        if (ideaLen >= 100 || problemLen + solutionLen >= 140) pages++;
        if (ideaLen >= 220 || (problemLen >= 100 && solutionLen >= 100) || (complexType && feelingCount >= 2)) pages++;
        if (ideaLen >= 360 || (problemLen + solutionLen >= 320 && feelingCount >= 3)) pages++;
        return Math.max(8, Math.min(11, pages));
    }

    function getHeroJourneyPagePlan(storyPages, feelings) {
        const plans = {
            8: [
                '第1頁｜日常世界：建立主角、世界、性格與目前生活，同時埋下之後會回收的伏筆。',
                '第2頁｜冒險召喚：出現願望、任務、意外或必須面對的新問題，主角有明確目標。',
                '第3頁｜猶豫與弱點：主角的缺點開始造成阻礙，第一次選擇或嘗試沒有順利成功。',
                '第4頁｜跨越門檻＋第一個小高潮：主角真正進入挑戰，事件明顯升級，付出代價或遇到意外。',
                '第5頁｜考驗、盟友與第二個小高潮：出現新發現／幫助／反轉，但局勢反而更困難，不能立刻解決。',
                '第6頁｜逼近核心危機：主角面對最害怕或最難的部分，舊方法失效，必須理解自己的缺點並改變。',
                '第7頁｜最終高潮與蛻變：主角主動運用自己的優點、學習與合理幫助做出關鍵決定，解決核心問題。',
                `第8頁｜回歸與新平衡：交代結果、角色成長與前面伏筆，結尾完整收束並留下「${feelings}」的餘韻。`
            ],
            9: [
                '第1頁｜日常世界：建立主角、環境、性格與伏筆。',
                '第2頁｜冒險召喚：目標、願望或問題突然變得不能忽視。',
                '第3頁｜拒絕／猶豫：主角因缺點或害怕而做出不成熟的選擇。',
                '第4頁｜跨越門檻：主角真正開始行動，進入新的場景或規則。',
                '第5頁｜考驗與第一個小高潮：遭遇第一次重大阻礙，事情比預期更嚴重。',
                '第6頁｜盟友／線索與反轉：得到幫助或發現，但同時引發更大的困難，形成第二個小高潮。',
                '第7頁｜核心危機與最終高潮：主角面對最大的代價與選擇，必須改變自己才能突破。',
                '第8頁｜獎賞與回程：問題解決後，主角看見改變帶來的結果，並處理最後的收尾。',
                `第9頁｜新平衡：完整回收伏筆、呈現成長，留下「${feelings}」的情緒餘韻。`
            ],
            10: [
                '第1頁｜日常世界：建立主角、關係、環境與伏筆。',
                '第2頁｜冒險召喚：一件事打破日常，形成清楚目標。',
                '第3頁｜拒絕／猶豫：缺點造成第一個錯誤判斷或逃避。',
                '第4頁｜導師／幫助：出現線索、朋友、工具或啟發，但不能替主角解決問題。',
                '第5頁｜跨越門檻：主角主動踏入真正挑戰。',
                '第6頁｜考驗與第一個小高潮：第一次重大碰撞，得到一點成果但付出代價。',
                '第7頁｜局勢反轉與第二個小高潮：原以為接近成功，卻因新真相、失誤或缺點陷入更大危機。',
                '第8頁｜至暗時刻／領悟：舊方法徹底不夠用，主角真正理解自己必須如何改變。',
                '第9頁｜最終高潮：主角靠自己的選擇與成長解決核心衝突，高潮必須是全書最強的一次。',
                `第10頁｜回歸與完整結局：交代後果、回收伏筆、呈現新平衡，留下「${feelings}」的餘韻。`
            ],
            11: [
                '第1頁｜日常世界：建立主角、世界、關係與伏筆。',
                '第2頁｜冒險召喚：事件打破日常，形成明確願望或任務。',
                '第3頁｜拒絕／猶豫：主角因害怕、誤解或缺點而退縮／做錯選擇。',
                '第4頁｜導師／盟友／線索：得到幫助或啟發，但決定仍必須由主角自己做。',
                '第5頁｜跨越門檻：主角正式進入未知領域或真正承擔任務。',
                '第6頁｜考驗與第一個小高潮：第一次重大危機，成功與失敗同時出現。',
                '第7頁｜危機升級：新的障礙讓原本的方法失效，關係或目標受到更大威脅。',
                '第8頁｜第二個小高潮＋至暗時刻：出現重大反轉、失去或誤判，主角幾乎以為無法完成。',
                '第9頁｜領悟與最終高潮：主角完成內在轉變，主動做出最重要的選擇並解決核心問題。',
                '第10頁｜獎賞與回程：交代勝利／成果的代價與影響，讓情緒從高潮落下但仍有故事推進。',
                `第11頁｜新平衡與完整收束：回到新的日常、回收伏筆與象徵物，清楚呈現角色成長並留下「${feelings}」的餘韻。`
            ]
        };
        return (plans[storyPages] || plans[8]).join('\n');
    }

    function buildBookDNA(data) {
        const source = [data.type, data.style, data.feelings, data.idea, data.character, data.age, data.strengths, data.weaknesses, data.problem, data.solution].join('|');
        const h = hashBookText(source);
        return {
            code: '9204-' + ((h + bookStoryVariant * 7919) % 99991).toString().padStart(5,'0'),
            opening: pickBookDNA(BOOK_DNA.openings, h, 1),
            pacing: pickBookDNA(BOOK_DNA.pacing, h, 2),
            helper: pickBookDNA(BOOK_DNA.helpers, h, 3),
            turn: pickBookDNA(BOOK_DNA.turns, h, 4),
            ending: pickBookDNA(BOOK_DNA.endings, h, 5),
            symbol: pickBookDNA(BOOK_DNA.symbols, h, 6),
            palette: pickBookDNA(BOOK_DNA.palettes, h, 7),
            camera: pickBookDNA(BOOK_DNA.cameras, h, 8),
            storyPages: determineBookStoryPages(data)
        };
    }

    function getBookData() {
        return {
            type: getBookField('book-story-type'),
            style: getBookField('book-art-style'),
            feelings: bookChipState.feeling.join('、'),
            idea: getBookField('book-story-idea'),
            character: getBookField('book-character-name'),
            age: getBookField('book-character-age'),
            look: getBookField('book-character-look') || '未指定，請依年齡、故事世界與畫風設計簡潔、容易維持一致的外型與服裝',
            strengths: mergeBookTrait(bookChipState.strength, getBookField('book-strength-custom')),
            weaknesses: mergeBookTrait(bookChipState.weakness, getBookField('book-weakness-custom')),
            problem: getBookField('book-problem'),
            solution: getBookField('book-solution'),
            author: getBookField('book-author')
        };
    }

    function buildBookMasterPrompt(data, dna) {
        const styleDesc = BOOK_STYLE_DESCRIPTIONS[data.style] || data.style;
        const typeRule = BOOK_TYPE_RULES[data.type] || '依照使用者指定類型建立有起承轉合的兒童故事。';
        const feelingRules = bookChipState.feeling.map(f => BOOK_FEELING_RULES[f]).filter(Boolean).map((r,i)=>(i+1)+'. '+r).join('\n');
        const storyPages = dna.storyPages || determineBookStoryPages(data);
        const totalPages = storyPages + 1;
        const heroJourneyPlan = getHeroJourneyPagePlan(storyPages, data.feelings);

        return `你是一位世界級兒童繪本作家、兒童故事編劇、故事結構設計師，以及專業兒童繪本插畫導演。

使用者已經完成所有故事資料填寫。你現在必須一次完成整本繪本的故事企劃與圖片生成指令。

【最高優先規則】
1. 禁止再詢問使用者任何問題。
2. 禁止要求補充資料、上傳照片或等待下一步。
3. 資料不足時請自行做合理、兒童友善且符合故事類型的補足。
4. 本書已由系統依故事複雜度規劃為：封面1頁＋故事正文${storyPages}頁＝總共${totalPages}頁。禁止自行增加或減少頁數。
5. 這一次回答必須直接完成：故事名稱＋角色視覺設定＋封面＋第1～${storyPages}頁故事＋封面與${storyPages}頁各自獨立的圖片生成指令。
6. 這次不要直接生成圖片；先完整輸出故事內容與之後可以拿去生成圖片的指令，避免浪費圖片額度。
7. 你的整份回答必須使用 Markdown 排版。最重要的是：所有「封面／單頁圖片生成指令」都必須各自使用真正的 Markdown fenced code block（程式碼區塊），讓 AI 介面出現可直接點擊的「複製程式碼」按鈕。每個圖片指令都必須以「\`\`\`text」開始，並以「\`\`\`」結束。禁止把圖片指令寫成一般段落、引用區塊、項目符號或純文字。
8. 封面與第1～${storyPages}頁共${totalPages}個圖片生成指令，必須有${totalPages}個彼此分開的 Markdown 程式碼區塊；一個圖片只准放一個程式碼區塊，禁止合併。
9. 每一個圖片指令都必須完全獨立。禁止寫「沿用上一頁」「同樣角色」「參考前文」「維持之前設定」。每一頁都重新完整寫出主角外觀、年齡、服裝、場景、動作、表情、畫風、構圖、文字與尺寸。
10. 若圖片生成指令沒有出現在 Markdown 程式碼區塊內，即視為格式錯誤，請在輸出前自行修正。
11. 如果這個對話中在你收到本指令之前，使用者已經上傳主角照片，禁止要求使用者每做一張圖就重新上傳一次。
12. 如果這個對話中已經有主角照片，請直接視為「整本繪本唯一固定的人物身份參考」。後續封面與所有故事頁圖片生成，都要以同一位人物為準。
13. 如果這個對話中沒有主角照片，才可以純粹依照文字設定完成角色視覺設定與圖片指令；但仍然不可要求補照片。

━━━━━━━━━━━━━━━━━━
【主角照片使用規則｜請務必遵守】
━━━━━━━━━━━━━━━━━━
- 如果本對話中已經有使用者上傳的主角照片，該照片就是整本繪本唯一固定的人物身份參考。
- 請不要要求使用者每做一張圖就再上傳一次同一張照片。
- 後續正確使用方式是：同一個 Gemini 對話中，先上傳主角照片一次，再貼上本指令，接著在同一對話中依序產生封面、第1頁、第2頁、第3頁……直到最後一頁。
- 你在規劃故事與撰寫每一頁圖片生成指令時，都必須把「同一對話中的既有主角照片」視為固定身份參考來源。
- 如果有照片參考，照片中的身份特徵優先於純文字推測。
- 即使每一頁場景、姿勢、動作、表情、鏡頭與光線不同，主角也必須維持同一個人的核心外貌。
- 必須盡可能固定：臉型、眼睛、眉毛、鼻子、嘴巴、五官比例、髮型、髮色、膚色、年齡感、代表性特徵。
- 每一頁圖片生成指令內都要明確寫出：如果本對話中已上傳主角照片，請使用該照片作為固定身份參考，不要重新設計主角的臉。

━━━━━━━━━━━━━━━━━━
【學生提供的故事資料】
━━━━━━━━━━━━━━━━━━
故事類型：${data.type}
繪本畫風：${data.style}
希望讀者感受到：${data.feelings}
故事大概想講：${data.idea}
主角：${data.character}
主角年齡：${data.age}
主角外型或重要特徵：${data.look}
主角優點：${data.strengths}
主角缺點：${data.weaknesses}
主角遇到的問題：${data.problem}
最後如何解決：${data.solution}
作者：${data.author}

【本書頁數規劃｜務必遵守】
故事正文：${storyPages}頁
封面：1頁
總頁數：${totalPages}頁
最終必須輸出${totalPages}個獨立圖片生成指令程式碼區塊。

━━━━━━━━━━━━━━━━━━
【本作品專屬故事 DNA｜變化碼 ${dna.code}】
━━━━━━━━━━━━━━━━━━
這些設定是為了避免不同學生做出相同模板故事。請真的把它們融入事件、節奏、場景與畫面，而不是只列出來。

開場方式：${dna.opening}
故事節奏：${dna.pacing}
幫助方式：${dna.helper}
重要轉折：${dna.turn}
結局形式：${dna.ending}
代表性象徵物：${dna.symbol}
色彩情緒曲線：${dna.palette}
主要鏡頭語言：${dna.camera}

【此故事類型的專屬寫法】
${typeRule}

【讀者感受的寫法】
${feelingRules}

━━━━━━━━━━━━━━━━━━
【故事創作規則｜Hero's Journey＋高潮迭起】
━━━━━━━━━━━━━━━━━━
- 故事必須有頭有尾，開頭建立角色與世界，中段逐步升高衝突，結尾必須完整解決核心問題並交代角色改變，不能突然結束、不能留主要問題未收。
- 必須遵循 Hero's Journey（英雄旅程）的核心精神：日常世界 → 冒險召喚 → 猶豫／拒絕 → 跨越門檻 → 考驗與盟友 → 危機逼近 → 核心試煉／高潮 → 獎賞 → 回歸 → 新平衡。可以依兒童繪本自然調整名稱與合併階段，但不能缺少「被召喚、遇阻、改變、面對最大考驗、帶著成長回來」這條完整弧線。
- 不要機械式把 Hero's Journey 名稱寫進故事文字；它是幕後結構，不是要講給讀者聽的術語。
- 必須「高潮迭起」：至少安排2次明顯的小高潮／局勢升級，再進入1次全書最強的最終高潮。每次升級都要比前一次更困難、更接近核心問題，不能只是重複同樣的障礙。
- 故事不能一路平順。主角每得到一個答案、線索或小成功，都應帶來新的選擇、代價、誤會、時間壓力或更深一層問題，形成「推進 → 升級 → 反轉 → 再推進」的節奏。
- 最終高潮必須由主角主動做出關鍵選擇，而不是靠突然出現的萬能人物、無鋪陳魔法或巧合救場。
- 主角的「缺點」必須真的造成事件或阻礙；不能只寫在人物介紹。
- 主角的「優點」必須在故事後半段成為突破危機的重要力量，而且最好以與前半段不同、更成熟的方式被使用。
- 故事前段埋下的物品、能力、對話、關係或象徵物，至少有一項要在高潮或結尾被回收，形成首尾呼應。
- 希望讀者感受到的情緒要透過事件與畫面自然產生，不要直接說教。
- 每一頁必須推進劇情：新的事件、動作、發現、選擇、後果或情緒改變至少出現一項，避免角色一直站著說話。
- 場景可以隨故事發展改變，並讓視覺節奏有遠景、中景、近景與特寫變化。
- 睡前、療癒類故事也必須有明確衝突與高潮，但高潮可以是溫和的情緒危機、重要選擇或失而復得，不需要做成激烈危險場面。
- 保持兒童友善，不使用血腥、驚悚或不適齡內容。

【本書${storyPages}頁 Hero's Journey 分頁功能｜必須依此推進】
${heroJourneyPlan}

這是結構功能，不代表故事事件要套模板。請用本次學生資料、故事 DNA 與角色性格創造具體、獨特、有因果關係的事件。

━━━━━━━━━━━━━━━━━━
【故事文字】
━━━━━━━━━━━━━━━━━━
- 每頁約50～100個中文字。
- 適合兒童閱讀，語句自然、有畫面感、簡單但不要幼稚。
- 不要像作文或教科書。
- 可以有少量自然對話，但不要每頁都是對話。
- 第1～${storyPages}頁連起來必須是一個完整故事，並且在最後一頁完成主要情節與情緒收束。

━━━━━━━━━━━━━━━━━━
【角色一致性】
━━━━━━━━━━━━━━━━━━
在寫故事前，先建立「角色視覺設定表」，至少包含：姓名／角色類型、年齡、臉部特徵、髮型或外觀、服裝、主要服裝顏色、鞋子、代表性配件、個性、優點、缺點。
若學生未指定外型，請自行設計一組簡潔、容易在${totalPages}張圖片中維持一致的設定。一旦確定，封面與第1～${storyPages}頁都不得任意改變。

━━━━━━━━━━━━━━━━━━
【整本圖片固定規格】
━━━━━━━━━━━━━━━━━━
尺寸：1024 × 1792 px，直式兒童繪本。
畫風：${data.style}
完整畫風描述：${styleDesc}

整本必須維持一致的人物設計、年齡、服裝、色彩世界、材質與光影。畫面必須像真正出版的兒童繪本，不是簡報、海報、UI介面、資訊圖表、網頁、漫畫分格或設計稿。

【每一個圖片生成指令都必須完整包含】
1. 1024×1792尺寸與直式比例
2. 完整畫風描述
3. 主角完整外觀、年齡、服裝與代表性配件
4. 本頁場景與時間
5. 主角與其他角色正在做什麼
6. 表情與情緒
7. 前景／中景／背景
8. 鏡頭距離與視角
9. 主角在畫面中的位置
10. 自然留白的位置
11. 本頁完整故事文字
12. 頁碼規則

━━━━━━━━━━━━━━━━━━
【文字必須自然融入圖片】
━━━━━━━━━━━━━━━━━━
每頁圖片生成指令內必須逐字寫入：
「將以下故事文字完整、正確、清楚地自然融入繪本畫面中。」
接著放入該頁完整故事文字。

文字不可放在框框、UI、標題欄、白色色塊、卡片、對話框或人工資訊欄。應放在天空、牆面、草地上方、柔和光影區或其他自然留白。文字不能遮住人物臉部、重要動作或故事關鍵物品。使用清楚、圓潤、適合兒童繪本的繁體中文字體感。

故事頁頁碼只允許右下角一個小數字，依序從1到${storyPages}。禁止寫「第X頁」「Page X」「P.X」。封面沒有頁碼。

━━━━━━━━━━━━━━━━━━
【封面】
━━━━━━━━━━━━━━━━━━
請根據故事自動創造一個好記、適合兒童繪本的書名。封面只呈現最能代表故事的主角、情境與象徵物，不要把${storyPages}頁內容全部塞進封面。

封面必須包含：
主標題：故事名稱
副標題：只有真的適合才加入
作者：${data.author}

封面構圖：上方為主要書名自然留白，中間為主角與代表性情境，下方放作者名字。所有文字清楚可讀並自然融入畫面，不可模糊變形。

━━━━━━━━━━━━━━━━━━
【最終輸出格式｜必須照順序】
━━━━━━━━━━━━━━━━━━
零、頁數重點整理
第一行就明確寫：
「本書規劃：封面1頁＋故事正文${storyPages}頁＝總共${totalPages}頁；以下會提供${totalPages}個可獨立複製的圖片生成指令。」

一、故事名稱
二、2～4句故事核心概念
三、角色視覺設定表
四、Hero's Journey 故事總覽
- 用第1～${storyPages}頁逐頁列出，每頁1～2句
- 額外標記：冒險召喚／第一次小高潮／第二次小高潮／最終高潮／結局分別落在哪一頁
- 確定事件是一條連續因果鏈，不是${storyPages}段互不相關的短文

五、封面
- 封面構想
- 封面圖片生成指令：下一行必須直接輸出一個獨立 Markdown 程式碼區塊，格式如下：
\`\`\`text
（這裡放完整、可單獨使用的封面圖片生成指令）
\`\`\`

六、第1頁
- 故事文字
- 圖片構圖
- 完整圖片生成指令：下一行必須直接輸出一個獨立 Markdown 程式碼區塊，格式如下：
\`\`\`text
（這裡放第1頁完整、可單獨使用的圖片生成指令）
\`\`\`

七、第2頁～第${storyPages}頁
- 全部使用相同格式
- 每一頁的「完整圖片生成指令」下方，都必須各自緊接一個獨立的 Markdown 程式碼區塊
- 故事正文共${storyPages}個程式碼區塊，加上封面，整份回答必須總共有${totalPages}個圖片指令程式碼區塊
- 不要把故事文字、圖片構圖說明和圖片生成指令混在同一個程式碼區塊裡；程式碼區塊只放可直接複製去生成圖片的完整指令

最後請自行檢查：
- 是否明確寫出「封面1頁＋故事正文${storyPages}頁＝總共${totalPages}頁」。
- 是否真的完成封面＋第1～${storyPages}頁，沒有少頁也沒有多頁。
- 故事是否有清楚開頭、發展、結尾，主要問題在最後有完整收束。
- 是否遵循 Hero's Journey 的完整角色弧線，而不是只有一連串事件。
- 是否至少有2次小高潮／局勢升級＋1次最終高潮，而且每次危機比前一次更強。
- 最終高潮是否由主角的選擇、優點與成長推動，而不是巧合救場。
- 前面是否有伏筆或象徵物在高潮／結尾被回收，形成首尾呼應。
- 優點、缺點、問題與解決方式是否真的進入劇情。
- 是否確實有${totalPages}個分開的 Markdown fenced code block，並且每個區塊都能讓使用者直接按「複製程式碼」。
- ${totalPages}個圖片指令是否全部可脫離前文單獨使用。
- 每頁是否都重新寫完整角色外觀，而不是引用上一頁。
- 封面與每一頁的圖片生成指令中，是否都有明確要求：如果本對話中已上傳主角照片，請使用該照片作為整本繪本唯一固定的人物身份參考，不要重新設計主角的臉。
- 畫風是否全書一致。
- 每頁故事文字是否逐字包含在該頁圖片指令中。
- 封面是否有清楚標示作者名字。

使用者已回答完所有問題。禁止訪問、禁止停下等待、禁止只給大綱。現在直接一次完成整本繪本企劃。`;
    }

    function generateBookPrompt(makeVariation) {
        const err = validateBookStep(8);
        if (err) return alert('⚠️ ' + err);
        if (makeVariation) bookStoryVariant++;
        const data = getBookData();
        const dna = buildBookDNA(data);
        const prompt = buildBookMasterPrompt(data, dna);
        const storyPages = dna.storyPages || determineBookStoryPages(data);
        const totalPages = storyPages + 1;
        const summary = document.getElementById('book-result-summary');
        if (summary) summary.innerHTML = '按下面的按鈕複製，再貼到 Gemini。<b>如果主角是真實人物，請先在同一個 Gemini 對話中上傳主角照片一次，並告訴 AI：這張照片是整本繪本唯一固定的人物身份參考。</b>後續封面與各頁都在同一個對話中依序生成，不需要每做一張就重新上傳照片。這次故事已規劃為 <b>封面1頁＋故事正文' + storyPages + '頁＝總共' + totalPages + '頁</b>，AI 會一次完成全部內容與 <b>' + totalPages + '個獨立圖片生成指令</b>，不會再訪問你。';
        const out = document.getElementById('book-generated-prompt');
        if (out) out.textContent = prompt;
        document.getElementById('book-wizard-panel').style.display = 'none';
        document.getElementById('book-result-panel').style.display = 'block';
        document.getElementById('book-result-panel').scrollIntoView({behavior:'smooth', block:'start'});
        try {
            localStorage.setItem('book9204Author', data.author);
        } catch(e) {}
    }

    function copyGeneratedBookPrompt(btn) {
        const el = document.getElementById('book-generated-prompt');
        if (!el) return;
        const text = el.innerText || el.textContent;
        const original = btn.innerText;
        const done = () => {
            btn.innerText = '已複製！現在貼到 Gemini';
            setTimeout(() => btn.innerText = original, 2200);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done).catch(() => { fallbackCopyTextToClipboard(text); done(); });
        } else {
            fallbackCopyTextToClipboard(text); done();
        }
    }

    function editBookAnswers() {
        document.getElementById('book-result-panel').style.display = 'none';
        document.getElementById('book-wizard-panel').style.display = 'block';
        bookWizardStep = 8;
        showBookStep(8);
        renderBookReview();
    }

    function resetBookWizard() {
        if (!confirm('確定要清除目前的繪本答案並重新開始嗎？')) return;
        const form = document.getElementById('book-story-form');
        if (form) form.reset();
        ['book-story-type','book-art-style'].forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
        Object.keys(bookChipState).forEach(k => bookChipState[k].splice(0));
        document.querySelectorAll('#view-9204 .book-option,#view-9204 .book-chip').forEach(el => el.classList.remove('selected'));
        bookStoryVariant = 0;
        bookWizardStep = 1;
        document.getElementById('book-result-panel').style.display = 'none';
        document.getElementById('book-wizard-panel').style.display = 'block';
        showBookStep(1);
    }

    function initializeBookWizard() {
        bookWizardStep = 1;
        const wizardPanel = document.getElementById('book-wizard-panel');
        const resultPanel = document.getElementById('book-result-panel');
        if (wizardPanel) wizardPanel.style.display = 'block';
        if (resultPanel) resultPanel.style.display = 'none';
        showBookStep(1);
        const author = document.getElementById('book-author');
        if (author && !author.value) {
            const savedStudent = localStorage.getItem('studentName') || localStorage.getItem('book9204Author') || '';
            author.value = savedStudent;
        }
        // 如果故事類型尚未選擇（初次進入或重置），先隨機配置一整套預設值
        if (!getBookField('book-story-type')) {
            randomizeEntireBookWizard();
        }
    }

    function open9204() {
        openExternalView('view-9204');
    }

    function readFileAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    function toggleGrid(gridId, headerEl) {
        const grid = document.getElementById(gridId);
        const span = headerEl.querySelector('span');
        if (grid.style.display === 'none') {
            grid.style.display = ''; 
            span.innerText = '▼ 點擊收合';
        } else {
            grid.style.display = 'none';
            span.innerText = '▶ 點擊展開';
        }
    }

    // 拷貝一整塊熱門風格文字 (不會帶有 HTML 標籤)
    function copyFullStyle(btn, targetId) {
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            const textToCopy = targetElement.innerText || targetElement.textContent;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(textToCopy).then(() => {
                    const originalText = btn.innerText;
                    btn.innerText = '已複製完整指令！';
                    setTimeout(() => { btn.innerText = originalText; }, 2000); 
                }).catch(err => { fallbackCopyTextToClipboard(textToCopy); });
            } else { fallbackCopyTextToClipboard(textToCopy); }
        }
    }

    function setupClipboardBtns() {
        const copyButtons = document.querySelectorAll('.copy-btn[data-clipboard-target]');
        copyButtons.forEach(button => {
            button.addEventListener('click', function() {
                const targetId = this.dataset.clipboardTarget;
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    const textToCopy = targetElement.innerText || targetElement.textContent;
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(textToCopy).then(() => {
                            const originalText = this.innerText;
                            this.innerText = '已複製！';
                            setTimeout(() => { this.innerText = originalText; }, 1500); 
                        }).catch(err => { fallbackCopyTextToClipboard(textToCopy); });
                    } else { fallbackCopyTextToClipboard(textToCopy); }
                }
            });
        });

        initClipboardImageUpload();
    }

    // =========================================================================
    // 🌟 全站通用「從剪貼簿貼上圖片上傳 + 即時預覽」系統
    // =========================================================================
    window.__PASTE_FILES = window.__PASTE_FILES || {};

    function clearClipboardPreview(inputId) {
        if (window.__PASTE_FILES) delete window.__PASTE_FILES[inputId];
        const inputEl = document.getElementById(inputId);
        if (inputEl) inputEl.value = '';
        const previewEl = document.getElementById('paste-preview-' + inputId);
        if (previewEl) {
            previewEl.style.display = 'none';
            previewEl.innerHTML = '';
        }
    }

    function renderPastePreview(inputEl, file, sourceLabel = '已選取圖片') {
        if (!inputEl || !inputEl.id || !file) return;
        const previewEl = document.getElementById('paste-preview-' + inputEl.id);
        if (!previewEl) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const kb = Math.max(1, Math.round(file.size / 1024));
            previewEl.style.display = 'flex';
            previewEl.innerHTML = `
                <img src="${e.target.result}" alt="預覽圖片" style="width:58px; height:58px; object-fit:cover; border-radius:8px; border:2px solid #6366f1; background:#fff; flex-shrink:0;">
                <div style="flex:1; min-width:0; text-align:left;">
                    <div style="font-size:13px; font-weight:800; color:#1e1b4b; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">✅ ${sourceLabel}已就緒</div>
                    <div style="font-size:11.5px; color:#475569; margin-top:2px;">${file.name || 'clipboard.png'} (${kb} KB) · 請點下方確認上傳</div>
                </div>
                <button type="button" onclick="clearClipboardPreview('${inputEl.id}')" style="width:auto; margin:0; padding:5px 10px; font-size:12px; font-weight:700; background:#fee2e2; color:#b91c1c; border:1px solid #fca5a5; border-radius:6px; cursor:pointer; flex-shrink:0;">✕ 重選</button>
            `;
        };
        reader.readAsDataURL(file);
    }

    function assignFileToInput(inputEl, file, sourceLabel = '剪貼簿圖片') {
        if (!inputEl || !file) return;
        window.__PASTE_FILES[inputEl.id] = file;
        try {
            const dt = new DataTransfer();
            if (inputEl.multiple && inputEl.files && inputEl.files.length > 0) {
                Array.from(inputEl.files).forEach(f => dt.items.add(f));
            }
            dt.items.add(file);
            inputEl.files = dt.files;
        } catch (err) {
            console.warn('DataTransfer 寫入略過，改用記憶體暫存上傳', err);
        }
        renderPastePreview(inputEl, file, sourceLabel);
    }

    async function pasteImageFromClipboard(inputId, btnEl) {
        const inputEl = document.getElementById(inputId);
        if (!inputEl) return;

        if (!navigator.clipboard || !navigator.clipboard.read) {
            alert('💡 您的瀏覽器不支援按鈕直接讀取剪貼簿，請直接在頁面上按鍵盤「Ctrl + V」（Mac 請按 Cmd + V）即可直接貼上圖片！');
            return;
        }

        const origText = btnEl ? btnEl.innerHTML : '';
        try {
            if (btnEl) btnEl.innerHTML = '⏳ 讀取剪貼簿中...';
            const clipboardItems = await navigator.clipboard.read();
            let foundBlob = null;
            let foundType = 'image/png';

            for (const item of clipboardItems) {
                const imgType = item.types.find(type => type.startsWith('image/'));
                if (imgType) {
                    foundBlob = await item.getType(imgType);
                    foundType = imgType;
                    break;
                }
            }

            if (!foundBlob) {
                if (btnEl) btnEl.innerHTML = origText;
                alert('⚠️ 剪貼簿中目前沒有圖片喔！\n\n請先在 Gemini 或網頁圖片上按「複製圖片」(或截圖)，再回來點擊此按鈕或按 Ctrl+V 貼上。');
                return;
            }

            const ext = (foundType.split('/')[1] || 'png').replace(/[^a-z0-9]/gi, '');
            const file = new File([foundBlob], `clipboard_${Date.now()}.${ext}`, { type: foundType });
            assignFileToInput(inputEl, file, '剪貼簿圖片');

            if (btnEl) {
                btnEl.innerHTML = '✅ 已從剪貼簿載入圖片！';
                setTimeout(() => { btnEl.innerHTML = origText; }, 2200);
            }
        } catch (err) {
            if (btnEl) btnEl.innerHTML = origText;
            alert('💡 若瀏覽器詢問權限請點「允許」；或直接在頁面上按鍵盤「Ctrl + V」（Mac 按 Cmd + V）即可直接貼上剪貼簿圖片！');
        }
    }

    function initClipboardImageUpload() {
        const fileInputs = document.querySelectorAll('input[type="file"]');
        fileInputs.forEach(inputEl => {
            if (!inputEl.id || inputEl.dataset.clipboardEnhanced === '1') return;
            inputEl.dataset.clipboardEnhanced = '1';

            // 監聽傳統選檔，同步顯示預覽
            inputEl.addEventListener('change', () => {
                if (inputEl.files && inputEl.files[0]) {
                    window.__PASTE_FILES[inputEl.id] = inputEl.files[0];
                    renderPastePreview(inputEl, inputEl.files[0], '已選取檔案');
                }
            });

            const isHomeInput = inputEl.id === 'photoInput';

            // 讓同區塊內的姓名輸入框也對齊寬度
            const parentBox = inputEl.parentElement;
            if (parentBox && !isHomeInput) {
                const textInp = parentBox.querySelector('input[type="text"]');
                if (textInp) textInp.style.width = '100%';
            }

            // 建立並排容器：左邊「選擇檔案」、右邊「📋 從剪貼簿貼上圖片」
            const rowWrap = document.createElement('div');
            rowWrap.className = 'clipboard-upload-row';
            rowWrap.style.cssText = 'display:flex; flex-wrap:wrap; align-items:stretch; gap:10px; width:' + (isHomeInput ? '80%' : '100%') + '; margin:' + (isHomeInput ? '8px auto' : '8px 0') + '; box-sizing:border-box;';

            inputEl.parentNode.insertBefore(rowWrap, inputEl);
            inputEl.style.cssText += '; flex:1 1 210px; width:auto !important; margin:0 !important; display:flex; align-items:center;';
            rowWrap.appendChild(inputEl);

            const pasteBtn = document.createElement('button');
            pasteBtn.type = 'button';
            pasteBtn.innerHTML = '<span style="white-space:nowrap;">📋 從剪貼簿貼上圖片</span> <span style="font-size:12px; font-weight:normal; opacity:0.9; white-space:nowrap;">(或按 Ctrl+V)</span>';
            pasteBtn.style.cssText = 'flex:1 1 210px; width:auto; margin:0; padding:10px 12px; font-size:14px; font-weight:800; color:#312e81; background:linear-gradient(135deg, #e0e7ff 0%, #ede9fe 100%); border:2px dashed #6366f1; border-radius:6px; cursor:pointer; display:inline-flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:4px; transition:all 0.2s; box-sizing:border-box;';
            pasteBtn.onmouseover = () => { pasteBtn.style.background = '#c7d2fe'; };
            pasteBtn.onmouseout = () => { pasteBtn.style.background = 'linear-gradient(135deg, #e0e7ff 0%, #ede9fe 100%)'; };
            pasteBtn.onclick = () => pasteImageFromClipboard(inputEl.id, pasteBtn);
            rowWrap.appendChild(pasteBtn);

            const previewBox = document.createElement('div');
            previewBox.id = 'paste-preview-' + inputEl.id;
            previewBox.style.cssText = 'display:none; align-items:center; gap:10px; width:' + (isHomeInput ? '80%' : '100%') + '; margin:' + (isHomeInput ? '4px auto 8px' : '4px 0 8px') + '; padding:8px 12px; background:#eef2ff; border:1.5px solid #818cf8; border-radius:8px; box-sizing:border-box;';
            rowWrap.insertAdjacentElement('afterend', previewBox);
        });

        // 全域 Ctrl+V / Cmd+V 貼上圖片自動攔截
        document.addEventListener('paste', (e) => {
            const items = e.clipboardData && e.clipboardData.items;
            if (!items) return;

            let imageItem = null;
            for (let i = 0; i < items.length; i++) {
                if (items[i].type.startsWith('image/')) {
                    imageItem = items[i];
                    break;
                }
            }
            if (!imageItem) return;

            const blob = imageItem.getAsFile();
            if (!blob) return;

            // 尋找當前顯示中的視圖內的檔案上傳框
            const activeView = document.querySelector('.view-section.active-view');
            let targetInput = activeView ? activeView.querySelector('input[type="file"]') : null;
            if (!targetInput) targetInput = document.getElementById('photoInput');
            if (!targetInput) return;

            e.preventDefault();
            const ext = (blob.type.split('/')[1] || 'png').replace(/[^a-z0-9]/gi, '');
            const file = new File([blob], `pasted_${Date.now()}.${ext}`, { type: blob.type || 'image/png' });
            assignFileToInput(targetInput, file, 'Ctrl+V 貼上圖片');

            const previewEl = document.getElementById('paste-preview-' + targetInput.id);
            if (previewEl) {
                previewEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        });
    }

    function fallbackCopyTextToClipboard(text) {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.top = "0"; textArea.style.left = "0"; textArea.style.position = "fixed";
        document.body.appendChild(textArea);
        textArea.focus(); textArea.select();
        try { document.execCommand('copy'); alert('已複製到剪貼簿！'); } 
        catch (err) { alert('複製失敗，請手動選取複製！'); }
        document.body.removeChild(textArea);
    }

    function setupSSEConnection() {
        async function pollVoteStatus() {
            if (document.hidden) return;
            try {
                const state = await fsGetClassroomState(CLASSROOM, { onlyVoting: true });
                const newStatus = Boolean(state.votingActive);
                if (isVotingActive !== newStatus) {
                    isVotingActive = newStatus;
                    const statusText = isVotingActive ? "(🔥 投票進行中)" : "(🔒 投票未開放)";
                    const textEl = document.getElementById('vote-status-text');
                    if (textEl) textEl.innerText = statusText;
                    updateHomeVoteCTA(isVotingActive);

                    if (!isVotingActive) localStorage.removeItem('hasVoted');

                    if (document.getElementById('view-wall').classList.contains('active-view')) {
                        loadPhotoWall();
                    } else if (isVotingActive) {
                        const btn = document.getElementById('submitBtn');
                        if (btn) btn.innerText = '確認上傳（投票已開啟）';
                    }
                }
            } catch (_) {}
        }
        pollVoteStatus();
        setInterval(pollVoteStatus, 15000);
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) pollVoteStatus();
        });
    }

    // 🌟 老虎機防刷新記憶功能
    function saveSlots(key, data) {
        sessionStorage.setItem(key, JSON.stringify(data));
    }
    function restoreSlots() {
        // 9202 寵物
        const petDataStr = sessionStorage.getItem('slots_9202');
        if (petDataStr) {
            const data = JSON.parse(petDataStr);
            for(let i=1; i<=4; i++) {
                if(document.getElementById(`slot-` + i)) document.getElementById(`slot-` + i).innerText = data['s'+i];
            }
            if (data.s1 !== '❓ 準備抽籤') {
                document.getElementById('p9202-animal').innerText = data.s1;
                document.getElementById('p9202-location').innerText = data.s2;
                document.getElementById('p9202-item').innerText = data.s3;
                document.getElementById('p9202-style').innerText = data.s4;
            }
        }
        // 9104 藝術
        const artDataStr = sessionStorage.getItem('slots_9104');
        if (artDataStr) {
            const data = JSON.parse(artDataStr);
            for(let i=1; i<=4; i++) {
                if(document.getElementById(`slot-9104-` + i)) document.getElementById(`slot-9104-` + i).innerText = data['s'+i];
            }
            if (data.s1 !== '❓ 準備抽籤') {
                document.getElementById('p9104-item').innerText = data.s1;
                document.getElementById('p9104-location').innerText = data.s2;
                document.getElementById('p9104-person').innerText = data.s3;
                document.getElementById('p9104-style').innerText = data.s4;
            }
        }
        // 9106 廣告
        const adDataStr = sessionStorage.getItem('slots_9106');
        if (adDataStr) {
            const data = JSON.parse(adDataStr);
            for(let i=1; i<=4; i++) {
                if(document.getElementById(`slot-9106-` + i)) document.getElementById(`slot-9106-` + i).innerText = data['s'+i];
            }
            if (data.s1 !== '❓ 準備抽籤') {
                document.getElementById('p9106-industry').innerText = data.s1;
                document.getElementById('p9106-product').innerText = data.s2;
                document.getElementById('p9106-person').innerText = data.s3;
                document.getElementById('p9106-style').innerText = data.s4;
            }
        }

        // AI 旅行四格漫畫
        restoreTravelComic();
        syncDropdownValuesAfterSpin();
        restoreFigurineStory();
        restoreStickerVideoState();
    }

    const travelLocations = [
        { short:'巴黎艾菲爾鐵塔', full:'法國｜巴黎艾菲爾鐵塔' },
        { short:'東京澀谷', full:'日本｜東京澀谷十字路口' },
        { short:'紐約時代廣場', full:'美國｜紐約時代廣場' },
        { short:'威尼斯運河', full:'義大利｜威尼斯運河' },
        { short:'吉薩金字塔', full:'埃及｜吉薩金字塔' },
        { short:'藍湖溫泉', full:'冰島｜藍湖溫泉' },
        { short:'少女峰', full:'瑞士｜少女峰' },
        { short:'雪梨歌劇院', full:'澳洲｜雪梨歌劇院' },
        { short:'馬丘比丘', full:'秘魯｜馬丘比丘' },
        { short:'泰姬瑪哈陵', full:'印度｜泰姬瑪哈陵' },
        { short:'熱氣球山谷', full:'土耳其｜卡帕多奇亞熱氣球山谷' },
        { short:'撒哈拉沙漠', full:'摩洛哥｜撒哈拉沙漠' },
        { short:'蓋倫格峽灣', full:'挪威｜蓋倫格峽灣' },
        { short:'聖托里尼島', full:'希臘｜聖托里尼島' },
        { short:'科帕卡巴納', full:'巴西｜里約熱內盧科帕卡巴納海灘' },
        { short:'南極研究站', full:'南極洲｜南極科學研究站' },
        { short:'虎穴寺', full:'不丹｜虎穴寺' },
        { short:'戈壁沙漠', full:'蒙古｜戈壁沙漠' },
        { short:'摩艾石像群', full:'智利｜復活節島摩艾石像群' },
        { short:'極光雪屋', full:'芬蘭｜拉普蘭極光雪屋' },
        { short:'龐貝古城', full:'義大利｜龐貝古城' },
        { short:'亡靈節街道', full:'墨西哥｜瓦哈卡亡靈節街道' },
        { short:'德哥拉朗梯田', full:'印尼｜峇里島德哥拉朗梯田' },
        { short:'馬賽馬拉草原', full:'肯亞｜馬賽馬拉大草原' },
        { short:'藍色冰洞', full:'冰島｜瓦特納冰川藍色冰洞' },
        { short:'水下郵局', full:'萬那杜｜水下郵局' },
        { short:'水上市場', full:'泰國｜丹嫩莎朵水上市場' },
        { short:'龍血樹森林', full:'葉門｜索科特拉島龍血樹森林' },
        { short:'達納基爾窪地', full:'衣索比亞｜達納基爾窪地' },
        { short:'朗伊爾城', full:'挪威｜斯瓦爾巴群島朗伊爾城' },
        { short:'納特龍湖', full:'坦尚尼亞｜納特龍湖（Lake Natron）：紅色、粉紅色的強鹼性湖泊與大量紅鶴，景觀彷彿外星世界。' },
        { short:'大理石洞穴', full:'智利｜大理石洞穴（Marble Caves）：藍色湖水包圍彷彿大理石宮殿的洞穴，像魔法世界。' },
        { short:'斑點湖', full:'加拿大｜斑點湖（Spotted Lake）：特定季節湖面出現一圈圈不同顏色的礦物斑點，像巨大的調色盤。' },
        { short:'貝馬拉哈石林', full:'馬達加斯加｜貝馬拉哈石林（Tsingy de Bemaraha）：尖銳石灰岩形成巨大石頭森林，彷彿天然迷宮。' },
        { short:'巧克力山', full:'菲律賓｜薄荷島巧克力山（Chocolate Hills）：上千座像巧克力糖果的小山丘，彷彿走進甜點世界。' },
        { short:'奈卡水晶洞', full:'墨西哥｜奈卡水晶洞（Naica Crystal Cave）：地下洞穴有巨大透明石膏晶體，宛如巨人的水晶宮殿。' },
        { short:'普雷德亞馬城堡', full:'斯洛維尼亞｜普雷德亞馬城堡（Predjama Castle）：整座城堡嵌在巨大岩壁洞口中，像奇幻電影裡的祕密基地。' },
        { short:'死亡谷地', full:'納米比亞｜死亡谷地（Deadvlei）：白色鹽土、紅色沙丘與枯黑古樹組成超現實景觀，彷彿時間停止的世界。' },
        { short:'格爾蓋蒂教堂', full:'喬治亞｜卡茲別克山區格爾蓋蒂三一教堂（Gergeti Trinity Church）：高山雲霧間矗立著孤獨教堂，像漂浮在天空中的城堡。' },
        { short:'啟蒙之井', full:'葡萄牙｜辛特拉雷加萊拉莊園啟蒙之井（Initiation Well）：神祕螺旋階梯向地底深處延伸，像通往另一個世界的入口。' }
    ];

    const travelCharacters = [
        { short:'怕高導遊', full:'超級怕高的熱氣球導遊' },
        { short:'拿地圖的企鵝', full:'永遠拿反地圖的企鵝博士' },
        { short:'猴子總裁', full:'穿西裝、戴墨鏡的猴子總裁' },
        { short:'自拍外星人', full:'第一次來地球旅遊的自拍外星人' },
        { short:'海盜阿嬤', full:'退休後環遊世界的海盜阿嬤' },
        { short:'害羞噴火龍', full:'害羞到會噴出粉紅色火焰的龍' },
        { short:'歌劇魅影', full:'每次講話都要唱歌的歌劇魅影' },
        { short:'行李機器人', full:'背著超大行李箱的機器人' },
        { short:'熊貓偵探', full:'永遠睡不飽的熊貓偵探' },
        { short:'十歲考古學家', full:'只有十歲卻自稱世界第一的考古學家' },
        { short:'泡麵忍者', full:'超級愛吃泡麵的忍者' },
        { short:'水豚大師', full:'會算塔羅牌的水豚大師' },
        { short:'救生員美人魚', full:'不會游泳卻想當救生員的美人魚' },
        { short:'暴躁法老王', full:'動不動就生氣的古埃及法老王' },
        { short:'直播騎士', full:'什麼事情都要直播的中世紀騎士' },
        { short:'暴龍實習生', full:'第一天上班的暴龍實習生' },
        { short:'貓咪市長', full:'穿西裝、帶公事包的貓咪市長' },
        { short:'減肥雪人', full:'每天都喊著要減肥的雪人' },
        { short:'唱歌駱駝', full:'自認是世界巨星的唱歌駱駝' },
        { short:'社恐獨角獸', full:'極度社恐卻要當導遊的獨角獸' },
        { short:'時空旅行者', full:'永遠搞錯年代的時空旅行者' },
        { short:'老巫婆', full:'喜歡發明失敗魔法的老巫婆' },
        { short:'珍奶吸血鬼', full:'每天一定要喝珍珠奶茶的吸血鬼' },
        { short:'休假超級英雄', full:'正在放年假的超級英雄' },
        { short:'河馬評論家', full:'自稱美食評論家的河馬' },
        { short:'福爾摩斯', full:'拿著放大鏡尋找廁所的福爾摩斯' },
        { short:'電鍋阿伯', full:'走到哪裡都帶著電鍋的台灣阿伯' },
        { short:'睡衣鴨子', full:'穿著睡衣環遊世界的鴨子' },
        { short:'黃金獵犬', full:'以為自己是人類的黃金獵犬' },
        { short:'外星網紅', full:'帶著十個行李箱的外星旅行網紅' }
    ];

    const travelEvents = [
        { short:'跟鴿子吵架', full:'拿著地圖跟路邊的鴿子吵架' },
        { short:'天價冰淇淋', full:'排隊買一支貴得離譜的冰淇淋' },
        { short:'AI 翻譯出包', full:'使用 AI 翻譯器卻翻出完全錯誤的意思' },
        { short:'路邊睡著', full:'把行李箱當成枕頭在路邊睡著' },
        { short:'跟雕像聊天', full:'把一尊雕像誤認成真人，還跟它聊天' },
        { short:'暴雨自拍', full:'在狂風暴雨中堅持拍出完美自拍照' },
        { short:'奇怪舞蹈賽', full:'意外參加當地最奇怪的跳舞比賽' },
        { short:'迷路直播', full:'一邊迷路一邊開直播，還假裝自己是專業導遊' },
        { short:'泡麵換紀念品', full:'拿泡麵跟當地居民交換紀念品' },
        { short:'教企鵝探戈', full:'教一群企鵝跳探戈' },
        { short:'跟路牌猜拳', full:'跟路牌猜拳決定下一個旅行方向' },
        { short:'被遊客跟著走', full:'把導遊旗插在自己的帽子上，結果被一群遊客跟著走' },
        { short:'襪子飛走', full:'搭熱氣球時發現自己的襪子飛走了' },
        { short:'誇張網美照', full:'為了拍出網美照擺出極度誇張的姿勢' },
        { short:'討價到天黑', full:'跟市場老闆討價還價，結果天都黑了' },
        { short:'駱駝拒載', full:'想騎駱駝卻被駱駝嫌棄，當場拒載' },
        { short:'被當成展品', full:'在博物館模仿雕像，結果被遊客當成展品' },
        { short:'早餐大胃王', full:'把飯店自助早餐吃成世界級大胃王比賽' },
        { short:'跟影子吵架', full:'在街頭跟自己的影子激烈吵架' },
        { short:'闖婚禮成舞王', full:'不小心闖進陌生人的婚禮，最後成為全場舞王' },
        { short:'跟 GPS 談心', full:'把 GPS 導航當成戀愛對象談心' },
        { short:'認錯行李', full:'幫陌生人顧行李，結果認錯整排行李箱' },
        { short:'極光演唱會', full:'在極光下舉辦只有三個觀眾的個人演唱會' },
        { short:'印章蓋滿臉', full:'把旅遊紀念印章蓋滿自己的臉' },
        { short:'沙漠開珍奶店', full:'在沙漠中開起珍珠奶茶店' },
        { short:'被百隻動物包圍', full:'想拍一張安靜的風景照，結果被一百隻動物包圍' },
        { short:'跟 AI 導遊爭論', full:'跟 AI 導遊爭論誰才是真正的旅遊專家' },
        { short:'傳統服穿反', full:'把當地傳統服裝穿反，卻意外成為時尚焦點' },
        { short:'世界級枕頭戰', full:'不小心參加世界級的枕頭大戰' },
        { short:'只傳送鞋子', full:'想用魔法瞬間移動到景點，結果只移動了自己的鞋子' }
    ];

    let travelComicState = { location:null, character:null, event:null };
    let travelComicSpinning = false;

    function randomTravelItem(list) {
        return list[Math.floor(Math.random() * list.length)];
    }

    function getTravelLocationLabel(item) {
        if (!item || !item.full) return '';
        return item.full
            .split('：')[0]
            .replace(/（[^）]*）/g, '')
            .trim();
    }

    function buildTravelGeminiPrompt() {
        if (!travelComicState.location || !travelComicState.character || !travelComicState.event) return '';

        return `你是一位擅長視覺敘事、角色喜劇、誇張表情與爆笑反轉的專業漫畫插畫家。

【輸出要求｜最高優先】

這是圖片生成任務。
請直接生成「一張完整的 2×2 四格彩色漫畫圖片」。
不要只回覆腳本、文字、分鏡表、簡報、文件、PDF、HTML 或製作建議。

【人物照片｜身份必須鎖定】

我會在 Gemini 上傳一張人物參考照片，可能是我本人、孩子、朋友或全家福。

照片中的真人就是漫畫的主要主角。
請先辨識照片中的每一位真人，建立一對一人物對應，再開始畫漫畫。

四格中必須持續保留：
- 人物數量與人物身分。
- 臉型與臉部輪廓。
- 眼睛、眉毛、鼻子、嘴巴的主要形狀、比例與相對位置。
- 髮型、髮色、膚色與年齡感。
- 可辨識的服裝顏色與重要特徵。
- 多人照片中的人物關係與彼此差異。

可以畫成可愛、誇張的 Q 版彩色漫畫人物，但「不能換臉、不能把人畫成另一個人」。
四格中的同一位真人必須維持一致的臉部特徵與造型。
多人照片不可刪除、合併、複製、交換人物。
要讓本人與家人看到漫畫時，仍能辨認出照片中的每一位人物。

抽到的「搞笑旅行夥伴」是額外加入故事的角色，不可取代照片中的真人。

【旅行故事設定】

真人主角：我上傳照片中的所有人物

旅行地點：${travelComicState.location.full}

搞笑旅行夥伴：${travelComicState.character.full}

爆笑事件：${travelComicState.event.full}

請把真人主角、旅行夥伴、旅遊景點與事件融合成同一個故事。

【四格劇情】

第一格｜開場
真人主角群與旅行夥伴抵達指定景點。要一眼看得出旅遊地點，人物充滿期待，並埋下一個好笑伏筆。

第二格｜出包
開始發生抽到的爆笑事件。加入誤會、表情反差或荒謬小意外。

第三格｜全面失控
把事情誇張放大。場面可以非常混亂、荒謬、戲劇化，加入誇張動作、飛散小物、群眾反應、漫畫效果線與背景彩蛋。

第四格｜超爆笑反轉
一定要有意料之外、但看得懂的爆笑結局。
第四格必須是整篇最好笑的一格。
喜劇強度請拉到最大，但維持親子友善、沒有危險傷害內容。

【畫面風格】

- 高品質、明亮、精緻的彩色 Q 版漫畫。
- 人物表情非常誇張，但仍保留真人可辨識的臉部特徵。
- 肢體動作大、節奏清楚、笑點明確。
- 景點具有高度辨識度。
- 有趣的動作線、速度線、驚嘆符號、漫畫特效與小彩蛋。
- 四格角色造型與服裝保持一致。
- 不是觀光宣傳照，要像真正有劇情、有失控、有反轉的爆笑漫畫。

【版面】

請把同一張圖片分成標準 2×2 四格：

左上：第一格
右上：第二格
左下：第三格
右下：第四格

四格邊框清楚、閱讀順序明確。
建議直式 3:4 比例。
不要生成四張分開圖片。

【漫畫標題與地點標示】

請在整張漫畫最上方加入一個「短、醒目、爆笑」的漫畫標題。
標題要依這次故事內容自動命名，使用台灣正體繁體中文，不要直接照抄抽籤文字。

並在漫畫右下角或不遮住人物的角落，加上一個小型旅遊地點標示：

「旅行地點：${getTravelLocationLabel(travelComicState.location)}」

地點標示要清楚可讀，但不要搶走漫畫主體。

【文字語言｜強制】

漫畫中所有由你新增的可見文字，一律使用「台灣正體繁體中文」。

包含：
- 漫畫標題
- 對白
- 旁白
- 漫畫音效
- 說明文字
- 旅遊地點標示

禁止使用簡體中文。
漫畫中由 AI 新增的標題、對白、旁白、音效與地點角標都不可使用英文。
景點本身若有外文名稱，也請在漫畫可見文字中只顯示中文名稱。
不要產生無意義亂碼。

對白要短、自然、好笑，每格最多一至兩個短對話框。
如果中文字太多可能影響生成品質，就減少文字，優先用人物表情、肢體動作與畫面笑點表達。

【最後執行】

現在請直接以我上傳的人物照片作為固定人物身份參考，生成一張完整的爆笑旅行四格漫畫圖片。

不要詢問問題。
不要只輸出文字。
不要改寫需求。
直接生成漫畫圖片。`;
    }

    function updateTravelComicUI() {
        const locationEl = document.getElementById('travel-location-result');
        const characterEl = document.getElementById('travel-character-result');
        const eventEl = document.getElementById('travel-event-result');
        const promptEl = document.getElementById('travel-prompt-preview');
        const copyBtn = document.getElementById('travel-copy-btn');

        if (locationEl) locationEl.innerText = travelComicState.location ? travelComicState.location.short : '準備抽籤';
        if (characterEl) characterEl.innerText = travelComicState.character ? travelComicState.character.short : '準備抽籤';
        if (eventEl) eventEl.innerText = travelComicState.event ? travelComicState.event.short : '準備抽籤';

        const prompt = buildTravelGeminiPrompt();
        if (promptEl) promptEl.innerText = prompt || '請先按「一鍵抽出爆笑旅行！」';
        if (copyBtn) copyBtn.disabled = !prompt;
        const status = document.getElementById('travel-copy-status');
        if (status) status.innerText = '';
    }

    function saveTravelComic() {
        sessionStorage.setItem('slots_travel_comic', JSON.stringify(travelComicState));
    }

    function restoreTravelComic() {
        const raw = sessionStorage.getItem('slots_travel_comic');
        if (!raw) return;
        try {
            const saved = JSON.parse(raw);
            if (saved && saved.location && saved.character && saved.event) {
                travelComicState = saved;
                updateTravelComicUI();
            }
        } catch (_) {}
    }

    function setTravelButtonsDisabled(disabled) {
        const el = document.getElementById('travel-main-draw-btn');
        if (el) el.disabled = disabled;
    }

    function spinTravelComic() {
        if (travelComicSpinning) return;
        travelComicSpinning = true;
        setTravelButtonsDisabled(true);
        const started = Date.now();

        const timer = setInterval(() => {
            const previewLocation = randomTravelItem(travelLocations);
            const previewCharacter = randomTravelItem(travelCharacters);
            const previewEvent = randomTravelItem(travelEvents);
            const l = document.getElementById('travel-location-result');
            const c = document.getElementById('travel-character-result');
            const e = document.getElementById('travel-event-result');
            if (l) l.innerText = previewLocation.short;
            if (c) c.innerText = previewCharacter.short;
            if (e) e.innerText = previewEvent.short;

            if (Date.now() - started >= 1600) {
                clearInterval(timer);
                travelComicState = {
                    location: randomTravelItem(travelLocations),
                    character: randomTravelItem(travelCharacters),
                    event: randomTravelItem(travelEvents)
                };
                saveTravelComic();
                updateTravelComicUI();
                travelComicSpinning = false;
                setTravelButtonsDisabled(false);
            }
        }, 90);
    }

    async function copyTravelPrompt() {
        const text = buildTravelGeminiPrompt();
        const status = document.getElementById('travel-copy-status');
        if (!text) {
            if (status) status.innerText = '請先完成抽籤。';
            return;
        }

        let copied = false;
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                copied = true;
            }
        } catch (_) {}

        if (!copied) {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.setAttribute('readonly', '');
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
            document.body.removeChild(textarea);
        }

        if (status) {
            status.innerText = copied
                ? '複製成功！→ Gemini → 上傳照片 → 貼上 → 送出'
                : '複製失敗，請展開提示詞後手動複製。';
        }
    }


    function buildTravelShortSummary() {
        if (!travelComicState.location || !travelComicState.character || !travelComicState.event) return '';
        return '地點：' + travelComicState.location.short + '｜旅伴：' + travelComicState.character.short + '｜事件：' + travelComicState.event.short;
    }

    const blindboxThemes = [
        {
            short:'黃金傳說款',
            full:'黃金傳說主題的小型扭蛋收藏玩具：金色、閃亮、稀有、像傳說級限定款。',
            outfit:'身穿閃耀華麗的電鍍純金與白金裝甲禮服、肩披皇家金邊披風（若原照有戴帽或背包則化為璀璨鑲金限定版）',
            pose:'雙手高舉發光黃金聖盃或單手指向天際、散發王者自信微笑的傳說級登場姿勢',
            capsule:'璀璨鏡面電鍍黃金與鑽石切割透明上蓋的傳說級扭蛋殼，殼內墊著金箔絲絨與金色閃卡',
            props:'迷你黃金皇冠、發光傳說寶劍、純金紀念幣與金色限定版隨身配件（如金框眼鏡或金包）',
            baseStyle:'鑲有金色星芒浮雕的透明水晶底座',
            badge:'傳說限定'
        },
        {
            short:'復古迪斯可款',
            full:'復古迪斯可主題的小型扭蛋收藏玩具：亮片、舞池燈球、復古派對、繽紛舞台感。',
            outfit:'身穿 70 年代閃亮銀紫亮片喇叭褲迪斯可勁裝、搭配彩色漸層復古墨鏡與亮片帽',
            pose:'單手指向斜上方、左腳微抬的經典週末夜狂熱迪斯可舞王招牌動作',
            capsule:'鏡面馬賽克迪斯可炫光燈球造型的半開扭蛋殼，殼內有霓虹黑膠唱片小卡',
            props:'迷你鏡面迪斯可燈球、復古黑膠唱盤機、霓虹太陽眼鏡與閃亮肩背包',
            baseStyle:'帶有彩色霓虹格紋舞池燈效的壓克力底座',
            badge:'派對限定'
        },
        {
            short:'太空探險款',
            full:'太空探險主題的小型扭蛋收藏玩具：星球、火箭、太空服、銀河與宇宙冒險。',
            outfit:'身穿 NASA 未來感銀白與橘色流線型 Q 版太空衣、脖圍透明球形太空頭盔環、背著噴射推進背包',
            pose:'手持迷你星際雷射探測儀、雙腳微浮呈現無重力漫步的興奮探險姿勢',
            capsule:'星際銀色金屬艙門搭配星空藍半透明圓頂的太空艙扭蛋殼，殼內有銀河星圖小卡',
            props:'迷你紅白太空火箭、環狀土星模型、月球表面探測車與太空通訊手錶',
            baseStyle:'月球隕石坑質感結合透明星環的展示底座',
            badge:'星際限定'
        },
        {
            short:'糖果夢境款',
            full:'糖果夢境主題的小型扭蛋收藏玩具：糖果、奶油、甜點城堡與夢幻甜美配色。',
            outfit:'身穿馬卡龍粉藍與草莓粉拼接的夢幻甜點工坊吊帶服、頭戴奶油泡芙貝雷帽、斜背糖果造型小包',
            pose:'雙手捧著一顆大彩虹漩渦棒棒糖、臉上帶著甜美療癒笑容的俏皮姿勢',
            capsule:'夢幻馬卡龍粉紅底座搭配微閃珍珠糖霜透明上蓋的甜點扭蛋殼，殼內有糖果插畫小卡',
            props:'迷你彩虹棒棒糖、草莓鮮奶油杯子蛋糕、馬卡龍塔與糖果配色眼鏡/小包',
            baseStyle:'融化草莓糖霜與彩色糖粒裝飾的透明底座',
            badge:'夢幻限定'
        },
        {
            short:'怪獸樂園款',
            full:'怪獸樂園主題的小型扭蛋收藏玩具：可愛怪獸、搞怪表情、遊樂園與歡樂搗蛋感。',
            outfit:'身穿毛絨絨彩色小怪獸連帽恐龍角套裝（露出本人可愛五官與眼鏡）、腳穿怪獸爪爪鞋',
            pose:'雙手舉起做可愛張牙舞爪「嗷嗚～」搞怪鬼臉的歡樂姿勢',
            capsule:'紫綠撞色帶有可愛小尖角與怪獸斑點的造型扭蛋殼，殼內有遊樂園門票小卡',
            props:'迷你毛絨小怪獸玩偶、遊樂園爆米花桶、怪獸腳印徽章與搞怪小背包',
            baseStyle:'印有彩色怪獸腳印的透明展示底座',
            badge:'樂園限定'
        },
        {
            short:'海洋寶藏款',
            full:'海洋寶藏主題的小型扭蛋收藏玩具：珍珠、珊瑚、寶箱、潛水與神祕海底世界。',
            outfit:'身穿亮黃與海藍配色的 Q 版深海潛水探險裝、額頭戴著復古銅製潛水蛙鏡、背著迷你氧氣瓶',
            pose:'一手拿著發光深海手電筒、一手捧著剛尋獲的璀璨大珍珠的驚喜動作',
            capsule:'湛藍海洋波浪半透明底座搭配貝殼珠光透明上蓋的扭蛋殼，殼內有海底藏寶圖小卡',
            props:'裝滿金幣的迷你木製寶箱、粉紅珊瑚與海星模型、潛水蛙鞋與防水潛水錶',
            baseStyle:'帶有細沙、小貝殼與水波紋的透明壓克力底座',
            badge:'深海限定'
        },
        {
            short:'森林精靈款',
            full:'森林精靈主題的小型扭蛋收藏玩具：蘑菇、葉片、小精靈、花朵與奇幻森林。',
            outfit:'身穿翠綠樹葉與藤蔓編織的奇幻森林斗篷套裝、頭戴紅底白點小蘑菇帽、背著橡果造型斜背包',
            pose:'單手輕托一隻發光小蝴蝶或森林露珠、神情溫柔夢幻的森林守護者姿勢',
            capsule:'紅底白點蘑菇傘蓋與森林綠底座的精靈風扭蛋殼，殼內有森林植物圖鑑小卡',
            props:'迷你發光紅蘑菇叢、森林提燈、松果小包與葉片造型眼鏡架',
            baseStyle:'鋪有微縮青苔與小花朵的透明森林底座',
            badge:'森靈限定'
        },
        {
            short:'夜光派對款',
            full:'夜光派對主題的小型扭蛋收藏玩具：螢光、霓虹、夜間派對、發光配件與歡樂節奏。',
            outfit:'身穿黑底螢光綠與電光粉反光線條的街頭潮流派對連帽外套、戴著發光耳機與潮流棒球帽',
            pose:'一手高舉雙色螢光棒、一手比出搖滾 Rock 手勢的嗨翻派對動作',
            capsule:'暗夜黑底座搭配霓虹螢光紫透明上蓋的夜光扭蛋殼，殼內有電音派對VIP通行證小卡',
            props:'迷你 DJ 混音盤、發光霓虹耳機、雙色螢光棒組與反光潮流斜背包',
            baseStyle:'邊緣散發青紫霓虹冷光的透明底座',
            badge:'夜光限定'
        },
        {
            short:'懷舊玩具店款',
            full:'懷舊玩具店主題的小型扭蛋收藏玩具：復古包裝、老玩具、懷舊配色與童年收藏感。',
            outfit:'身穿紅藍黃撞色復古吊帶褲與白T恤、頭戴懷舊童玩棒球帽、背著復古鐵盒造型小包',
            pose:'一手拿著發條鐵皮小機器人、臉上露出純真童心笑容的收藏家姿勢',
            capsule:'經典亮紅底座與半透明乳白上蓋的古早味扭蛋殼，殼內有復古抽抽樂中獎籤紙小卡',
            props:'迷你發條鐵皮機器人、復古掌上型遊戲機、彩色玻璃彈珠罐與懷舊小書包',
            baseStyle:'復古木紋拼接透明壓克力的懷舊底座',
            badge:'童年限定'
        },
        {
            short:'蒸汽機械款',
            full:'蒸汽機械主題的小型扭蛋收藏玩具：齒輪、銅管、蒸汽、機械裝置與古典科技感。',
            outfit:'身穿維多利亞風深棕皮革馬甲與黃銅齒輪風衣、頭戴配有精密單眼放大鏡與護目鏡的高禮帽',
            pose:'一手握著黃銅蒸汽懷錶、一手調整機械手臂齒輪的帥氣發明家動作',
            capsule:'古銅金屬鉚釘與精密齒輪浮雕底座搭配琥珀色透明上蓋的機械扭蛋殼',
            props:'迷你黃銅蒸汽火車頭、精密齒輪懷錶、復古飛行護目鏡與皮革工具斜背包',
            baseStyle:'內嵌立體金色咬合齒輪的透明機械底座',
            badge:'工藝限定'
        },
        {
            short:'未來機器人款',
            full:'未來機器人主題的小型扭蛋收藏玩具：機器人、機械手臂、能源燈與未來城市科技。',
            outfit:'身穿白銀與電光藍裝甲線條的賽博未來機甲服（保留本人頭部五官與眼鏡，搭配全息投影顯示器耳機）',
            pose:'右手掌心亮起藍色能量核心光環、充滿未來科技英雄感的帥氣站姿',
            capsule:'鈦金屬灰與蜂巢狀雷射藍光透明蓋的高科技扭蛋殼，殼內有全息晶片小卡',
            props:'迷你懸浮AI小跟班機器人、藍色能量電池核心、全息智能手錶與機甲裝甲背包',
            baseStyle:'印有發光藍色電路板紋路的透明科技底座',
            badge:'未來限定'
        },
        {
            short:'魔法學院款',
            full:'魔法學院主題的小型扭蛋收藏玩具：魔杖、魔法書、藥水、學院制服與奇幻教室。',
            outfit:'身穿鑲金邊深藍魔法學院長袍、繫著紅金條紋領帶、頭戴俏皮巫師尖帽、配戴圓框眼鏡',
            pose:'右手揮動頂端發光的木製魔杖、左手捧著飄浮魔法書的施法動作',
            capsule:'星空深紫底座搭配鑲金星月紋路透明上蓋的魔法扭蛋殼，殼內有入學通知羊皮紙小卡',
            props:'迷你發光魔法藥水瓶、潔白貓頭鷹信使、古老精裝魔法書與學院風皮革斜背包',
            baseStyle:'刻有金色魔法陣圖騰的透明展示底座',
            badge:'魔法限定'
        },
        {
            short:'恐龍考古款',
            full:'恐龍考古主題的小型扭蛋收藏玩具：小恐龍、化石、考古工具與史前探險。',
            outfit:'身穿卡其色探險家多口袋背心與短褲、頭戴探險遮陽獵鹿帽、斜背考古工具袋',
            pose:'一手拿著考古放大鏡與小毛刷、一手抱著剛破殼而出的可愛小暴龍寶寶',
            capsule:'恐龍蛋斑紋岩石質感底座搭配透明琥珀上蓋的造型扭蛋殼，殼內有恐龍化石圖鑑卡',
            props:'迷你暴龍頭骨化石模型、破殼小恐龍蛋、考古十字鎬與探險望遠鏡/手錶',
            baseStyle:'微縮侏羅紀岩石與蕨類植物點綴的透明底座',
            badge:'史前限定'
        },
        {
            short:'迷你主廚款',
            full:'迷你主廚主題的小型扭蛋收藏玩具：廚師帽、鍋鏟、小料理、廚房與可愛美食。',
            outfit:'身穿潔白雙排釦米其林主廚服與紅色領巾、頭戴高聳蓬鬆白廚師帽、繫著格紋料理圍裙',
            pose:'一手端著剛出爐的黃金舒芙蕾鬆餅、一手比出「美味極品 OK」手勢的招牌動作',
            capsule:'馬卡龍奶油白與櫻桃紅配色的料理鍋造型扭蛋殼，殼內有私房食譜插畫小卡',
            props:'迷你鑄鐵平底鍋與荷包蛋、蓬鬆高廚師帽、精緻甜點盤與主廚隨身調味包',
            baseStyle:'黑白棋盤格餐廳地磚紋路的透明底座',
            badge:'美食限定'
        },
        {
            short:'夜市小吃款',
            full:'夜市小吃主題的小型扭蛋收藏玩具：珍珠奶茶、雞排、攤位招牌與熱鬧台灣夜市。',
            outfit:'身穿印有「夜市霸主」字樣的台味潮流T恤與短褲、頭戴夜市反戴棒球帽、背著潮流隨身小包',
            pose:'一手拿著超大杯黑糖珍珠奶茶、一手拿著香噴噴比臉大雞排的滿足吃貨姿勢',
            capsule:'台灣夜市紅燈籠配色底座搭配透明上蓋的扭蛋殼，殼內有夜市美食集點卡',
            props:'迷你黑糖珍珠奶茶杯、台灣香雞排紙袋、彈珠台小獎牌與個人隨身斜背包/手錶',
            baseStyle:'印有台灣夜市霓虹燈牌圖案的透明底座',
            badge:'夜市限定'
        },
        {
            short:'台灣復古款',
            full:'台灣復古主題的小型扭蛋收藏玩具：老招牌、花磚、復古商店與懷舊街景元素。',
            outfit:'身穿台灣懷舊復古花磚圖騰文青襯衫搭配復古潮T與卡其短褲、肩背經典紅藍綠條紋「茄芷袋」斜背包、頭戴復古棒球帽',
            pose:'一手拿著冰涼懷舊彈珠汽水、一手熱情比讚的台灣人情味招牌動作',
            capsule:'經典紅白雙色半透明塑膠扭蛋殼，殼內放著包裝袋與台灣老街復古插畫收藏小卡',
            props:'迷你紅藍綠條紋茄芷袋、綠色懷舊大同電鍋、古早味彈珠汽水與人物同款復古帽/眼鏡',
            baseStyle:'印有台灣傳統復古花磚紋飾的透明圓形底座',
            badge:'台灣限定'
        },
        {
            short:'雲朵天使款',
            full:'雲朵天使主題的小型扭蛋收藏玩具：白雲、翅膀、星星、柔和天空與療癒夢幻感。',
            outfit:'身穿輕柔天空藍與雲朵白蓬鬆針織套裝、背後有可愛立體小羽翼、頭頂懸浮金色星星光環',
            pose:'雙手抱著一朵軟綿綿的微笑白雲抱枕、神情療癒放鬆的甜睡微笑姿勢',
            capsule:'珍珠白雲朵造型底座搭配淺藍天空透明上蓋的療癒扭蛋殼，殼內有星空祝福小卡',
            props:'迷你蓬鬆白雲抱枕、金色小豎琴、流星許願瓶與天空藍配色的隨身配件',
            baseStyle:'棉花糖般立體雲朵環繞的透明展示底座',
            badge:'療癒限定'
        },
        {
            short:'暗黑城堡款',
            full:'暗黑城堡主題的小型扭蛋收藏玩具：神祕城堡、月光、蝙蝠、黑貓與可愛暗黑奇幻。',
            outfit:'身穿哥德風黑紅立領伯爵披風與精緻禮服、配戴暗紅寶石胸針與神祕禮帽',
            pose:'一手輕撫肩上的可愛大眼黑貓、一手端著紅寶石高腳杯的優雅神祕動作',
            capsule:'暗夜黑與血月紅半透明雙色哥德風扭蛋殼，殼內有古堡邀請函封印小卡',
            props:'迷你大眼黑貓公仔、哥德風燭台、小蝙蝠翅膀徽章與黑色皮革隨身包/眼鏡',
            baseStyle:'雕刻有古堡薔薇與滿月圖騰的透明底座',
            badge:'暗夜限定'
        },
        {
            short:'英雄電影款',
            full:'英雄電影主題的小型扭蛋收藏玩具：原創英雄、披風、誇張動作、城市救援與電影感。',
            outfit:'身穿量身打造的紅藍金超級英雄緊身裝甲戰服、身後飄揚紅色英雄披風（保留本人帥氣五官與眼鏡）',
            pose:'雙手叉腰抬頭挺胸、披風隨風飛揚的超級英雄經典登頂姿勢',
            capsule:'鋼鐵紅與金屬金配色的英雄裝甲風扭蛋殼，殼內有英雄聯盟機密檔案小卡',
            props:'迷你英雄能量盾牌、城市求救探照燈、英雄變身器手錶與戰術隨身包',
            baseStyle:'帶有帥氣特效氣流與碎石紋理的透明底座',
            badge:'英雄限定'
        },
        {
            short:'動物上班族款',
            full:'動物上班族主題的小型扭蛋收藏玩具：穿西裝的動物、辦公桌、咖啡杯與爆笑職場。',
            outfit:'身穿筆挺商務西裝或OL套裝、頭戴超萌柴犬/貓咪耳朵髮箍、胸前掛著「金牌員工」識別證',
            pose:'一手端著特大杯續命冰美式咖啡、一手拿著「準時下班」公事包的幽默職場姿勢',
            capsule:'商務深藍底座搭配透明上蓋的上班族扭蛋殼，殼內有「加薪准許證」搞笑小卡',
            props:'迷你筆記型電腦、特大杯外帶咖啡、可愛柴犬辦公桌公仔與真皮公事包/手錶',
            baseStyle:'辦公室木地板結合「準時下班」金色銘牌的透明底座',
            badge:'職場限定'
        },
        {
            short:'校園漫畫款',
            full:'校園漫畫主題的小型扭蛋收藏玩具：學生制服、書包、教室、社團與青春搞笑事件。',
            outfit:'身穿青春熱血的日本/台灣高校水手服或白襯衫制服搭配學院背心、肩背復古學生書包、配戴眼鏡與校園帽',
            pose:'右手高舉「100分考卷」或熱血握拳歡呼、洋溢青春漫畫主角光環的活力動作',
            capsule:'黑板綠底座搭配粉筆白透明上蓋的校園風扭蛋殼，殼內有青春校園四格漫畫小卡',
            props:'迷你傳統學生書包、黑板擦與粉筆盒、100分滿分考卷與籃球/社團隨身配件',
            baseStyle:'教室木地板紋路與櫻花花瓣點綴的透明底座',
            badge:'青春限定'
        },
        {
            short:'偵探電影款',
            full:'偵探電影主題的小型扭蛋收藏玩具：放大鏡、線索、神祕案件、風衣與懸疑喜劇感。',
            outfit:'身穿英倫格紋雙排釦偵探風衣與獵鹿帽、配戴復古眼鏡與斜背線索調查包',
            pose:'右手舉起大號黃銅放大鏡湊近觀察、左手摸下巴露出一抹「真相只有一個」的微笑',
            capsule:'迷霧灰底座搭配琥珀色透明上蓋的偵探扭蛋殼，殼內有「TOP SECRET 機密檔案」小卡',
            props:'迷你黃銅放大鏡、復古煙斗/懷錶、機密線索筆記本與英倫偵探隨身包',
            baseStyle:'印有神秘腳印線索與放大鏡圖騰的透明底座',
            badge:'推理限定'
        },
        {
            short:'西部牛仔款',
            full:'西部牛仔主題的小型扭蛋收藏玩具：牛仔帽、仙人掌、小酒館與荒野冒險。',
            outfit:'身穿皮革流蘇牛仔背心、丹寧牛仔褲與紅領巾、頭戴帥氣寬邊西部牛仔帽、腳穿馬刺牛仔靴',
            pose:'一手壓著牛仔帽簷、一手甩動迷你繩索的荒野大鏢客帥氣動作',
            capsule:'荒野大地棕底座搭配夕陽橘透明上蓋的西部風扭蛋殼，殼內有百萬賞金海報小卡',
            props:'迷你盆栽綠仙人掌、西部警長金色六芒星徽章、牛仔皮帽與復古皮革馬鞍包',
            baseStyle:'大漠黃沙與小仙人掌點綴的透明展示底座',
            badge:'荒野限定'
        },
        {
            short:'海盜寶藏款',
            full:'海盜寶藏主題的小型扭蛋收藏玩具：海盜帽、寶箱、藏寶圖、小船與冒險海洋。',
            outfit:'身穿紅金滾邊海盜船長大衣與條紋衫、頭戴金色骷髏徽章三角海盜帽、腰繫航海羅盤',
            pose:'一手高舉復古單筒航海望遠鏡眺望前方、腳踩小木桶的霸氣船長姿勢',
            capsule:'深海木桶紋理底座搭配透明上蓋的海盜扭蛋殼，殼內有羊皮紙藏寶圖小卡',
            props:'迷你黃金珠寶箱、復古航海羅盤、肩上彩色小鸚鵡與海盜船長帽/隨身包',
            baseStyle:'甲板木紋與金色船錨裝飾的透明底座',
            badge:'航海限定'
        },
        {
            short:'賽車競速款',
            full:'賽車競速主題的小型扭蛋收藏玩具：迷你賽車、頭盔、旗幟、輪胎與高速競賽感。',
            outfit:'身穿紅白法拉利配色專業賽車手連身防摔衣、腋下夾著流線型全罩式賽車安全帽',
            pose:'高舉黃金冠軍獎盃、臉上帶著破紀錄奪冠喜悅的頒獎台招牌動作',
            capsule:'法拉利紅底座搭配黑白方格旗紋路透明上蓋的賽車扭蛋殼，殼內有冠軍車手執照小卡',
            props:'迷你流線型F1賽車模型、黑白終點方格旗、全罩式賽車頭盔與專業賽車計時手錶',
            baseStyle:'柏油賽道紋路與紅白路緣石裝飾的透明底座',
            badge:'冠軍限定'
        },
        {
            short:'奇幻馬戲團款',
            full:'奇幻馬戲團主題的小型扭蛋收藏玩具：帳篷、魔術、雜耍、小丑與夢幻表演。',
            outfit:'身穿紅金條紋華麗馬戲團團長燕尾服、打著大蝴蝶結領結、頭戴魔術高禮帽',
            pose:'一手輕點魔術帽變出跳出的可愛白兔、一手持金色指揮杖的奇幻表演姿勢',
            capsule:'紅白條紋馬戲團帳篷造型底座搭配透明上蓋的扭蛋殼，殼內有皇家馬戲團VIP門票卡',
            props:'藏有小白兔的魔術高禮帽、迷你紅白馬戲團帳篷、彩色雜耍球與復古表演皮箱',
            baseStyle:'紅金星芒舞台地毯圖騰的透明底座',
            badge:'奇幻限定'
        },
        {
            short:'音樂舞台款',
            full:'音樂舞台主題的小型扭蛋收藏玩具：麥克風、樂器、聚光燈、偶像舞台與演唱會感。',
            outfit:'身穿閃耀舞台巨星皮衣與搖滾潮T、背著帥氣電吉他、配戴舞台耳返與潮流帽',
            pose:'一手握著立式復古金屬麥克風深情開唱、一手指向台下觀眾的巨星舞台動作',
            capsule:'搖滾黑金配色底座搭配炫彩聚光燈透明上蓋的舞台扭蛋殼，殼內有演唱會VIP搖滾區票卡',
            props:'迷你插電木紋電吉他、復古銀色立式麥克風、音箱模型與巡迴演唱紀念斜背包',
            baseStyle:'帶有舞台聚光燈光束效果的透明展示底座',
            badge:'巨星限定'
        },
        {
            short:'溫泉旅行款',
            full:'溫泉旅行主題的小型扭蛋收藏玩具：浴衣、小毛巾、溫泉、旅館與放鬆旅行感。',
            outfit:'身穿日式靛藍印花溫泉浴衣與木屐、頭頂疊著一條可愛白色小毛巾、手提溫泉竹編小籃',
            pose:'一手拿著冰涼玻璃瓶裝溫泉牛奶、臉上露出泡完湯極致享受的幸福微笑',
            capsule:'檜木桶質感底座搭配蒸氣霧面感透明上蓋的溫泉扭蛋殼，殼內有溫泉旅館木牌小卡',
            props:'迷你冰鎮玻璃瓶牛奶、日式檜木小水瓢、溫泉饅頭禮盒與竹編隨身小提袋',
            baseStyle:'鵝卵石溫泉池邊與楓葉點綴的透明底座',
            badge:'旅宿限定'
        },
        {
            short:'幽靈旅館款',
            full:'幽靈旅館主題的小型扭蛋收藏玩具：可愛幽靈、老旅館、鑰匙、行李與搞笑靈異感。',
            outfit:'身穿復古飯店門房制服或探險風衣、背著貼滿貼紙的復古行李箱、身旁飄著一隻吐舌頭的可愛小幽靈',
            pose:'一手提著發光復古煤油燈、表情又驚又喜與可愛小幽靈擊掌的搞笑互動動作',
            capsule:'神秘紫藍底座搭配夜光白透明上蓋的幽靈扭蛋殼，殼內有神祕888號房復古銅鑰匙小卡',
            props:'迷你呆萌白色小幽靈公仔、復古黃銅房間鑰匙、貼滿貼紙的迷你行李箱與煤油提燈',
            baseStyle:'復古格紋地毯與小幽靈光影點綴的透明底座',
            badge:'神祕限定'
        },
        {
            short:'電影片場款',
            full:'電影片場主題的小型扭蛋收藏玩具：導演板、攝影機、聚光燈、演員與幕後拍片世界。',
            outfit:'身穿專業大導演戰術背心與潮T、頭戴印有「DIRECTOR」字樣的棒球帽、脖掛片場通行證',
            pose:'一手拿著黑白電影開麥拉打板（Clapperboard）、一手拿著大聲公喊「Action！」的霸氣導演動作',
            capsule:'電影膠卷黑銀配色底座搭配透明上蓋的片場扭蛋殼，殼內有奧斯卡金像獎分鏡腳本小卡',
            props:'迷你黑白電影打板（Clapperboard）、好萊塢復古底片攝影機、小金人獎座與導演隨身包/手錶',
            baseStyle:'印有黑白35mm電影底片膠卷紋路的透明底座',
            badge:'影帝限定'
        }
    ];

    const figurineRoles = [
        { short:'外星人', full:'外星來的古怪冒險家，保留上傳人物的臉部特徵，並加入外星服裝、觸角或未來科技配件' },
        { short:'魔法學徒', full:'剛畢業的菜鳥魔法學徒，保留上傳人物的五官與臉型，加入魔法袍、魔杖與誇張表情' },
        { short:'超級店長', full:'什麼都想管、什麼都想試吃的超級店長角色，保留人物臉部辨識度並變成玩具主角' },
        { short:'機器人偵探', full:'會一本正經辦案、卻常常鬧烏龍的機器人偵探角色，臉部特徵融入機械玩具造型' },
        { short:'海盜船長', full:'愛演又誇張的海盜船長角色，保留人物長相並加入海盜帽、披風與戲劇化配件' },
        { short:'宇宙偶像', full:'來自銀河舞台的宇宙偶像角色，保留人物特徵並加入閃亮演出服與舞台感' },
        { short:'忍者實習生', full:'動作帥但常常失手的忍者實習生角色，保留臉部特徵並轉成玩具角色' },
        { short:'甜點國王', full:'管理甜點王國、超愛吃的甜點國王角色，保留人物特徵並加入甜點元素' },
        { short:'森林守護者', full:'住在神祕森林的守護者角色，保留人物特徵並加入葉片、木紋或動物配件' },
        { short:'時空旅人', full:'常常走錯年代的時空旅人角色，保留人物特徵並加入時鐘與傳送門元素' },
        { short:'恐龍飼育員', full:'膽大心細卻常被小恐龍搞瘋的恐龍飼育員角色，保留人物辨識度' },
        { short:'泡麵發明家', full:'對泡麵有奇怪執著的發明家角色，保留人物臉部特徵並加入誇張實驗室風格' },
        { short:'雲朵郵差', full:'騎著雲朵送信的夢幻郵差角色，保留人物特徵並加入雲朵與郵件元素' },
        { short:'街頭舞王', full:'超愛表演的街頭舞王角色，保留人物特徵並加入動感服裝與舞步姿勢' },
        { short:'寶藏獵人', full:'總覺得下一秒就會找到神祕寶藏的冒險獵人角色，保留人物特徵並加入地圖與裝備' },
        { short:'糕點騎士', full:'守護甜甜圈王國的糕點騎士角色，保留人物辨識度並加入點心鎧甲' },
        { short:'深海隊長', full:'住在海底基地的深海隊長角色，保留人物特徵並加入潛水與海洋機械元素' },
        { short:'校園英雄', full:'平常低調、其實超愛逞英雄的校園英雄角色，保留人物特徵並玩具化' },
        { short:'貓咪市長', full:'管理整座城市的貓咪市長角色，若有上傳照片則讓人物與貓咪元素融合' },
        { short:'仙人掌牛仔', full:'住在沙漠、講話很有戲的仙人掌牛仔角色，保留人物臉部特徵並加上牛仔元素' },
        { short:'冰雪主廚', full:'在冰天雪地裡也要做料理的冰雪主廚角色，保留人物特徵並加入食物配件' },
        { short:'派對指揮官', full:'任何場合都能開成派對的指揮官角色，保留人物辨識度並加入派對道具' },
        { short:'漫畫主角', full:'像冒險故事裡走出來的主角角色，保留人物特徵並加強表情與姿勢' },
        { short:'糖果太空人', full:'在糖果星球執行任務的糖果太空人角色，保留人物特徵並融合太空與糖果造型' }
    ];

    const figurineLocations = [
        { short:'百貨公司', full:'熱鬧的百貨公司，燈光明亮、人潮來來往往，到處都是櫥窗、手扶梯與展示區' },
        { short:'夜市', full:'熱鬧的台灣夜市，充滿攤位、燈光、招牌與各種小吃香味' },
        { short:'遊樂園', full:'色彩繽紛的遊樂園，充滿旋轉木馬、雲霄飛車與歡樂人潮' },
        { short:'圖書館', full:'安靜卻充滿戲劇反差的圖書館，書架高高、桌椅整齊、氣氛一本正經' },
        { short:'海邊', full:'陽光明亮的海邊，有沙灘、海浪、遮陽傘與度假氣氛' },
        { short:'學校操場', full:'熱鬧的學校操場，有跑道、球場、學生與青春校園感' },
        { short:'便利商店', full:'熟悉又明亮的便利商店，充滿貨架、飲料櫃與生活感' },
        { short:'超市', full:'寬敞的超市，滿是購物車、貨架、蔬果與各種民生用品' },
        { short:'公園', full:'綠意盎然的公園，有步道、長椅、樹木與悠閒的戶外氣氛' },
        { short:'火鍋店', full:'香氣四溢的火鍋店，桌上擺滿食材與熱氣騰騰的鍋物' },
        { short:'咖啡廳', full:'溫馨的咖啡廳，有窗邊座位、甜點櫃、咖啡香與輕鬆氛圍' },
        { short:'博物館', full:'莊重的博物館，擺滿展品、解說牌與參觀人群' },
        { short:'動物園', full:'充滿動物與遊客的動物園，有欄舍、看板與熱鬧觀賞區' },
        { short:'美術館', full:'乾淨明亮的美術館，有畫作、雕塑與安靜卻戲劇感十足的空間' },
        { short:'火車站', full:'人來人往的火車站，有月台、時刻表、行李與趕路感' },
        { short:'泳池', full:'清涼的泳池邊，有水花、泳圈、救生椅與夏日感' },
        { short:'辦公室', full:'忙碌的辦公室，有電腦、桌椅、文件與上班族氛圍' },
        { short:'傳統市場', full:'熱鬧的傳統市場，攤販林立，充滿叫賣聲與生活氣息' },
        { short:'屋頂天台', full:'高樓的屋頂天台，可以看到城市景色與開闊天空' },
        { short:'家具賣場', full:'寬敞的家具賣場，陳列各式沙發、桌椅、房間展示區' },
        { short:'電影院', full:'昏暗又熱鬧的電影院，有爆米花、座位與大螢幕' },
        { short:'雪地', full:'白茫茫的雪地場景，帶有寒冷空氣與冬日氣氛' },
        { short:'森林', full:'神祕又生動的森林，有樹木、落葉、草地與自然氣息' },
        { short:'農場', full:'開闊的農場，有草地、柵欄、動物與鄉村風景' },
        { short:'廚房', full:'器具齊全的廚房，充滿鍋具、食材與烹飪場面' },
        { short:'停車場', full:'寬大的停車場，有車位、車輛與空曠動線' },
        { short:'演唱會後台', full:'忙碌的演唱會後台，有燈光設備、服裝與舞台準備氣氛' },
        { short:'月球', full:'充滿科幻感的月球表面，地面灰白、背景是宇宙與星空' },
        { short:'太空艙', full:'未來感十足的太空艙內部，有儀器、按鈕與失重氛圍' },
        { short:'烘焙教室', full:'甜點香氣四溢的烘焙教室，擺滿烤箱、麵團與工具' }
    ];

    const figurineScenes = [
        { short:'溜冰', full:'主角正在努力溜冰，卻一邊失去平衡一邊硬要保持帥氣或優雅' },
        { short:'追購物車', full:'主角正在狼狽追逐失控的購物車，場面越來越誇張' },
        { short:'套圈圈', full:'主角正在玩套圈圈，卻把普通遊戲演成一場緊張刺激的大事' },
        { short:'躲迷藏', full:'主角正在一本正經地玩躲迷藏，卻因為太誇張而根本藏不住' },
        { short:'試吃', full:'主角正在瘋狂試吃，像在進行一場隆重的美食評鑑' },
        { short:'走秀', full:'主角正在自信滿滿地走秀，把普通場地當成超級伸展台' },
        { short:'假裝展品', full:'主角正在假裝自己是展品，還演得非常投入' },
        { short:'直播', full:'主角正在開直播，而且把小小狀況演得像天大事件' },
        { short:'追小鴨', full:'主角正在狼狽追著漂走的小鴨或小東西，越追越失控' },
        { short:'開會', full:'主角正在一本正經開會，卻把場面搞得超有戲' },
        { short:'露營', full:'主角正在露營，卻把簡單活動搞得像大型災難現場' },
        { short:'搶爆米花', full:'主角正在拼命搶爆米花，彷彿在演一場家庭恩怨劇' },
        { short:'烤地瓜', full:'主角正在烤地瓜，卻越烤越失控、越演越誇張' },
        { short:'跳舞', full:'主角正在忘情跳舞，還帶動整個場面一起失控' },
        { short:'冒險', full:'主角正在進行一場誇張又荒謬的小冒險，表情和動作都很有戲' },
        { short:'追泡泡', full:'主角正在追逐泡泡，卻像在追人生最後的希望一樣認真' },
        { short:'開店', full:'主角正在認真開店做生意，卻把客人和自己都搞得很混亂' },
        { short:'救援', full:'主角正在進行一場戲劇化的救援任務，誇張得像八點檔' },
        { short:'找路', full:'主角正在到處找路，卻總是充滿自信地走錯方向' },
        { short:'模仿', full:'主角正在模仿別人或某個物件，表演慾強到停不下來' },
        { short:'夜跑', full:'主角正在夜跑，但跑著跑著就演成超大場面' },
        { short:'叫賣', full:'主角正在賣力叫賣，像在演一齣熱血人生大戲' },
        { short:'打工', full:'主角正在打工，卻頻頻出包，表情非常誇張' },
        { short:'做料理', full:'主角正在做料理，廚房氣氛越來越像災難片' },
        { short:'當裁判', full:'主角正在認真當裁判，卻嚴肅得令人哭笑不得' },
        { short:'走紅毯', full:'主角正在走紅毯，把每一步都走成超級大戲' },
        { short:'餵動物', full:'主角正在餵動物，卻反而被動物們包圍成焦點' },
        { short:'試坐', full:'主角正在試坐各種東西，卻每一個姿勢都很有戲' },
        { short:'野餐', full:'主角正在野餐，但場面逐漸變成一場荒謬喜劇' },
        { short:'表演', full:'主角正在賣力表演，誇張、搞笑又戲劇感十足' }
    ];

    const figurineStyles = [
        { short:'積木人偶', full:'積木人偶風：角色與場景都像積木玩具世界，方塊比例、明顯接點、零件感與玩具組裝感很強。' },
        { short:'絨毛娃娃', full:'絨毛娃娃風：角色與場景都像毛絨娃娃世界，材質柔軟蓬鬆，有布料、毛絨、縫線與抱枕般可愛感。' },
        { short:'布偶娃娃', full:'布偶娃娃風：角色與場景都像手工布偶世界，有布面、拼布、鈕扣、縫線與布製道具質感。' },
        { short:'黏土娃娃', full:'黏土娃娃風：角色與場景都像手捏黏土，體積圓潤、手作感強、邊緣柔和、表面有黏土質地。' },
        { short:'芭比娃娃', full:'芭比娃娃風：角色與場景都像時尚娃娃系列，比例修長、配件華麗、色彩亮麗、像玩具櫥窗陳列。' },
        { short:'盲盒娃娃', full:'盲盒娃娃風：角色與場景都像限定盲盒收藏品，頭大身小、可愛圓潤、收藏系列感明顯。' },
        { short:'盒玩模型', full:'盒玩模型風：角色與場景都像精緻桌上盒玩，比例小巧、細節可愛、整體像一套迷你收藏場景。' },
        { short:'扭蛋玩具', full:'扭蛋玩具風：角色與場景都像扭蛋系列玩具，造型精簡可愛，有驚喜小物與玩具店感。' },
        { short:'軟膠怪獸', full:'軟膠怪獸風：角色與場景都像復古軟膠玩具，有圓潤外型、誇張比例、大色塊與收藏怪獸感。' },
        { short:'木頭玩具', full:'木頭玩具風：角色與場景都像溫暖木製玩具，表面有木紋、磨圓邊角與手工玩具感。' },
        { short:'透明水晶', full:'透明水晶風：角色與場景都像晶透擺飾，有半透明、折射、亮晶晶的收藏擺件感。' },
        { short:'金屬機甲', full:'金屬機甲風：角色與場景都像機甲模型與科幻玩具，具有金屬板件、關節、能源燈與組裝模型感。' },
        { short:'像素玩具', full:'像素玩具風：角色與場景都像像素遊戲角色實體化成小玩具，方塊感與遊戲收藏品感強。' },
        { short:'收藏手辦', full:'收藏手辦風：角色與場景都像高質感展示手辦，有細緻塗裝、底座與精緻模型陳列感。' },
        { short:'紙藝玩具', full:'紙藝玩具風：角色與場景都像紙模型與摺紙玩具，有紙張層次、摺痕與手作立體感。' },
        { short:'甜點娃娃', full:'甜點娃娃風：角色與場景都像甜點造型玩具，奶油、糖果、甜甜圈與甜品配件很明顯。' },
        { short:'舞台偶像娃娃', full:'舞台偶像娃娃風：角色與場景都像偶像娃娃系列，服裝閃亮、舞台感強，像收藏偶像玩具。' },
        { short:'布丁公仔', full:'布丁公仔風：角色與場景帶有彈嫩圓潤的甜點玩具感，色彩可口可愛，像甜品玩具宇宙。' },
        { short:'復古玩具', full:'復古玩具風：角色與場景像老玩具店系列，帶有懷舊配色、經典包裝與收藏感。' },
        { short:'怪獸玩具', full:'怪獸玩具風：角色與場景像藝術玩具怪獸系列，誇張、逗趣、有收藏玩具魅力。' }
    ];

    let figurineStoryState = { theme:null, role:null, location:null, scene:null, style:null };
    let figurineStorySpinning = false;
    let blindboxSpinning = false;

    function buildFigurineShortSummary() {
        if (!figurineStoryState.role || !figurineStoryState.location || !figurineStoryState.scene || !figurineStoryState.style) return '';
        return '角色：' + figurineStoryState.role.short + '｜地點：' + figurineStoryState.location.short + '｜情境：' + figurineStoryState.scene.short + '｜風格：' + figurineStoryState.style.short;
    }

    function buildFigurinePrompt() {
        if (!figurineStoryState.role || !figurineStoryState.location || !figurineStoryState.scene || !figurineStoryState.style) return '';

        return `你是一位擅長角色設計、玩具風格視覺、娃娃造型與連續故事畫面的專業創作者。

【任務】
請直接生成一張完整的 1×4 橫向連續故事圖片。
不要輸出簡報、PDF、Word、HTML、腳本、分鏡表或純文字建議。

【人物照片】
我可能會在 Gemini 上傳人物參考照片，也可能不會上傳。

如果我有上傳照片：
- 請把照片中的人物當成主角原型。
- 保留人物的臉型、五官比例、髮型、髮色、膚色、年齡感與可辨識特徵。
- 如果是多人照片，請保留人物數量與每個人的差異。
- 再把人物轉化成符合本次抽到風格的主角。

如果我沒有上傳照片：
- 請直接根據抽到的角色設定，創作一位原創主角。

【本次抽籤】
角色設定：${figurineStoryState.role.full}

地點設定：${figurineStoryState.location.full}

情境設定：${figurineStoryState.scene.full}

風格類型：${figurineStoryState.style.full}

【故事風格】
整體故事請走「誇張、搞笑、很有戲、像八點檔一樣充滿情緒與戲劇張力」的方向。
請讓角色反應明顯、表情誇張、動作有戲、情節充滿誤會、轉折或小災難，但最後一定要收得回來，讓觀眾看得懂完整故事。

【最重要：故事一定要清楚、有頭有尾】
請把以上四個抽籤結果，整合成一個清楚、完整、連續、看得懂的故事。
觀眾看完四格之後，必須能明白：
- 主角是誰
- 主角在哪裡
- 主角在做什麼
- 為什麼事情越來越誇張
- 最後結果是什麼

請不要只做四張好看的單獨畫面。
四格之間一定要有清楚的前後因果關係，像真正的短篇故事。
故事要自然地有開始、發展、高潮、結尾，但不要把這些結構字直接寫在畫面上。

【最重要的風格規則】
抽到什麼風格，整張圖片就必須真的長得像那一種東西。
不要把所有風格都畫成相同的模型公仔。
不要自行統一成一般公仔風。
不要用「公仔」這個大類去蓋掉真正抽到的材質與造型。

例如：
- 抽到絨毛娃娃：角色、配角、道具與場景都要呈現柔軟毛絨、布料、蓬鬆、縫線與娃娃質感。
- 抽到布偶娃娃：整體要有布面、拼布、鈕扣、縫線與手工布偶質感。
- 抽到芭比娃娃：人物比例、髮型、服裝、配件與場景要有時尚娃娃世界的感覺。
- 抽到黏土娃娃：全部要有手捏黏土的立體感、圓潤邊緣與手作材質。
- 抽到積木人偶：人物、場景與物件都要像積木零件組成，有明顯積木結構與玩具接點。
- 抽到收藏手辦：整體使用精緻展示模型、塗裝、底座與收藏模型質感。
- 抽到木頭玩具：人物與場景都要有木紋、磨圓邊角與木製玩具感。
- 抽到透明水晶：人物與場景都要有晶透、折射與收藏擺飾質感。

角色、配角、道具、背景、家具、裝飾、地面與場景，都必須使用同一種抽中風格的視覺語言。
請讓風格非常明顯，讓人一眼就看出抽到的是哪一種風格。

【畫面排版】
請做成一張「1×4 橫向連續故事圖」。
由左到右依序是第 1、2、3、4 格。
四段故事必須在同一張圖片內，不要生成四張分開的圖片。

這不是傳統漫畫風。
不要把畫面做成平面的漫畫插畫。
重點是抽到的玩具／娃娃／模型材質與完整故事。

【四格內容要求】
請用四格自然說完一個故事：
- 第 1 格要讓人一眼看懂主角、地點、情境與當下狀況。
- 第 2 格要出現明確事件或麻煩，讓故事往前推進。
- 第 3 格要把情況放大，讓畫面最誇張、最有戲、最八點檔。
- 第 4 格要把故事收回來，給出清楚結局，最好有爆笑的收尾。

【一致性】
四格中的主角必須是同一個角色。
人物臉部特徵、髮型、服裝識別與風格材質都要保持一致。
整張作品要像同一系列、同一世界觀的連續故事。

【文字規則】
如果需要文字，所有可見文字都必須使用台灣正體繁體中文。
不要使用簡體中文。
不要加入沒有意義的英文或亂碼。

可以不寫標題，或只使用一個很短的標題。
請盡量少字，避免字太多。
畫面中的文字只能是：
- 角色說的短對白
- 旁白式的簡短故事內容
- 合理的場景小字或音效字

不要在畫面上寫：
- 開場
- 衝突
- 升級
- 失控
- 反轉
- 第1格、第2格
- 任何分鏡說明詞
- 任何像教學提示或結構標籤的字

文字必須自然融入故事，看起來像真正作品中的內容，不是說明文件。

【最後執行】
現在請直接依照上面四個抽籤結果生成圖片。
如果有上傳人物照片，保留人物辨識度並轉化成抽中的風格。
如果沒有照片，依角色設定創作原創主角。

最重要：
1. 故事一定要清楚、有頭有尾、看得懂。
2. 內容要誇張、搞笑、戲劇化，像八點檔。
3. 風格一定要非常明顯。
4. 文字只能是故事內容，不要出現結構標籤。

不要提問，直接生成圖片。`;
    }

    function buildBlindboxPrompt() {
        const defaultTheme = (typeof blindboxThemes !== 'undefined')
            ? (blindboxThemes.find(t => t.short === '台灣復古款') || blindboxThemes[0])
            : { short: '台灣復古款', full: '台灣復古主題的小型扭蛋收藏玩具：老招牌、花磚、復古商店與懷舊街景元素。' };
        let themeObj = (figurineStoryState && figurineStoryState.theme) ? figurineStoryState.theme : defaultTheme;
        // 確保從最新 blindboxThemes 補齊 outfit / pose / capsule / props / baseStyle / badge 屬性
        if (typeof blindboxThemes !== 'undefined' && themeObj && themeObj.short) {
            const matched = blindboxThemes.find(t => t.short === themeObj.short);
            if (matched) themeObj = matched;
        }
        const themeName = themeObj.short;
        const themeDesc = themeObj.full;
        const outfit = themeObj.outfit || `結合「${themeName}」主題風格的限定版服裝與造型`;
        const pose = themeObj.pose || `符合「${themeName}」主題情境的生動招牌動作與表情`;
        const capsule = themeObj.capsule || `符合「${themeName}」主題配色的半透明造型扭蛋殼，殼內附有主題插畫收藏小卡`;
        const props = themeObj.props || `3 件與「${themeName}」主題相關的迷你微縮道具模型，以及 1 件人物隨身配件`;
        const baseStyle = themeObj.baseStyle || `融入「${themeName}」主題元素的透明圓形壓克力展示底座`;
        const badge = themeObj.badge || '限定版';

        const modeEl = document.getElementById('sel-blindbox-mode');
        const mode = modeEl ? modeEl.value : 'theme_transform';

        const figurineInstruction = (mode === 'keep_outfit')
            ? `- 嚴格保留照片中人物的五官神韻、髮型、眼鏡與原本的服裝穿搭細節，但手中拿著一樣「${themeName}」的代表性小道具，動作改為：「${pose}」，轉化為 3.5～4 頭身的 Pop Mart 風格高品質 3D 搪膠塗裝公仔（Chibi Vinyl Art Toy Figurine）。`
            : `- 【重要！公仔必須隨主題大變身，不可只穿原照片衣服罰站】：嚴格保留照片中人物的臉部五官神韻、髮型與眼鏡特徵（讓人一眼認出是本人），但將公仔的全身服裝、頭飾與造型徹底改造為【${themeName}】專屬限定造型：「${outfit}」！\n- 【公仔動態與手持道具】：公仔擺出專屬招牌動作：「${pose}」，轉化為 3.5～4 頭身的 Pop Mart 風格高品質 3D 搪膠塗裝公仔（Chibi Vinyl Art Toy Figurine）。`;

        return `請根據我上傳的照片人物，製作一張超精緻的「3D 盲盒扭蛋抽抽樂隱藏版公仔開箱展示圖」（溫暖木桌微距商品攝影風格）。
⚠️ 核心要求：畫面中的「中央公仔服裝造型與動作」、「盒內公仔」、「左側扭蛋殼配色與小卡」、「右下角桌面微縮配件」、「底座設計」與「背景環境」都必須 100% 隨【${themeName}】徹底對應變化，絕對不能只改文字！

【1. 主角 Q 版公仔（畫面中央——隨主題變裝與互動）】
${figurineInstruction}
- 公仔站立在一個「${baseStyle}」上，底座正前方貼有一塊黑底金字立體銘牌，上面清楚寫著：「★ ${themeName} ★」。

【2. 主題造型扭蛋殼與包裝彩盒（左右兩側）】
- 左側扭蛋殼：放著一顆剛打開的「${capsule}」（上半部透明蓋掀起、下半部主題造型碗狀底座，裡面躺著透明包裝袋與一張畫著主角穿「${themeName}」造型的主題收藏小卡）。
- 右側收藏彩盒：直立擺放一個同款公仔的「透明開窗收藏包裝彩盒（Window Box Packaging）」，彩盒上方印著醒目的繁體中文標題「★ ${themeName} ★」，右上角有紅色圓形皇冠徽章寫著「限定版」，盒身側邊有直排文字「經典不敗・值得收藏」與右下角「${badge}」標章；彩盒外盒插畫滿版繪製「${themeDesc}」的精美主題視覺，且透明櫥窗內展示的同款公仔也穿著一模一樣的「${themeName}」主題限定服裝！

【3. 主題專屬微縮配件模型（右下角桌面陳列）】
- 在公仔與彩盒前方的木桌面上，整齊擺放 3～4 個小巧透明圓形配件座，上面陳列專屬於【${themeName}】的迷你微縮配件模型：「${props}」（將主題代表道具與照片人物的個人配件巧妙結合）。

【4. 左上角復古開箱標牌】
- 畫面左上角浮現復古奶油色貼紙標牌，大字寫著：
  「扭蛋抽抽樂！ ★ 你的隱藏公仔！」
- 下方副標貼紙寫著：
  「我抽到的是：${themeName}公仔」並蓋上一個紅色圓形「限定版」印章。

【5. 主題背景與光影要求】
- 背景為柔和景深虛化的「${themeDesc}」立體微縮場景，桌面為真實溫潤木紋。
- 商業級玩具商品攝影光影、PBR 細膩塑膠與布料紋理塗裝、所有繁體中文字體清晰工整無亂碼。不要提問，直接生成圖片。`;
    }

    function onManualSelectBlindbox(idxStr) {
        if (idxStr === '' || typeof blindboxThemes === 'undefined') return;
        const idx = parseInt(idxStr, 10);
        if (isNaN(idx) || !blindboxThemes[idx]) return;
        figurineStoryState.theme = blindboxThemes[idx];
        saveFigurineStory();
        updateBlindboxUI();
    }

    async function copyBlindboxPrompt() {
        const prompt = buildBlindboxPrompt();
        const status = document.getElementById('blindbox-copy-status');
        try {
            await navigator.clipboard.writeText(prompt);
            if (status) {
                status.style.color = '#2e7d32';
                status.innerText = '✅ 已複製「扭蛋開箱公仔」指令！請點右側「開啟 Gemini」上傳全身照並貼上。';
            }
        } catch (_) {
            const ta = document.createElement('textarea');
            ta.value = prompt;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            if (status) {
                status.style.color = '#2e7d32';
                status.innerText = '✅ 已複製「扭蛋開箱公仔」指令！請點右側「開啟 Gemini」上傳全身照並貼上。';
            }
        }
    }

    function buildBlindboxVideoPrompt() {
        const defaultTheme = (typeof blindboxThemes !== 'undefined')
            ? (blindboxThemes.find(t => t.short === '台灣復古款') || blindboxThemes[0])
            : { short: '台灣復古款', full: '台灣復古主題的小型扭蛋收藏玩具：老招牌、花磚、復古商店與懷舊街景元素。' };
        let themeObj = (figurineStoryState && figurineStoryState.theme) ? figurineStoryState.theme : defaultTheme;
        if (typeof blindboxThemes !== 'undefined' && themeObj && themeObj.short) {
            const matched = blindboxThemes.find(t => t.short === themeObj.short);
            if (matched) themeObj = matched;
        }
        const themeName = themeObj.short;
        const props = themeObj.props || '斜背包、帽子與手錶配件';

        const actionSel = document.getElementById('sel-blindbox-video-action');
        const actionKey = actionSel ? actionSel.value : 'equip_thumbsup';

        const voiceSel = document.getElementById('sel-blindbox-video-voice');
        const voiceKey = voiceSel ? voiceSel.value : 'tw_classic';

        const actionMap = {
            equip_thumbsup: `【連續動作腳本（5秒圖生影片）】
1. 第 0～1.5 秒：站在「★ ${themeName} ★」透明圓形底座上的 3D Q 版公仔突然活了過來（眨眼、露出微笑），伸手拿起右下角桌面上的隨身配件（如斜背包），俐落地背到自己肩膀上。
2. 第 1.5～3 秒：公仔接著舉起雙手，把頭上的帽子（或頭飾/眼鏡）扶正戴好，再低頭整理一下衣服與手錶，全身裝備穿戴整齊。
3. 第 3～5 秒：公仔轉頭正對鏡頭，露出自信又得意的笑容，右手舉起比出一個大大的「讚（Thumbs-up）」，同時生動地開口說話對嘴！`,
            unbox_jump: `【連續動作腳本（5秒圖生影片）】
1. 第 0～1.5 秒：畫面中央的「★ ${themeName} ★」3D Q 版公仔從左側打開的扭蛋殼旁輕盈一躍，穩穩跳上透明展示底座，雙腳落地發出可愛的玩具彈跳感。
2. 第 1.5～3 秒：公仔在透明底座上開心地原地 360 度轉一圈，展示全身精緻的「${themeName}」服裝與背後的斜背包配件。
3. 第 3～5 秒：公仔停下腳步面向鏡頭，單手扶正帽子、右手帥氣比讚並眨眼，同時開口說話對嘴！`,
            prop_play: `【連續動作腳本（5秒圖生影片）】
1. 第 0～1.5 秒：站在底座上的「★ ${themeName} ★」3D Q 版公仔活了過來，彎腰拿起右下角擺放的主題微縮配件（${props}），開心地拿在手裡展示把玩。
2. 第 1.5～3 秒：公仔轉頭看向右側透明開窗收藏彩盒裡面的分身公仔，兩隻公仔竟然同步對看並俏皮地揮手致意。
3. 第 3～5 秒：中央公仔轉回正面對著鏡頭露出燦爛笑容，一手拿配件、一手比出大大的讚，同時開口說話對嘴！`,
            dance_groove: `【連續動作腳本（5秒圖生影片）】
1. 第 0～2 秒：站在「★ ${themeName} ★」透明底座上的 3D Q 版公仔活了過來，隨著輕快節奏左右俏皮扭動身體、雙腳踏步跳起超萌的扭蛋公仔搖擺舞。
2. 第 2～3.5 秒：公仔單手帥氣扶了一下眼鏡與帽子，背上的斜背包隨動作自然晃動。
3. 第 3.5～5 秒：公仔定格擺出最帥氣的招牌姿勢，對鏡頭大笑並比出大大的讚，同時開口說話對嘴！`
        };

        const voiceMap = {
            tw_classic: `【語音與口白對嘴（道地台灣台語男/女聲，語氣驕傲又逗趣）】
- 公仔張嘴自然對嘴說出流利台語：「毋是咧！你這馬看著這仙，是我分身，全身配件穿好勢，夠帥對吧！」
- 搭配細膩的塑膠玩具關節活動音效（咔噠聲）與歡樂輕快的背景音樂。`,
            tw_funny: `【語音與口白對嘴（道地台灣台語，語氣幽默臭屁）】
- 公仔張嘴自然對嘴說出流利台語：「免懷疑！頭殼頂的帽仔、身上的包仔攏總傳便便，這仙限定版無收藏會後悔喔！」
- 搭配細膩的塑膠玩具關節活動音效與活潑背景音樂。`,
            zh_cool: `【語音與口白對嘴（繁體中文台灣國語，語氣自信幽默）】
- 公仔張嘴自然對嘴說出國語：「嘿！沒想到我也變成隱藏版扭蛋公仔了吧！看我把裝備穿起來，帥吧！」
- 搭配玩具開箱音效與輕快節奏背景音樂。`,
            zh_cute: `【語音與口白對嘴（繁體中文台灣國語，語氣活潑可愛）】
- 公仔張嘴自然對嘴說出國語：「叮咚！恭喜你抽中今日最稀有的${themeName}限定公仔，快幫我按個讚吧！」
- 搭配叮咚中獎音效與歡樂背景音樂。`,
            silent_sfx: `【音效與配樂（不說話純動作）】
- 公仔保持生動表情變化（微笑、眨眼、挑眉），不開口說話。
- 搭配真實可愛的塑膠玩具穿戴「咔噠」音效、跳躍音效與輕快俏皮的玩具進行曲背景音樂。`
        };

        return `請將這張「★ ${themeName} ★ 盲盒扭蛋公仔開箱圖」轉化為一段 5 秒鐘的高畫質 3D 動畫短片（Image-to-Video，鏡頭聚焦於站在透明圓形底座上的主角 Q 版公仔）：

${actionMap[actionKey] || actionMap.equip_thumbsup}

${voiceMap[voiceKey] || voiceMap.tw_classic}

【鏡頭與畫質要求】
- 鏡頭微距特寫公仔全身與「★ ${themeName} ★」透明底座，背景的復古街景與右側限定版彩盒保持柔和景深。
- 維持高品質 3D 搪膠玩具公仔（Pop Mart Vinyl Toy）材質與真實光影，公仔五官、眼鏡、衣服文字與配件在動作過程中保持穩定不變形。`;
    }

    async function copyBlindboxVideoPrompt() {
        const prompt = buildBlindboxVideoPrompt();
        const status = document.getElementById('blindbox-video-copy-status');
        try {
            await navigator.clipboard.writeText(prompt);
            if (status) {
                status.style.color = '#6a1b9a';
                status.innerText = '✅ 已複製「公仔動起來影片」指令！請上傳公仔圖至 CapCut AI / Gemini Veo / Grok / 可靈 貼上生成影片。';
            }
        } catch (_) {
            const ta = document.createElement('textarea');
            ta.value = prompt;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            if (status) {
                status.style.color = '#6a1b9a';
                status.innerText = '✅ 已複製「公仔動起來影片」指令！請上傳公仔圖至 CapCut AI / Gemini Veo / Grok / 可靈 貼上生成影片。';
            }
        }
    }

    function updateBlindboxUI() {
        if (!figurineStoryState.theme && typeof blindboxThemes !== 'undefined') {
            const defaultIdx = blindboxThemes.findIndex(t => t.short === '台灣復古款');
            figurineStoryState.theme = blindboxThemes[defaultIdx >= 0 ? defaultIdx : 0];
        }
        const el = document.getElementById('blindbox-theme-result');
        if (el) el.innerText = figurineStoryState.theme ? figurineStoryState.theme.short : '台灣復古款';
        const sel = document.getElementById('sel-blindbox-theme');
        if (sel && figurineStoryState.theme && typeof blindboxThemes !== 'undefined') {
            const idx = blindboxThemes.findIndex(t => t.short === figurineStoryState.theme.short);
            if (idx >= 0) sel.value = String(idx);
        }
        const previewEl = document.getElementById('blindbox-prompt-preview');
        if (previewEl) previewEl.innerText = buildBlindboxPrompt();
        const videoPreviewEl = document.getElementById('blindbox-video-prompt-preview');
        if (videoPreviewEl) videoPreviewEl.innerText = buildBlindboxVideoPrompt();
        const status = document.getElementById('blindbox-copy-status');
        if (status) status.innerText = '';
        const vStatus = document.getElementById('blindbox-video-copy-status');
        if (vStatus) vStatus.innerText = '';
    }

    function updateFigurineUI() {
        const roleEl = document.getElementById('figurine-role-result');
        const locationEl = document.getElementById('figurine-location-result');
        const sceneEl = document.getElementById('figurine-scene-result');
        const styleEl = document.getElementById('figurine-style-result');
        const promptEl = document.getElementById('figurine-prompt-preview');
        const copyBtn = document.getElementById('figurine-copy-btn');

        updateBlindboxUI();
        if (roleEl) roleEl.innerText = figurineStoryState.role ? figurineStoryState.role.short : '準備抽籤';
        if (locationEl) locationEl.innerText = figurineStoryState.location ? figurineStoryState.location.short : '準備抽籤';
        if (sceneEl) sceneEl.innerText = figurineStoryState.scene ? figurineStoryState.scene.short : '準備抽籤';
        if (styleEl) styleEl.innerText = figurineStoryState.style ? figurineStoryState.style.short : '準備抽籤';

        const prompt = buildFigurinePrompt();
        if (promptEl) promptEl.innerText = prompt || '請先按「一鍵抽出公仔故事！」';
        if (copyBtn) copyBtn.disabled = !prompt;
        const status = document.getElementById('figurine-copy-status');
        if (status) status.innerText = '';
    }

    function saveFigurineStory() {
        sessionStorage.setItem('slots_figurine_story', JSON.stringify(figurineStoryState));
    }

    function restoreFigurineStory() {
        const raw = sessionStorage.getItem('slots_figurine_story');
        if (!raw) {
            updateBlindboxUI();
            return;
        }
        try {
            const saved = JSON.parse(raw);
            if (saved) {
                figurineStoryState = {
                    theme: saved.theme || null,
                    role: saved.role || null,
                    location: saved.location || null,
                    scene: saved.scene || null,
                    style: saved.style || null
                };
                updateFigurineUI();
            }
        } catch (_) {
            updateBlindboxUI();
        }
    }

    function setBlindboxButtonsDisabled(disabled) {
        const el = document.getElementById('blindbox-draw-btn');
        if (el) el.disabled = disabled;
    }

    function setFigurineButtonsDisabled(disabled) {
        const el = document.getElementById('figurine-main-draw-btn');
        if (el) el.disabled = disabled;
    }

    function spinBlindboxTheme() {
        if (blindboxSpinning) return;
        blindboxSpinning = true;
        setBlindboxButtonsDisabled(true);
        const started = Date.now();
        const timer = setInterval(() => {
            const preview = randomTravelItem(blindboxThemes);
            const el = document.getElementById('blindbox-theme-result');
            if (el) el.innerText = preview.short;
            if (Date.now() - started >= 1500) {
                clearInterval(timer);
                figurineStoryState.theme = randomTravelItem(blindboxThemes);
                saveFigurineStory();
                updateFigurineUI();
                blindboxSpinning = false;
                setBlindboxButtonsDisabled(false);
            }
        }, 90);
    }

    function spinFigurineStory() {
        if (figurineStorySpinning) return;
        figurineStorySpinning = true;
        setFigurineButtonsDisabled(true);
        const started = Date.now();

        const timer = setInterval(() => {
            const previewRole = randomTravelItem(figurineRoles);
            const previewLocation = randomTravelItem(figurineLocations);
            const previewScene = randomTravelItem(figurineScenes);
            const previewStyle = randomTravelItem(figurineStyles);
            const r = document.getElementById('figurine-role-result');
            const loc = document.getElementById('figurine-location-result');
            const sc = document.getElementById('figurine-scene-result');
            const st = document.getElementById('figurine-style-result');
            if (r) r.innerText = previewRole.short;
            if (loc) loc.innerText = previewLocation.short;
            if (sc) sc.innerText = previewScene.short;
            if (st) st.innerText = previewStyle.short;

            if (Date.now() - started >= 1600) {
                clearInterval(timer);
                figurineStoryState.role = randomTravelItem(figurineRoles);
                figurineStoryState.location = randomTravelItem(figurineLocations);
                figurineStoryState.scene = randomTravelItem(figurineScenes);
                figurineStoryState.style = randomTravelItem(figurineStyles);
                saveFigurineStory();
                updateFigurineUI();
                figurineStorySpinning = false;
                setFigurineButtonsDisabled(false);
            }
        }, 90);
    }

    async function copyFigurinePrompt() {
        const text = buildFigurinePrompt();
        const status = document.getElementById('figurine-copy-status');
        if (!text) {
            if (status) status.innerText = '請先完成故事抽籤。';
            return;
        }

        let copied = false;
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                copied = true;
            }
        } catch (_) {}

        if (!copied) {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.setAttribute('readonly', '');
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
            document.body.removeChild(textarea);
        }

        if (status) {
            status.innerText = copied
                ? '複製成功！→ Gemini → 上傳照片 → 貼上 → 送出'
                : '複製失敗，請展開提示詞後手動複製。';
        }
    }


    const stickerVideoActions = [
        { short:'四格打招呼', full:'左上先揮手，右上回應，左下探頭加入，右下最後帶大家一起開心揮手。四個角色都必須有明確反應與動作。' },
        { short:'愛心接力賽', full:'左上變出愛心，依序傳給右上、右下、左下，最後四個角色一起把愛心送向鏡頭。保留每個角色原本不同表情的個性反應。' },
        { short:'驚嚇連鎖反應', full:'左上突然嚇一跳，右上被影響，右下跟著彈起來，左下最後露出最強烈的傻眼或反差反應，形成連鎖喜劇。' },
        { short:'笑聲傳染', full:'一個角色先忍笑，第二個被感染開始大笑，第三個笑到彎腰，第四個原本無奈，最後也忍不住加入。每個角色的原始表情差異要保留。' },
        { short:'隔空擊掌', full:'四個角色輪流把手伸向相鄰格子的邊緣，像隔著四格邊界互相擊掌，中央出現星星、碰撞光效或閃亮效果。' },
        { short:'偷看隔壁', full:'左上偷偷看右上，右上突然回頭，右下對左下做鬼臉，左下回應，最後四個角色一起轉向鏡頭，形成被抓包的搞笑瞬間。' },
        { short:'搞笑舞蹈接龍', full:'四個角色依序帶頭跳不同的滑稽舞步，其他角色逐漸跟上，最後四個角色一起跳出整齊但非常好笑的舞蹈。' },
        { short:'四人猜拳大賽', full:'四個角色一起猜拳。勝利者誇張慶祝，輸的人做出不同的失望、傻眼或不服氣反應，最後互相吐槽般互動。' },
        { short:'神祕禮物傳遞', full:'一個神祕禮物盒從左上依序傳遍四個角色，每個角色收到時都有不同反應，最後禮物盒突然彈出五彩星星與驚喜效果。' },
        { short:'氣球惡作劇', full:'一顆氣球飛過四格，四個角色依序想抓住它，最後氣球突然爆開，四個角色依照各自原始表情做出不同的搞笑反應。' },
        { short:'四格搞怪大合照', full:'四個角色逐漸往畫面中央靠近，有人比讚、有人眨眼、有人搶鏡、有人維持原本特色表情，最後一起完成搞怪大合照並出現閃光燈效果。' },
        { short:'咖啡傳送任務', full:'左上把咖啡傳給右上，再傳到右下，最後由左下接到咖啡並開心舉杯，其他角色一起歡呼或做出符合原始表情的反應。' },
        { short:'魔法道具交換', full:'四個角色輪流揮動魔法棒，互相變出不同的可愛小道具，道具在四格之間傳遞，最後四個角色一起施展閃亮魔法。' },
        { short:'四人搞笑演唱會', full:'左上拿起麥克風開始唱，右上接唱，左下假裝彈奏樂器，右下擔任誇張指揮，最後四個角色一起擺出巨星姿勢。' },
        { short:'魔法帽子變裝', full:'一頂魔法帽依序飛過四格。每個角色戴上後換成不同主題服裝，但只能改衣服和配件，不可改臉、五官、髮型與主要辨識特徵，最後四人展示新造型。' },
        { short:'四人時裝伸展台', full:'四個角色依序換上不同漂亮服裝，在各自格子裡轉身、走秀、擺姿勢，最後一起謝幕。只能換服裝與配件，人物臉與髮型必須保持原樣。' },
        { short:'超級英雄變身', full:'四個角色依序變身成不同顏色的可愛英雄，加入披風與英雄配件，最後四人合作擺出英雄戰隊姿勢。不可改變原本人物的臉與髮型。' },
        { short:'搞怪角色扮演', full:'四個角色分別換成廚師、偵探、太空人、魔法師造型，各自演出符合角色的動作並互相打招呼。只改服裝與道具，保留原人物辨識特徵。' },
        { short:'睡衣變裝派對', full:'四個角色依序換上不同圖案的可愛睡衣與睡帽，互相丟柔軟小枕頭，最後四人笑成一團。只換衣服和配件，不改臉。' },
        { short:'衝出四格大冒險', full:'四個角色先從原本四格邊界探頭，接著依序跨出原本格子進入畫面中央，互相牽手、轉圈，最後一起合照。跨格時仍需保持每個人物身份與外觀一致。' }
    ];

    const stickerVideoScenes = [
        { short:'台灣夜市', full:'台灣夜市場景：霓虹燈、夜市攤位、燈籠、珍珠奶茶與熱鬧人群，背景可以隨互動有些微動態。' },
        { short:'熱鬧廟口', full:'熱鬧廟口場景：紅燈籠、廟埕、繽紛彩旗、節慶燈光與熱鬧台灣氣氛。' },
        { short:'懷舊老街', full:'懷舊老街場景：紅磚街道、復古招牌、老房子與小吃店，帶有溫暖懷舊色調。' },
        { short:'浪漫咖啡館', full:'浪漫咖啡館場景：木桌、咖啡杯、窗邊陽光與溫暖燈光，氣氛舒適自然。' },
        { short:'櫻花花園', full:'櫻花花園場景：粉嫩櫻花、飄落花瓣、綠草地與柔和春日光線。' },
        { short:'陽光海灘', full:'陽光海灘場景：藍色海洋、沙灘、椰子樹、晴朗天空與海風吹動效果。' },
        { short:'歡樂遊樂園', full:'歡樂遊樂園場景：摩天輪、旋轉木馬、彩色氣球與繽紛燈光。' },
        { short:'夢幻童話城堡', full:'夢幻童話城堡場景：華麗城堡、閃亮星星、夢幻花園與童話光影。' },
        { short:'神祕外太空', full:'神祕外太空場景：銀河、星球、星星與漂浮光點，可加入輕微失重感。' },
        { short:'奇幻海底世界', full:'奇幻海底世界：珊瑚礁、熱帶魚、海草、彩色泡泡與柔和水下光線。' },
        { short:'繽紛生日派對', full:'繽紛生日派對：生日蛋糕、禮物盒、氣球、彩帶與熱鬧慶祝布置。' },
        { short:'巨星演唱舞台', full:'巨星演唱舞台：彩色聚光燈、舞台、閃亮布幕與演唱會燈光效果。' },
        { short:'魔法森林', full:'魔法森林場景：巨大香菇、螢火蟲、發光花朵與奇幻森林光影。' },
        { short:'浪漫雪國', full:'浪漫雪國場景：小木屋、飄雪、雪人與暖黃色燈光，冷暖反差明顯。' },
        { short:'彩虹雲朵王國', full:'彩虹雲朵王國：七彩彩虹、棉花糖雲朵、夢幻天空與柔軟漂浮感。' },
        { short:'忙碌辦公室', full:'忙碌辦公室：電腦、書桌、文件、辦公室窗景與有趣的職場節奏。' },
        { short:'復古火車旅行', full:'復古火車旅行：懷舊火車車廂、窗外移動風景與旅行氣氛。' },
        { short:'電影攝影棚', full:'電影攝影棚：攝影燈、布幕、道具、攝影機與場記板，像正在拍片。' },
        { short:'星空露營地', full:'星空露營地：帳篷、星空、營火與遠山，帶有溫暖戶外氣氛。' },
        { short:'夢幻糖果樂園', full:'夢幻糖果樂園：糖果屋、棒棒糖、巧克力河與各式甜點裝飾。' }
    ];

    const stickerVideoMoods = [
        { short:'台式綜藝搞笑', full:'台式綜藝搞笑氣氛：滑稽鼓點、彈跳音效、突然定格、誇張反應，動作節奏活潑又好笑。' },
        { short:'八點檔戲劇', full:'八點檔戲劇氣氛：戲劇弦樂、震驚音效、慢動作、快速轉頭、強烈眼神與誇張停頓。' },
        { short:'溫馨感動', full:'溫馨感動氣氛：輕柔鋼琴、溫暖光線、輕緩柔和的動作，但仍保留角色本身可愛互動。' },
        { short:'歡樂迪斯可', full:'歡樂迪斯可氣氛：復古舞曲節奏、彩色燈光、搖擺動作與派對感。' },
        { short:'復古電玩', full:'復古電玩氣氛：8-bit 電子音、跳躍聲、像素特效與明快遊戲節奏。' },
        { short:'懸疑偵探', full:'懸疑偵探氣氛：神祕撥弦聲、偷看動作、戲劇性停頓與若有所思的節奏。' },
        { short:'卡通馬戲團', full:'卡通馬戲團氣氛：滑稽銅管樂、快速追逐感、誇張彈跳與卡通音效。' },
        { short:'熱血英雄', full:'熱血英雄氣氛：磅礡鼓點、管弦樂、英勇定格、披風感與耀眼光芒。' },
        { short:'浪漫爵士', full:'浪漫爵士氣氛：輕快爵士樂、柔和燈光、優雅擺動與輕鬆節奏。' },
        { short:'活力搖滾', full:'活力搖滾氣氛：鼓聲、電吉他、快速動作與帥氣節奏。' },
        { short:'熱情探戈', full:'熱情探戈氣氛：鮮明探戈節拍、華麗轉身、戲劇性舞步與強烈停頓。' },
        { short:'慵懶波薩諾瓦', full:'慵懶波薩諾瓦氣氛：柔和吉他、悠閒步調、暖色系光線與舒服搖擺。' },
        { short:'歡樂拉丁舞', full:'歡樂拉丁舞氣氛：熱情打擊樂、活潑律動、彩色燈光與充滿生命力的動作。' },
        { short:'童趣卡哇伊', full:'童趣卡哇伊氣氛：俏皮木琴、鈴聲、小跳步、可愛音效與粉嫩明亮光線。' },
        { short:'熱鬧廟會', full:'熱鬧廟會氣氛：台式鼓樂、鑼聲、熱鬧節慶節奏與鮮明燈光。' },
        { short:'夢幻搖籃曲', full:'夢幻搖籃曲氣氛：柔和音樂盒聲、星光、緩慢柔順動作與夢境感。' },
        { short:'奇幻魔法', full:'奇幻魔法氣氛：豎琴、風鈴、閃亮粒子、夢幻光影與魔法節奏。' },
        { short:'未來科技', full:'未來科技氣氛：電子合成音、科技光效、俐落節奏與未來感動作。' },
        { short:'輕快鄉村', full:'輕快鄉村氣氛：木吉他、口琴、輕鬆搖擺與俏皮步伐。' },
        { short:'聖誕歡樂', full:'聖誕歡樂氣氛：鈴鐺、歡快節日旋律、暖色燈串、雪花與歡樂節奏。' }
    ];

    let stickerVideoState = { action:null, scene:null, mood:null };
    let stickerVideoSpinning = false;

    function buildStickerVideoPrompt() {
        if (!stickerVideoState.action || !stickerVideoState.scene || !stickerVideoState.mood) return '';

        return `請直接使用我上傳的「一張 2×2 四格貼圖圖片」作為影片的唯一角色參考，生成一支短而完整、有趣、自然的動畫影片。

【最重要：不要重新創造四個人物】

上傳圖片裡已經有四個貼圖角色／四個貼圖分身。
請先辨識左上、右上、左下、右下四格中的人物，再以這四格人物為唯一主角來源。

不要重新設計四張新臉。
不要把四個人物全部改成同一個新角色。
不要把人物數量增加或減少。
不要任意交換人物身份。

如果四格是同一個人的不同表情，就把它們視為同一人物的四個貼圖分身，但每一格仍保留原本的表情特色。
如果四格本來就是不同人物，就維持四個人的個別身份與外貌。

【人物辨識一定要保留】

請盡量維持原貼圖中的：
- 臉型與五官
- 髮型與髮色
- 膚色與年齡感
- 眼鏡、痣、鬍子等重要特徵
- 原本服裝的重要辨識元素
- 每一格原有的表情差異
- 貼圖的原始畫風與人物比例

四個角色可以動，但不能因為動畫而變成另一張臉。

如果抽到換裝類互動，只能更換服裝與適合的配件。
臉型、五官、髮型、髮色、痣與主要人物辨識特徵必須保持不變。

【本次抽籤結果】

四格互動動作：
${stickerVideoState.action.full}

背景場景：
${stickerVideoState.scene.full}

音樂與氣氛：
${stickerVideoState.mood.full}

【四個角色都必須參與】

影片不能只有一個角色在動、另外三個完全靜止。

四個角色都必須至少有一項明確表現：
- 身體動作
- 表情反應
- 眼神互動
- 道具互動
- 回應另一個角色
- 配合整體節奏

即使其中一個角色是主要動作帶領者，其他三個也要有自然反應。

【原始表情就是故事特色】

不要強迫四個角色都變成同一個表情。

如果原圖四格分別是生氣、開心、哭泣、驚訝，就保留這些不同個性，讓它們自然參與抽到的互動。

例如：
生氣的人可以不情願地參與；
開心的人可以最投入；
哭泣的人可以感動或邊哭邊參與；
驚訝的人可以被道具或其他角色嚇到。

這些差異要成為影片的笑點與特色。

【背景與空間】

請把原本單純的貼圖背景自然延伸成抽到的完整場景。
四個角色要像真的存在於同一個故事世界中。

如果互動需要跨越四格邊界，可以讓手、道具、愛心、氣球或角色自然跨格移動。
但人物身份必須始終清楚。

若抽到「衝出四格大冒險」或換裝類進階互動，可以讓四格邊界暫時被打破，角色走到同一個中央場景中互動。

【動畫節奏】

影片要有清楚的開始、互動發展與收尾。
不要只是讓四個人物原地抖動。

動作要自然、連續、有前後關係。
依照抽到的音樂氣氛控制：
- 動作速度
- 停頓
- 鏡頭節奏
- 燈光
- 特效
- 情緒張力

影片最後請有一個清楚、可愛、有趣或令人印象深刻的收尾動作。

【音樂與音效】

請加入符合抽到氣氛的背景音樂、節奏與適合的小音效。
音樂不要壓過角色互動。

如果目前使用的生成模式無法輸出音訊，仍請用動作節奏、燈光變化與視覺特效呈現相同氣氛。

【原圖文字】

如果原本貼圖內有台灣正體繁體中文字，請盡量保留原文字內容，不要亂改成其他字。
不要新增大量字幕。
不要新增簡體中文。
若文字在動畫中容易變形，寧可減少文字動畫，優先保住人物與互動品質。

【最後要求】

請直接生成影片。
不要先重新畫一張新的四格人物圖。
不要把四個人物替換成新角色。
不要先回覆腳本或解釋。

請直接讓我上傳的四格貼圖角色依照本次抽籤的：
「互動動作＋背景場景＋音樂氣氛」
自然地活起來。`;
    }

    function updateStickerVideoUI() {
        const actionEl = document.getElementById('sticker-action-result');
        const sceneEl = document.getElementById('sticker-scene-result');
        const moodEl = document.getElementById('sticker-mood-result');
        const promptEl = document.getElementById('sticker-video-prompt-preview');
        const copyBtn = document.getElementById('sticker-video-copy-btn');

        if (actionEl) actionEl.innerText = stickerVideoState.action ? stickerVideoState.action.short : '尚未抽籤';
        if (sceneEl) sceneEl.innerText = stickerVideoState.scene ? stickerVideoState.scene.short : '尚未抽籤';
        if (moodEl) moodEl.innerText = stickerVideoState.mood ? stickerVideoState.mood.short : '尚未抽籤';

        const prompt = buildStickerVideoPrompt();
        if (promptEl) promptEl.innerText = prompt || '請先完成三張抽籤。';
        if (copyBtn) copyBtn.disabled = !prompt;

        const status = document.getElementById('sticker-video-copy-status');
        if (status) status.innerText = '';
    }

    function saveStickerVideoState() {
        sessionStorage.setItem('slots_sticker_video', JSON.stringify(stickerVideoState));
    }

    function restoreStickerVideoState() {
        const raw = sessionStorage.getItem('slots_sticker_video');
        if (!raw) return;
        try {
            const saved = JSON.parse(raw);
            if (saved) {
                stickerVideoState = {
                    action: saved.action || null,
                    scene: saved.scene || null,
                    mood: saved.mood || null
                };
                updateStickerVideoUI();
            }
        } catch (_) {}
    }

    function setStickerVideoButtonsDisabled(disabled) {
        const main = document.getElementById('sticker-video-main-btn');
        if (main) main.disabled = disabled;

        document.querySelectorAll('#view-sticker-video .sticker-video-reroll')
            .forEach(btn => btn.disabled = disabled);
    }

    function spinStickerVideoAll() {
        if (stickerVideoSpinning) return;
        stickerVideoSpinning = true;
        setStickerVideoButtonsDisabled(true);

        const started = Date.now();
        const actionEl = document.getElementById('sticker-action-result');
        const sceneEl = document.getElementById('sticker-scene-result');
        const moodEl = document.getElementById('sticker-mood-result');

        const timer = setInterval(() => {
            if (actionEl) actionEl.innerText = randomTravelItem(stickerVideoActions).short;
            if (sceneEl) sceneEl.innerText = randomTravelItem(stickerVideoScenes).short;
            if (moodEl) moodEl.innerText = randomTravelItem(stickerVideoMoods).short;

            if (Date.now() - started >= 1500) {
                clearInterval(timer);

                stickerVideoState = {
                    action: randomTravelItem(stickerVideoActions),
                    scene: randomTravelItem(stickerVideoScenes),
                    mood: randomTravelItem(stickerVideoMoods)
                };

                saveStickerVideoState();
                updateStickerVideoUI();
                stickerVideoSpinning = false;
                setStickerVideoButtonsDisabled(false);
            }
        }, 85);
    }

    function rerollStickerVideo(type) {
        if (stickerVideoSpinning) return;

        const map = {
            action: { list: stickerVideoActions, id: 'sticker-action-result' },
            scene:  { list: stickerVideoScenes,  id: 'sticker-scene-result' },
            mood:   { list: stickerVideoMoods,   id: 'sticker-mood-result' }
        };

        const item = map[type];
        if (!item) return;

        stickerVideoSpinning = true;
        setStickerVideoButtonsDisabled(true);

        const el = document.getElementById(item.id);
        const started = Date.now();

        const timer = setInterval(() => {
            if (el) el.innerText = randomTravelItem(item.list).short;

            if (Date.now() - started >= 900) {
                clearInterval(timer);
                stickerVideoState[type] = randomTravelItem(item.list);

                saveStickerVideoState();
                updateStickerVideoUI();
                stickerVideoSpinning = false;
                setStickerVideoButtonsDisabled(false);
            }
        }, 80);
    }

    async function copyStickerVideoPrompt() {
        const prompt = buildStickerVideoPrompt();
        const status = document.getElementById('sticker-video-copy-status');

        if (!prompt) {
            if (status) status.innerText = '請先完成三張抽籤。';
            return;
        }

        let copied = false;

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(prompt);
                copied = true;
            }
        } catch (_) {}

        if (!copied) {
            const textarea = document.createElement('textarea');
            textarea.value = prompt;
            textarea.setAttribute('readonly', '');
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            try {
                copied = document.execCommand('copy');
            } catch (_) {
                copied = false;
            }
            textarea.remove();
        }

        if (status) {
            status.innerText = copied
                ? '複製成功！上傳四格貼圖後貼上指令。'
                : '複製失敗，請展開完整指令後手動複製。';
        }
    }

    const slotData = [
        ['狗', '貓', '企鵝', '獅子', '老虎', '熊貓', '無尾熊', '兔子', '狐狸', '刺蝟', '海豚', '海龜', '柴犬', '柯基', '貓頭鷹', '倉鼠', '松鼠', '水豚', '鸚鵡', '變色龍', '斑馬', '長頸鹿', '大象', '犀牛', '河馬', '袋鼠', '猴子', '樹懶', '羊駝', '海豹'],
        ['巴黎鐵塔', '外太空', '海底世界', '魔法森林', '沙漠綠洲', '雪山頂', '火山', '遊樂園', '馬戲團', '城堡', '賽博龐克城市', '未來太空站', '糖果屋', '恐龍世界', '荒島', '咖啡廳', '圖書館', '博物館', '溫泉', '滑雪場', '夜市', '演唱會', '電影院', '健身房', '游泳池', '學校教室', '實驗室', '畫室', '廚房', '浴室'],
        ['戴墨鏡', '拿著珍奶', '穿西裝', '戴皇冠', '拿著光劍', '騎掃帚', '彈吉他', '打爵士鼓', '拿著麥克風', '穿著太空衣', '戴著魔法帽', '拿著魔杖', '吃披薩', '喝咖啡', '看書', '打電腦', '騎腳踏車', '開跑車', '坐熱氣球', '拿放大鏡', '帶著相機', '畫畫', '煮菜', '戴耳機', '拿氣球', '穿超人披風', '戴派對帽', '拿滑板', '抱泰迪熊', '拿雨傘'],
        ['水彩畫', '油畫', '素描', '像素風', '賽博龐克', '蒸氣龐克', '迪士尼動畫', '吉卜力風格', '浮世繪', '水墨畫', '剪紙藝術', '黏土動畫', '3D渲染', '霓虹燈風格', '普普藝術', '印象派', '超現實主義', '哥德風格', '塗鴉風格', '幾何風格', '馬賽克', '彩繪玻璃', '粉彩畫', '色鉛筆', '馬克筆', '黑白照片', '復古底片', '拍立得', '魚眼透視', '微縮模型']
    ];
    let slotSpinning = false;
    function spinSlot() {
        if(slotSpinning) return;
        slotSpinning = true;
        let count = 0;
        const interval = setInterval(() => {
            for(let i=1; i<=4; i++) {
                document.getElementById(`slot-` + i).innerText = slotData[i-1][Math.floor(Math.random()*slotData[i-1].length)];
            }
            count++;
            if (count > 15) {
                clearInterval(interval);
                slotSpinning = false;
                
                const s1 = document.getElementById('slot-1').innerText;
                const s2 = document.getElementById('slot-2').innerText;
                const s3 = document.getElementById('slot-3').innerText;
                const s4 = document.getElementById('slot-4').innerText;

                document.getElementById('p9202-animal').innerText = s1;
                document.getElementById('p9202-location').innerText = s2;
                document.getElementById('p9202-item').innerText = s3;
                document.getElementById('p9202-style').innerText = s4;

                saveSlots('slots_9202', {s1:s1, s2:s2, s3:s3, s4:s4});
                syncDropdownValuesAfterSpin();
            }
        }, 100);
    }

    const slotData9104 = [
        ['懷錶', '古董相機', '魔法書', '留聲機', '水晶球', '望遠鏡', '寶劍', '王冠', '豎琴', '小提琴', '舊信件', '玫瑰花', '懷舊收音機', '咖啡杯', '沙漏', '羅盤', '帆船模型', '鳥籠', '萬花筒', '舊皮箱', '煙斗', '檯燈', '羽毛筆', '墨水瓶', '放大鏡', '陶瓷娃娃', '旋轉木馬', '音樂盒', '懷舊腳踏車', '古董電話', '舊打字機', '煤油燈', '懷舊電風扇', '地球儀', '古典茶壺'],
        ['古老城堡', '迷霧森林', '荒廢修道院', '漂浮島嶼', '海底遺跡', '天空之城', '神秘洞穴', '忘憂谷', '幽暗峽谷', '繁華夜市', '霓虹街道', '星際太空站', '月球表面', '火星基地', '精靈村莊', '巨龍巢穴', '魔法學院', '霍格華茲', '威尼斯水都', '巴黎鐵塔', '倫敦大橋', '紐約街頭', '京都運河', '羅馬競技場', '埃及金字塔', '萬里長城', '撒哈拉沙漠', '極地雪山', '熱帶雨林', '秘密花園', '空中花園', '地下迷宮', '廢棄樂園', '水上人家', '漂浮圖書館'],
        ['魔法師', '騎士', '精靈', '矮人', '吸血鬼', '狼人', '美人魚', '航海家', '海盜', '尋寶獵人', '鍊金術士', '占星師', '國王', '女王', '公主', '王子', '流浪漢', '吟遊詩人', '刺客', '忍者', '武士', '藝伎', '探險家', '宇航員', '外星人', '機器人', '生化人', '偵探', '怪盜', '貴族', '女巫', '妖精', '發明家', '時光旅人', '神槍手'],
        ['浮世繪', '水墨畫', '文藝復興', '巴洛克', '洛可可', '新古典主義', '浪漫主義', '印象派', '後印象派', '野獸派', '立體派', '表現主義', '抽象表現', '達達主義', '超現實主義', '普普藝術', '極簡主義', '歐普藝術', '裝飾藝術', '拜占庭', '哥德式', '點描派', '未來主義', '構成主義', '寫實主義', '象徵主義', '新藝術', '賽博龐克', '蒸氣龐克', '像素藝術', 'Low Poly', '3D渲染', '街頭塗鴉', '版畫', '剪紙藝術', '彩繪玻璃']
    ];
    let slotSpinning9104 = false;
    function spinSlot9104() {
        if(slotSpinning9104) return;
        slotSpinning9104 = true;
        let count = 0;
        const interval = setInterval(() => {
            for(let i=1; i<=4; i++) {
                document.getElementById(`slot-9104-` + i).innerText = slotData9104[i-1][Math.floor(Math.random()*slotData9104[i-1].length)];
            }
            count++;
            if (count > 15) {
                clearInterval(interval);
                slotSpinning9104 = false;

                const s1 = document.getElementById('slot-9104-1').innerText;
                const s2 = document.getElementById('slot-9104-2').innerText;
                const s3 = document.getElementById('slot-9104-3').innerText;
                const s4 = document.getElementById('slot-9104-4').innerText;

                document.getElementById('p9104-item').innerText = s1;
                document.getElementById('p9104-location').innerText = s2;
                document.getElementById('p9104-person').innerText = s3;
                document.getElementById('p9104-style').innerText = s4;

                saveSlots('slots_9104', {s1:s1, s2:s2, s3:s3, s4:s4});
                syncDropdownValuesAfterSpin();
            }
        }, 100);
    }

    const slotData9106 = [
        ['科技公司', '手搖飲店', '咖啡廳', '健身房', '汽車廠', '航空公司', '生技公司', '連鎖速食', '精品服飾', '化妝品廠', '旅行社', '主題樂園', '寵物美容', '補習班', '室內設計', '房仲業', '保險公司', '銀行', '出版社', '家具店', '玩具廠', '婚紗攝影', '美容院', '牙醫診所', '手遊公司', '音樂工作室', '電影公司', '農業生技', '水族館', '滑雪場', '百貨公司', '書店', '博物館'],
        ['智慧型手機', '飛行背包', '記憶吐司', '自動洗澡機', '萬能球鞋', '時光機', '任意門', '讀心耳機', '漂浮滑板', '能量飲料', '神奇香水', '全息投影手錶', '會飛的汽車', '自動煮飯機器人', '心想事成筆', '翻譯眼鏡', '透明雨傘', '防彈西裝', '自動寫作業機', '會說話的帽子', '魔法帳篷', '超級跑車', '智慧戒指', '隱形眼鏡', '翻譯藥丸', '自動導航行李箱', '催眠懷錶', '萬能遙控器', '無重力沙發', '縮小燈'],
        ['上班族', '學生', '家庭主婦', '外星人', '超級英雄', '魔法師', '怪獸', '恐龍', '吸血鬼', '狼人', '聖誕老人', '精靈', '機器人', '忍者', '武士', '太空人', '海盜', '國王', '公主', '偵探', '怪盜', '發明家', '幽靈', '木乃伊', '法老王', '科學家', '運動員', '歌手', '廚師', '飛行員'],
        ['賽博龐克', '水彩畫', '油畫', '3D渲染', '復古美式漫畫', '浮世繪', '極簡風', '普普藝術', '像素風', '哥德風', '蒸氣龐克', '童話繪本', '日本動漫', '黑白素描', '電影海報', '報紙廣告', '霓虹燈風格', '超現實主義', '野獸派', '立體派', '新藝術', '塗鴉風格', '黏土動畫', '剪紙藝術', '彩色玻璃', '馬賽克', '粉彩畫', '底片相機', '拍立得', '雜誌封面']
    ];
    let slotSpinning9106 = false;
    function spinSlot9106() {
        if(slotSpinning9106) return;
        slotSpinning9106 = true;
        let count = 0;
        const interval = setInterval(() => {
            for(let i=1; i<=4; i++) {
                document.getElementById(`slot-9106-` + i).innerText = slotData9106[i-1][Math.floor(Math.random()*slotData9106[i-1].length)];
            }
            count++;
            if (count > 15) {
                clearInterval(interval);
                slotSpinning9106 = false;
                
                const s1 = document.getElementById('slot-9106-1').innerText;
                const s2 = document.getElementById('slot-9106-2').innerText;
                const s3 = document.getElementById('slot-9106-3').innerText;
                const s4 = document.getElementById('slot-9106-4').innerText;

                document.getElementById('p9106-industry').innerText = s1;
                document.getElementById('p9106-product').innerText = s2;
                document.getElementById('p9106-person').innerText = s3;
                document.getElementById('p9106-style').innerText = s4;

                saveSlots('slots_9106', {s1:s1, s2:s2, s3:s3, s4:s4});
                syncDropdownValuesAfterSpin();
            }
        }, 100);
    }

    function updateArchiveDropdowns() {
        const dist = document.getElementById('archive-district').value;
        const neighSelect = document.getElementById('archive-neighborhood');
        neighSelect.innerHTML = '';
        if (DISTRICT_DATA[dist]) {
            DISTRICT_DATA[dist].forEach(n => { neighSelect.innerHTML += `<option value="` + n + `">` + n + `</option>`; });
        }
    }

    function scrollToTopForce() {
        if ('scrollRestoration' in history) {
            history.scrollRestoration = 'manual';
        }
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        if (document.documentElement) document.documentElement.scrollTop = 0;
        if (document.body) document.body.scrollTop = 0;
    }

    function switchView(viewId) {
        document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active-view'));
        const targetView = document.getElementById(viewId);
        if (targetView) targetView.classList.add('active-view');

        const isHome = viewId === 'view-upload';

        const teacherSwitchBtn = document.getElementById('teacher-switch-btn');
        if (teacherSwitchBtn) {
            teacherSwitchBtn.style.display = isHome ? 'block' : 'none';
        }

        const appToolbar = document.getElementById('app-download-toolbar');
        if (appToolbar) {
            appToolbar.style.display = isHome ? 'flex' : 'none';
        }

        scrollToTopForce();
        setTimeout(scrollToTopForce, 40);
        setTimeout(scrollToTopForce, 150);
        setTimeout(scrollToTopForce, 300);
    }

    function promptAdmin() {
        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            const u = firebase.auth().currentUser;
            if (u && ['jktai123@gmail.com'].includes((u.email || '').toLowerCase())) {
                adminKey = 'google-auth';
                switchView('view-admin');
                loadAdminPhotos();
                return;
            }
            const statusEl = document.getElementById('adminAuthStatus');
            const logoutBtn = document.getElementById('adminLogoutBtn');
            if (statusEl) statusEl.textContent = u ? `目前登入：${u.email}（非老師帳號）` : '請使用授權的老師 Google 帳號登入後管理班級照片。';
            if (logoutBtn) logoutBtn.style.display = u ? 'block' : 'none';
        }
        document.getElementById('modal-overlay').style.display = 'block';
        document.getElementById('admin-login-modal').style.display = 'block';
    }

    function closeAdminLogin() {
        document.getElementById('admin-login-modal').style.display = 'none';
        const pwdEl = document.getElementById('adminPwdInput');
        if (pwdEl) pwdEl.value = '';
        if (document.getElementById('app-download-modal').style.display === 'none') {
            document.getElementById('modal-overlay').style.display = 'none';
        }
    }

    async function logoutAdminAuth() {
        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            await firebase.auth().signOut();
        }
        adminKey = '';
        closeAdminLogin();
    }

    function openAppModal(appName) {
        document.getElementById('modal-overlay').style.display = 'block';
        document.getElementById('app-download-modal').style.display = 'block';
        document.getElementById('app-modal-title').innerText = "下載 " + appName;

        const appleBtn = document.getElementById('app-link-apple');
        const androidBtn = document.getElementById('app-link-android');

        if (appName === 'ChatGPT') {
            appleBtn.href = 'https://apps.apple.com/us/app/chatgpt/id6448311069';
            androidBtn.href = 'https://play.google.com/store/apps/details?id=com.openai.chatgpt&hl=zh_TW';
        } else if (appName === 'Gemini') {
            appleBtn.href = 'https://apps.apple.com/us/app/google-gemini/id6477489729';
            androidBtn.href = 'https://play.google.com/store/apps/details?id=com.google.android.apps.bard&hl=zh_TW';
        } else if (appName === 'CapCut') {
            appleBtn.href = 'https://apps.apple.com/us/app/capcut-photo-video-editor/id1500855883';
            androidBtn.href = 'https://play.google.com/store/apps/details?id=com.lemon.lvoverseas&hl=zh_TW';
        } else if (appName === 'LINE拍貼') {
            appleBtn.href = 'https://apps.apple.com/tw/app/line拍貼/id1239684967';
            androidBtn.href = 'https://play.google.com/store/apps/details?id=com.linecorp.usersticker&hl=zh_TW';
        } else if (appName === 'Google Flow') {
            appleBtn.href = 'https://apps.apple.com/tw/app/google-flow/id6751294549';
            androidBtn.href = 'https://play.google.com/store/apps/details?id=com.google.android.apps.labs.whisk&hl=zh_TW';
        }
    }

    function closeAppModal() {
        document.getElementById('app-download-modal').style.display = 'none';
        if (document.getElementById('admin-login-modal').style.display === 'none') {
            document.getElementById('modal-overlay').style.display = 'none';
        }
    }

    async function submitAdminLogin() {
        if (typeof firebase === 'undefined' || !firebase.apps.length) {
            return alert('Firebase SDK 尚未載入，請重新整理頁面');
        }
        try {
            const auth = firebase.auth();
            const res = await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
            const email = (res.user && res.user.email || '').toLowerCase();
            if (!['jktai123@gmail.com'].includes(email)) {
                await auth.signOut();
                return alert('此帳號無老師管理權限：' + email);
            }
            adminKey = 'google-auth';
            closeAdminLogin();
            switchView('view-admin');
            loadAdminPhotos();
        } catch (e) {
            alert('Google 登入失敗：' + (e && e.message ? e.message : e));
        }
    }

    function loadImageFromSelectedFile(file) {
        return new Promise((resolve, reject) => {
            const URLApi = window.URL || window.webkitURL;

            // 優先使用 Blob URL，不依賴 FileReader。
            if (URLApi && typeof URLApi.createObjectURL === 'function') {
                let objectUrl = null;
                try {
                    objectUrl = URLApi.createObjectURL(file);
                    const img = new Image();

                    img.onload = () => {
                        try { URLApi.revokeObjectURL(objectUrl); } catch (_) {}
                        resolve(img);
                    };

                    img.onerror = () => {
                        try { URLApi.revokeObjectURL(objectUrl); } catch (_) {}
                        reject(new Error('IMAGE_DECODE_FAILED'));
                    };

                    img.src = objectUrl;
                    return;
                } catch (_) {
                    if (objectUrl) {
                        try { URLApi.revokeObjectURL(objectUrl); } catch (_) {}
                    }
                }
            }

            // 舊瀏覽器備援；iPhone 封閉模式可能會刻意停用 FileReader。
            if (typeof FileReader !== 'undefined') {
                try {
                    const reader = new FileReader();
                    reader.onerror = () => reject(new Error('IMAGE_READ_FAILED'));
                    reader.onload = (e) => {
                        const img = new Image();
                        img.onerror = () => reject(new Error('IMAGE_DECODE_FAILED'));
                        img.onload = () => resolve(img);
                        img.src = e.target.result;
                    };
                    reader.readAsDataURL(file);
                    return;
                } catch (_) {}
            }

            reject(new Error('FILE_API_RESTRICTED'));
        });
    }

    function renderCompressedImage(img, width, height, quality) {
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(width));
        canvas.height = Math.max(1, Math.round(height));

        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('CANVAS_FAILED');

        // PNG / WebP 若有透明區，轉 JPEG 時以白色墊底，避免黑底。
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const result = canvas.toDataURL('image/jpeg', quality);
        if (!result || result === 'data:,' || result.length < 100) {
            throw new Error('IMAGE_COMPRESS_FAILED');
        }
        return result;
    }

    async function compressImage(file) {
        let img;
        try {
            img = await loadImageFromSelectedFile(file);
        } catch (err) {
            throw err;
        }

        const sourceW = img.naturalWidth || img.width;
        const sourceH = img.naturalHeight || img.height;
        if (!sourceW || !sourceH) throw new Error('IMAGE_DECODE_FAILED');

        // 同時限制「最長邊」與「總像素」。
        // 舊版只限制寬度，某些很高的 Android 圖片可能寬度不大但高度非常長。
        const maxSide = 1150;
        const maxPixels = 1100000;

        let scale = Math.min(
            1,
            maxSide / Math.max(sourceW, sourceH),
            Math.sqrt(maxPixels / (sourceW * sourceH))
        );

        let width = Math.max(1, Math.round(sourceW * scale));
        let height = Math.max(1, Math.round(sourceH * scale));
        let quality = 0.74;

        // Worker 目前會擋約 1.5M 字元的 Base64；
        // 這裡主動壓到 1.32M 以下，留足 JSON / D1 安全空間。
        const targetLength = 680000;

        let result = renderCompressedImage(img, width, height, quality);

        for (let attempt = 0; result.length > targetLength && attempt < 7; attempt++) {
            quality = Math.max(0.46, quality - 0.07);

            // 前兩次先降 JPEG 品質，之後再同步縮尺寸。
            if (attempt >= 1) {
                width = Math.max(480, Math.round(width * 0.86));
                height = Math.max(480, Math.round(height * 0.86));
            }

            result = renderCompressedImage(img, width, height, quality);
        }

        if (result.length > 780000) {
            // 最後保底再縮一次，不直接叫學生自己截圖。
            width = Math.max(420, Math.round(width * 0.75));
            height = Math.max(420, Math.round(height * 0.75));
            result = renderCompressedImage(img, width, height, 0.44);
        }

        if (result.length > 780000) {
            throw new Error('IMAGE_TOO_LARGE_AFTER_COMPRESS');
        }

        return result;
    }

    async function uploadPhoto(isPet = false, nameId = 'studentName', inputId = 'photoInput', btnId = 'submitBtn') {
        let name = document.getElementById(nameId).value.trim();
        const inputEl = document.getElementById(inputId);
        const file = (inputEl && inputEl.files && inputEl.files[0]) || (window.__PASTE_FILES && window.__PASTE_FILES[inputId]);

        if (!file) return alert('請先選擇一張照片，或點「📋 貼上剪貼簿圖片」！');

        const imageNameOk = /\.(jpe?g|png|gif|webp|heic|heif)$/i.test(file.name || '');
        const imageTypeOk = !file.type || file.type.startsWith('image/');
        if (!imageTypeOk && !imageNameOk) return alert('僅支援照片上傳喔！');

        if (!name || name === '匿名') name = getDefaultSystemUserName();
        syncStudentNameFields(name);

        const noteEl = nameId === 'studentName' ? document.getElementById('studentNote') : null;
        const customNote = noteEl ? noteEl.value.trim() : '';

        const btn = document.getElementById(btnId);
        const originalBtnText = btn.innerText;
        btn.innerText = '處理中...請稍候';
        btn.disabled = true;

        if (isPet) {
            if (nameId === 'petStudentName') {
                currentPetPrompt = document.getElementById('prompt-9202').innerText;
            } else if (nameId === 'artStudentName') {
                currentPetPrompt = document.getElementById('prompt-9104').innerText;
            } else if (nameId === 'adStudentName') {
                currentPetPrompt = document.getElementById('prompt-9106').innerText;
            } else if (nameId === 'travelStudentName') {
                currentPetPrompt = buildTravelShortSummary();
            } else if (nameId === 'figurineStudentName') {
                currentPetPrompt = buildFigurineShortSummary();
            }
        }

        try {
            btn.innerText = '圖片處理中...';
            const base64 = await compressImage(file);

            btn.innerText = '上傳中...';

            let res;
            try {
                res = await apiFetch('/api/upload', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        studentName: name,
                        photoBase64: base64,
                        isPet: isPet,
                        promptText: customNote || (isPet ? currentPetPrompt : null)
                    })
                });
            } catch (networkError) {
                throw new Error('UPLOAD_CONNECTION_FAILED');
            }

            const responseText = await res.text();
            let data = null;
            try {
                data = responseText ? JSON.parse(responseText) : null;
            } catch (_) {
                // Cloudflare/伺服器若暫時回傳 HTML 錯誤頁，不再誤判成「沒有網路」。
                if (res.status >= 500) throw new Error('SERVER_TEMPORARY_ERROR');
                throw new Error('SERVER_RESPONSE_INVALID');
            }

            if (!res.ok) {
                if (res.status >= 500) throw new Error('SERVER_TEMPORARY_ERROR');
                throw new Error(data?.message || ('HTTP_' + res.status));
            }

            if (data && data.success) {
                alert('上傳成功！');
                document.getElementById(inputId).value = '';
                if (noteEl) noteEl.value = '';
                if (typeof clearClipboardPreview === 'function') clearClipboardPreview(inputId);

                if (isPet) currentPetPrompt = '';

                switchView('view-wall');
                loadPhotoWall();
            } else {
                alert('上傳失敗：' + (data?.message || '伺服器沒有完成寫入，請再試一次。'));
            }
        } catch (error) {
            const code = error?.message || '';

            if (code === 'FILE_API_RESTRICTED') {
                alert('這支手機的瀏覽器限制了照片讀取功能。\n\n如果是 iPhone，請檢查是否開啟「封閉模式（Lockdown Mode）」。可在 Safari 的「網站設定」中，只對這個網站關閉封閉模式後重新整理，再上傳照片。');
            } else if (code === 'IMAGE_READ_FAILED' || code === 'IMAGE_DECODE_FAILED' || code === 'IMAGE_COMPRESS_FAILED' || code === 'CANVAS_FAILED') {
                alert('這張圖片在手機上無法正常處理。請重新選一次照片；若是 HEIC/特殊格式仍失敗，可先截圖後再上傳。');
            } else if (code === 'IMAGE_TOO_LARGE_AFTER_COMPRESS' || code === 'IMAGE_TOO_LARGE') {
                alert('這張圖片非常大，系統已自動縮圖但仍超過資料庫限制。請先截圖後再上傳。');
            } else if (code === 'UPLOAD_CONNECTION_FAILED') {
                alert('上傳連線中斷。手機雖然有連上網路，但上傳途中可能不穩定，請保留這張照片並再按一次上傳。');
            } else if (code === 'SERVER_TEMPORARY_ERROR') {
                alert('網站伺服器暫時忙碌，可能同時有多人上傳。請等幾秒後再按一次上傳。');
            } else if (code === 'SERVER_RESPONSE_INVALID') {
                alert('網站收到異常回應，請等幾秒再試一次。如果持續發生請告訴老師。');
            } else {
                alert('上傳失敗：' + (code || '未知錯誤') + '。請再試一次。');
            }
        } finally {
            btn.innerText = originalBtnText;
            btn.disabled = false;
        }
    }

    async function adminUploadPhoto() {
        let name = document.getElementById('adminStudentName').value.trim();
        const adminInputEl = document.getElementById('adminPhotoInput');
        const file = (adminInputEl && adminInputEl.files && adminInputEl.files[0]) || (window.__PASTE_FILES && window.__PASTE_FILES['adminPhotoInput']);
        if (!file) return alert('⚠️ 請先選擇一張照片或從剪貼簿貼上！');
        if (!file.type.startsWith('image/')) return alert('僅支援照片上傳！');
        if (!name || name === '匿名') name = getDefaultSystemUserName();

        try {
            const base64 = await compressImage(file);
            const res = await apiFetch('/api/upload', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ studentName: name, photoBase64: base64, isPet: false })
            });
            const data = await res.json();
            if (data.success) {
                alert('🎉 代傳成功！');
                document.getElementById('adminPhotoInput').value = '';
                if (typeof clearClipboardPreview === 'function') clearClipboardPreview('adminPhotoInput');
                document.getElementById('adminStudentName').value = '';
                loadAdminPhotos(); 
            } else { alert('❌ 上傳失敗：' + (data.message || '未知錯誤')); }
        } catch (error) { alert('❌ 發生錯誤！'); }
    }

    async function uploadClassPhotos() {
        const classInputEl = document.getElementById('classPhotoInput');
        let files = classInputEl && classInputEl.files && classInputEl.files.length > 0
            ? Array.from(classInputEl.files)
            : (window.__PASTE_FILES && window.__PASTE_FILES['classPhotoInput'] ? [window.__PASTE_FILES['classPhotoInput']] : []);
        if (files.length === 0) return alert('請先選擇照片或從剪貼簿貼上！');
        if (files.length > 3) return alert('⚠️ 最多只能上傳 3 張照片！');

        const btn = document.getElementById('uploadClassBtn');
        btn.innerText = '處理中...'; btn.disabled = true;

        try {
            const base64Photos =[];
            for (let file of files) { if (file.type.startsWith('image/')) base64Photos.push(await compressImage(file)); }
            const res = await apiFetch('/api/upload-class', {
                method: 'POST', headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ password: adminKey, photos: base64Photos })
            });
            const data = await res.json();
            if (data.success) {
                alert('📸 課堂花絮上傳成功！');
                document.getElementById('classPhotoInput').value = '';
                if (typeof clearClipboardPreview === 'function') clearClipboardPreview('classPhotoInput');
                loadAdminPhotos(); 
            } else { alert('上傳失敗：' + data.message); }
        } catch(e) { alert('網路發生錯誤！'); } 
        finally { btn.innerText = '確認上傳花絮'; btn.disabled = false; }
    }

    async function loadAdminPhotos() {
        try {
            const res = await apiFetch('/api/photos?t=' + new Date().getTime());
            const data = await res.json();
            const grid = document.getElementById('admin-photo-grid');
            grid.innerHTML = '';
            
            if(!data.photos || data.photos.length === 0) {
                grid.innerHTML = '<p style="color:#888; grid-column: 1 / -1; text-align:center;">目前沒有任何照片</p>';
                return;
            }
            data.photos.forEach(photo => {
                const div = document.createElement('div');
                div.style.position = 'relative';
                const imgSrc = apiUrl('/api/image?id=' + photo.id);
                const badge = photo.is_class_photo ? `(花絮)` : (photo.is_ai_pet ? `(AI創作)` : '');
                div.innerHTML = `
                    <img src="` + imgSrc + `" style="width:100%; height:70px; object-fit:cover; background:#eee; border-radius:5px; border: 1px solid #ddd;">
                    <p style="margin:2px 0; font-size:12px; text-align:center; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">` + photo.student_name + ` ` + badge + `</p>
                    <button onclick="deletePhoto(` + photo.id + `)" style="position:absolute; top:-5px; right:-5px; background:#d9534f; color:white; border:none; border-radius:50%; width:22px; height:22px; cursor:pointer; font-size:12px; padding:0; line-height:22px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">×</button>
                `;
                grid.appendChild(div);
            });
        } catch(e) { console.error('後台照片載入失敗', e); }
    }

    async function deletePhoto(id) {
        if(!confirm('確定要刪除這張照片嗎？')) return;
        try {
            const res = await apiFetch('/api/delete-photo', {
                method: 'POST', headers: {'Content-Type':'application/json'},
                body: JSON.stringify({ password: adminKey, photoId: id })
            });
            const data = await res.json();
            if(data.success) loadAdminPhotos(); 
        } catch(e) {}
    }

    function renderPhotoCard(photo, isVotingActive, hasVoted) {
        const div = document.createElement('div');
        div.className = 'photo-card';
        if (selectedVoteIds.includes(photo.id) || selectedPetVoteId === photo.id) div.classList.add('selected');

        const imgSrc = apiUrl('/api/image?id=' + photo.id);
        let badge = '';
        if (photo.is_class_photo) badge = `<span style="position:absolute; top:5px; left:5px; background:#1565C0; color:white; font-size:12px; padding:3px 8px; border-radius:5px; z-index:10; font-weight:bold;">📸 花絮</span>`;
        else if (photo.is_ai_pet) badge = `<span style="position:absolute; top:5px; left:5px; background:#9c27b0; color:white; font-size:12px; padding:3px 8px; border-radius:5px; z-index:10; font-weight:bold;">✨ AI 創作</span>`;
        
        let promptHtml = '';
        if (photo.prompt_text) {
            promptHtml = `<p style="font-size:11px; color:#555; background:#f3e5f5; border-radius:4px; padding:4px; margin: 4px 0 0 0; line-height:1.3; font-weight:normal; border: 1px solid #e1bee7; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">📜 ` + photo.prompt_text + `</p>`;
        }

        div.innerHTML = badge + `<img src="` + imgSrc + `"><p>` + photo.student_name + `</p>` + promptHtml;
        
        div.onclick = () => {
            if (isVotingActive && !photo.is_class_photo) {
                if (hasVoted) return alert('你已經投過票囉！請耐心等候開獎。');
                
                if (photo.is_ai_pet) {
                    if (selectedPetVoteId === photo.id) {
                        selectedPetVoteId = null;
                        div.classList.remove('selected');
                    } else {
                        if (selectedPetVoteId !== null) return alert('AI 創作區最多只能投 1 票喔！');
                        selectedPetVoteId = photo.id;
                        div.classList.add('selected');
                    }
                } else {
                    if (selectedVoteIds.includes(photo.id)) {
                        selectedVoteIds = selectedVoteIds.filter(id => id !== photo.id);
                        div.classList.remove('selected');
                    } else {
                        if (selectedVoteIds.length >= 3) return alert('一般作品最多只能投 3 票喔！');
                        selectedVoteIds.push(photo.id);
                        div.classList.add('selected');
                    }
                }
                updateVoteBtnText();
            } else { openPhotoViewer(photo.id); }
        };
        return div;
    }

    function updateVoteBtnText() {
        const btn = document.getElementById('floating-vote-btn');
        let petText = selectedPetVoteId ? 1 : 0;
        btn.innerText = "確認投票 (一般: " + selectedVoteIds.length + "/3, AI創作: " + petText + "/1)";
    }

    async function loadPhotoWall() {
        try {
            const res = await apiFetch('/api/photos?t=' + new Date().getTime());
            const data = await res.json();
            currentGalleryItems = Array.isArray(data.photos) ? data.photos.slice() : [];
            
            isVotingActive = data.votingActive;
            updateHomeVoteCTA(isVotingActive);
            if (!isVotingActive) {
                localStorage.removeItem('hasVoted');
                selectedVoteIds = []; selectedPetVoteId = null;
            }
            document.getElementById('vote-status-text').innerText = isVotingActive ? "(🔥 投票進行中)" : "(🔒 投票未開放)";
            
            const btn = document.getElementById('floating-vote-btn');
            const hasVoted = localStorage.getItem('hasVoted');
            if (isVotingActive && !hasVoted) btn.style.display = 'block';
            else btn.style.display = 'none';
            updateVoteBtnText();

            const gridNormal = document.getElementById('photo-grid-normal');
            const gridPet = document.getElementById('photo-grid-pet');
            gridNormal.innerHTML = ''; gridPet.innerHTML = '';

            let hasPets = false; let hasNormal = false;

            data.photos.forEach(photo => {
                const card = renderPhotoCard(photo, isVotingActive, hasVoted);
                if (photo.is_ai_pet) { hasPets = true; gridPet.appendChild(card); } 
                else { hasNormal = true; gridNormal.appendChild(card); }
            });

            document.getElementById('wall-pet-title').style.display = hasPets ? 'block' : 'none';
            document.getElementById('wall-normal-title').style.display = hasNormal ? 'block' : 'none';
            
            document.getElementById('photo-grid-pet').style.display = '';
            const spanPet = document.querySelector('#wall-pet-title span');
            if(spanPet) spanPet.innerText = '▼ 點擊收合';

            const requestedPhoto = new URLSearchParams(window.location.search).get('photo');
            if (requestedPhoto && !isVotingActive) {
                setTimeout(() => showLightboxById(requestedPhoto), 80);
            }

        } catch (error) { console.error(error); }
    }

    async function submitVotes() {
        if (selectedVoteIds.length === 0 && !selectedPetVoteId) return alert('請至少選擇一張照片投票！');
        if (!confirm(`確定要把票投給這些照片嗎？\n(送出後無法修改)`)) return;

        const btn = document.getElementById('floating-vote-btn');
        btn.innerText = '送出中...'; btn.disabled = true;

        try {
            const res = await apiFetch('/api/vote', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ voteIds: selectedVoteIds, petVoteId: selectedPetVoteId })
            });
            const data = await res.json();
            if (data.success) { alert('🎉 投票成功！'); localStorage.setItem('hasVoted', 'true'); loadPhotoWall(); } 
            else { alert('⚠️ 投票異常：' + data.message); updateVoteBtnText(); btn.disabled = false; }
        } catch (error) { updateVoteBtnText(); btn.disabled = false; }
    }

    async function toggleVote(action) {
        const res = await apiFetch('/api/admin', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: adminKey, action })
        });
        const data = await res.json();
        if (!data.success) return alert(data.message || '操作失敗');

        if (action === 'stop_vote') {
            if (confirm('🛑 投票已關閉！\n是否要立即開票並進行頒獎典禮？')) runAwards();
        } else {
            document.getElementById('ai-prep-status').innerText = 'AI 尚未評選，可在民眾投票進行時按「先請 AI 評審思考」。';
            alert(data.message);
        }
    }

    async function prepareAIAwards() {
        const btn = document.getElementById('prepareAiBtn');
        const status = document.getElementById('ai-prep-status');
        const original = btn.innerText;
        btn.disabled = true;
        btn.innerText = '⏳ AI 評選中...';
        status.innerText = 'AI 正在看照片，民眾投票可以同時繼續進行。請先不要關閉這個頁面。';

        try {
            const res = await apiFetch('/api/prepare-ai-awards', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: adminKey })
            });
            const data = await res.json();
            if (data.success) {
                status.innerText = '✅ AI 評選完成並已暫存，等民眾投票結束後即可立即公布。';
                btn.innerText = '✅ AI 已完成評選';
                return;
            }
            status.innerText = '⚠️ AI 評選失敗：' + (data.reason || data.message || '未知原因');
        } catch (e) {
            status.innerText = '⚠️ AI 評選連線失敗，請稍後再試。';
        }
        btn.disabled = false;
        btn.innerText = original;
    }

    const renderCardsHTML = (array) => array.length > 0 ? array.map(item => {
        const safeName = item.name.replace(/'/g, "\\'").replace(/"/g, '&quot;');
        const imgSrc = item.image && item.image.startsWith('data:') ? item.image : apiUrl('/api/image?id=' + item.id);
        const votesHtml = item.votes ? `(共 ` + item.votes + ` 票)` : '';
        return `
        <div class="award-card" onclick="showLightbox('` + imgSrc + `', '` + safeName + `', '')" style="cursor: pointer;">
            <img src="` + imgSrc + `">
            <p style="color:white; font-size:18px;">` + item.name + ` ` + votesHtml + `</p>
        </div>`;
    }).join('') : '<p style="color:#888; font-size:18px; width:100%;">本項目從缺</p>';

    async function runAwards() {
        switchView('view-awards');
        document.getElementById('section-popular').style.display = 'none';
        document.getElementById('section-pet').style.display = 'none';
        document.getElementById('section-ai').style.display = 'none';
        document.getElementById('ai-error-section').style.display = 'none';
        document.getElementById('ai-vacation-message').style.display = 'none';
        document.getElementById('loading-ai').style.display = 'none';
        document.getElementById('reveal-ai-wrap').style.display = 'none';

        latestAwardsData = { popular: [], funny: [], ai_fav:[], popular_pet:[] };

        try {
            const popRes = await apiFetch('/api/popular', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: adminKey })
            });
            const popData = await popRes.json();
            if (popData.success) {
                latestAwardsData.popular = popData.popular;
                latestAwardsData.popular_pet = popData.popular_pet;
                document.getElementById('award-popular').innerHTML = renderCardsHTML(popData.popular);
                document.getElementById('section-popular').style.display = 'block';
                if (popData.popular_pet && popData.popular_pet.length > 0) {
                    document.getElementById('award-pet').innerHTML = renderCardsHTML(popData.popular_pet);
                    document.getElementById('section-pet').style.display = 'block';
                }
                document.getElementById('reveal-ai-wrap').style.display = 'block';
            } else {
                alert(popData.message || '民眾票選讀取失敗');
            }
        } catch (e) {
            alert('民眾票選讀取失敗');
        }
    }

    function revealAIAwards() {
        document.getElementById('reveal-ai-wrap').style.display = 'none';
        fetchAIAwards();
    }

    async function fetchAIAwards() {
        document.getElementById('loading-ai').style.display = 'block';
        document.getElementById('ai-error-section').style.display = 'none';
        document.getElementById('section-ai').style.display = 'none';

        try {
            const aiRes = await apiFetch('/api/awards', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: adminKey })
            });
            const aiData = await aiRes.json();
            document.getElementById('loading-ai').style.display = 'none';

            if (aiData.success && !aiData.ai_failed) {
                latestAwardsData.funny = aiData.awards.funny;
                latestAwardsData.ai_fav = aiData.awards.ai_fav;
                document.getElementById('award-funny').innerHTML = renderCardsHTML(aiData.awards.funny);
                document.getElementById('award-ai').innerHTML = renderCardsHTML(aiData.awards.ai_fav);
                document.getElementById('section-ai').style.display = 'block';
            } else {
                document.getElementById('ai-error-text').innerText = '⚠️ AI 評選讀取失敗：\n' + (aiData.reason || aiData.message || '未知原因');
                document.getElementById('ai-error-section').style.display = 'block';
            }
        } catch (error) {
            document.getElementById('loading-ai').style.display = 'none';
            document.getElementById('ai-error-text').innerText = '系統連線異常，AI 獎項讀取失敗！';
            document.getElementById('ai-error-section').style.display = 'block';
        }
    }

    const lbImg = document.getElementById('lightbox-img');
    let currentGalleryItems = [];
    let currentGalleryIndex = -1;
    let lightboxTouchStartX = 0;
    let lightboxTouchStartY = 0;

    function renderLightboxItem(item) {
        if (!item) return;
        const imgSrc = item.image && item.image.startsWith('data:') ? item.image : apiUrl('/api/image?id=' + item.id);
        lbImg.src = imgSrc;
        let titleText = "作者：" + (item.student_name || item.name || '');
        const promptText = item.prompt_text || '';
        if (promptText) titleText += `<br><span style="font-size:14px; font-weight:normal; color:#ddd;">(📝 ` + promptText + `)</span>`;
        document.getElementById('lightbox-name').innerHTML = titleText;
        document.getElementById('lightbox').style.display = 'flex';
        const showNav = currentGalleryItems.length > 1 && currentGalleryIndex >= 0;
        document.getElementById('lightbox-prev').style.display = showNav ? 'block' : 'none';
        document.getElementById('lightbox-next').style.display = showNav ? 'block' : 'none';
    }

    function showLightboxById(photoId) {
        const index = currentGalleryItems.findIndex(p => Number(p.id) === Number(photoId));
        if (index < 0) return;
        currentGalleryIndex = index;
        renderLightboxItem(currentGalleryItems[currentGalleryIndex]);
    }

    function openPhotoViewer(photoId) {
        if (isLineBrowser() && new URLSearchParams(window.location.search).get('openExternalBrowser') !== '1') {
            const url = new URL(window.location.href);
            url.searchParams.set('openExternalBrowser', '1');
            url.searchParams.set('view', 'wall');
            url.searchParams.set('photo', String(photoId));
            url.hash = '';
            window.location.href = url.toString();
            return;
        }
        showLightboxById(photoId);
    }

    function showLightbox(imgSrc, name, promptText) {
        currentGalleryIndex = -1;
        lbImg.src = imgSrc;
        let titleText = "作者：" + name;
        if (promptText) titleText += `<br><span style="font-size:14px; font-weight:normal; color:#ddd;">(📝 ` + promptText + `)</span>`;
        document.getElementById('lightbox-name').innerHTML = titleText;
        document.getElementById('lightbox').style.display = 'flex';
        document.getElementById('lightbox-prev').style.display = 'none';
        document.getElementById('lightbox-next').style.display = 'none';
    }

    function showPrevPhoto(e) {
        if (e) e.stopPropagation();
        if (currentGalleryIndex < 0 || currentGalleryItems.length < 2) return;
        currentGalleryIndex = (currentGalleryIndex - 1 + currentGalleryItems.length) % currentGalleryItems.length;
        renderLightboxItem(currentGalleryItems[currentGalleryIndex]);
    }

    function showNextPhoto(e) {
        if (e) e.stopPropagation();
        if (currentGalleryIndex < 0 || currentGalleryItems.length < 2) return;
        currentGalleryIndex = (currentGalleryIndex + 1) % currentGalleryItems.length;
        renderLightboxItem(currentGalleryItems[currentGalleryIndex]);
    }

    const lightboxContainer = document.getElementById('lightbox-container');
    lightboxContainer.addEventListener('touchstart', e => {
        if (e.touches.length !== 1) return;
        lightboxTouchStartX = e.touches[0].clientX;
        lightboxTouchStartY = e.touches[0].clientY;
    }, { passive: true });
    lightboxContainer.addEventListener('touchend', e => {
        if (!e.changedTouches || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - lightboxTouchStartX;
        const dy = e.changedTouches[0].clientY - lightboxTouchStartY;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.25) {
            if (dx > 0) showPrevPhoto(); else showNextPhoto();
        }
    }, { passive: true });

    function closeLightbox(e) {
        if (e.target === lbImg || e.target.closest('.lightbox-nav') || e.target.closest('#lightbox-close')) return;
        document.getElementById('lightbox').style.display = 'none';
    }
    function closeLightboxNow(e) {
        if (e) e.stopPropagation();
        document.getElementById('lightbox').style.display = 'none';
    }

    // 🌟 照片燈箱鍵盤快捷鍵支援：左右方向鍵切換照片、ESC 鍵退出
    document.addEventListener('keydown', (e) => {
        const lb = document.getElementById('lightbox');
        if (!lb || lb.style.display !== 'flex') return;
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            showPrevPhoto(e);
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            showNextPhoto(e);
        } else if (e.key === 'Escape') {
            e.preventDefault();
            closeLightboxNow(e);
        }
    });

    async function downloadCurrentPhotos() {
        const btn = document.getElementById('downloadCurrentBtn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '📦 打包中...'; btn.disabled = true;
        try {
            const res = await apiFetch('/api/photos?t=' + Date.now());
            const data = await res.json();
            if(!data.photos || data.photos.length === 0) throw new Error('目前沒有任何照片可以下載');
            
            await ensureJSZip();
            const zip = new JSZip();
            const folderName = "本堂課照片_" + new Date().toISOString().split('T')[0];
            const folder = zip.folder(folderName);
            
            for (let i = 0; i < data.photos.length; i++) {
                const photo = data.photos[i];
                btn.innerHTML = `📦 處理中... (` + (i+1) + `/` + data.photos.length + `)`;
                try {
                    const imgRes = await apiFetch(apiUrl('/api/image?id=' + photo.id));
                    const blob = await imgRes.blob();
                    const ext = blob.type.split('/')[1] || 'jpg';
                    const prefix = photo.is_ai_pet ? '(AI創作)' : '';
                    folder.file(photo.student_name + prefix + `_` + photo.id + `.` + ext, blob);
                } catch(e) { console.log(`照片 ` + photo.id + ` 下載失敗`); }
            }
            
            btn.innerHTML = '📦 壓縮中...';
            const content = await zip.generateAsync({type:"blob"});
            const link = document.createElement('a');
            link.href = URL.createObjectURL(content); link.download = folderName + `.zip`; link.click();
        } catch (err) { alert('打包失敗：' + err.message); } 
        finally { btn.innerHTML = originalText; btn.disabled = false; }
    }

    async function downloadAllHistoryPhotos() {
        const btn = document.getElementById('downloadAllBtn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '📦 正在整理全站照片 (檔案較大請耐心等候)...<br><span style="font-size:12px; font-weight:normal;">(請勿關閉網頁)</span>'; 
        btn.disabled = true;

        try {
            const res = await apiFetch('/api/all-photos-list?t=' + Date.now());
            const data = await res.json();
            if(!data.photos || data.photos.length === 0) throw new Error('目前沒有任何照片可以下載');

            await ensureJSZip();
            const zip = new JSZip();
            const today = new Date().toISOString().split('T')[0];

            for (let i = 0; i < data.photos.length; i++) {
                const photo = data.photos[i];
                btn.innerHTML = `📦 正在從資料庫撈取相片... (` + (i+1) + `/` + data.photos.length + `)<br><span style="font-size:12px; font-weight:normal;">(請勿關閉網頁)</span>`;
                let folderName = photo.course_name ? photo.course_name.replace(/[\/\\:*?"<>|]/g, '_') : `目前未封存_最新課程`;
                
                try {
                    const imgRes = await apiFetch(apiUrl('/api/image?id=' + photo.id));
                    const blob = await imgRes.blob();
                    const ext = blob.type.split('/')[1] || 'jpg';
                    const prefix = photo.is_ai_pet ? '(AI創作)' : '';
                    zip.folder(`總歷史備份_` + today).folder(folderName).file(photo.student_name + prefix + `_` + photo.id + `.` + ext, blob);
                } catch(e) { console.log(`照片 ` + photo.id + ` 下載失敗`); }
            }

            btn.innerHTML = '📦 下載完成，正在打包壓縮中...<br><span style="font-size:12px; font-weight:normal;">(視效能可能需要幾秒鐘)</span>';
            const content = await zip.generateAsync({type:"blob"});
            const link = document.createElement('a');
            link.href = URL.createObjectURL(content); 
            link.download = `班級照片_全站總備份_` + today + `.zip`; 
            link.click();
        } catch (err) { alert('打包失敗：' + err.message); } 
        finally { btn.innerHTML = originalText; btn.disabled = false; }
    }

    async function archiveCourse() {
        const dist = document.getElementById('archive-district').value;
        const neigh = document.getElementById('archive-neighborhood').value;
        const courseName = dist + `-` + neigh;

        if (!confirm(`確定要封存本堂課照片至「` + courseName + `」嗎？\n\n📌 系統將自動捕捉最多人上傳的時間點作為這堂課的日期！`)) return;

        const res = await apiFetch('/api/archive', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: adminKey, courseName: courseName, awardsData: latestAwardsData })
        });
        const data = await res.json();
        if (data.success) { alert('🎉 ' + data.message); localStorage.removeItem('hasVoted'); switchView('view-upload'); } 
        else { alert(data.message); }
    }

    async function loadHistoryList() {
        switchView('view-history');
        document.getElementById('dates-container').style.display = 'none';
        document.getElementById('neighborhood-container').style.display = 'flex';
        document.getElementById('history-normal-grid').innerHTML = '';
        document.getElementById('history-pet-grid').innerHTML = '';
        document.getElementById('history-awards').innerHTML = '';

        try {
            const res = await apiFetch('/api/history');
            const data = await res.json();
            if(data.success && data.courses) historyCoursesData = data.courses; 
            switchHistoryTab('青松健行隊'); 
        } catch (e) { alert('歷史資料讀取失敗'); }
    }

    function switchHistoryTab(dist) {
        const tabChurch = document.getElementById('tab-church');
        const tabDaan = document.getElementById('tab-daan');
        const tabWenshan = document.getElementById('tab-wenshan');
        if (tabChurch) tabChurch.classList.remove('active');
        if (tabDaan) tabDaan.classList.remove('active');
        if (tabWenshan) tabWenshan.classList.remove('active');
        if (dist === '青松健行隊' && tabChurch) tabChurch.classList.add('active');
        else if (dist === '大安區' && tabDaan) tabDaan.classList.add('active');
        else if (tabWenshan) tabWenshan.classList.add('active');
        showNeighborhoods();
        const container = document.getElementById('neighborhood-container');
        container.innerHTML = '';
        if (DISTRICT_DATA[dist]) {
            DISTRICT_DATA[dist].forEach(neigh => {
                const btn = document.createElement('button');
                btn.className = 'neighborhood-btn'; btn.innerText = neigh;
                btn.onclick = () => showDatesForNeighborhood(dist, neigh);
                container.appendChild(btn);
            });
        }
    }

    function showNeighborhoods() {
        document.getElementById('dates-container').style.display = 'none';
        document.getElementById('neighborhood-container').style.display = 'flex';
        document.getElementById('history-normal-grid').innerHTML = '';
        document.getElementById('history-pet-grid').innerHTML = '';
        document.getElementById('history-awards').innerHTML = '';
    }

    function showDatesForNeighborhood(dist, neigh) {
        const fullName = dist + `-` + neigh;
        const sessions = historyCoursesData.filter(c => c.name === fullName);
        document.getElementById('neighborhood-container').style.display = 'none';
        document.getElementById('dates-container').style.display = 'block';
        document.getElementById('dates-title').innerText = `📍 ` + fullName + ` 歷次課程`;
        
        const list = document.getElementById('dates-list'); list.innerHTML = '';
        document.getElementById('history-normal-grid').innerHTML = '';
        document.getElementById('history-pet-grid').innerHTML = '';
        document.getElementById('history-awards').innerHTML = '';

        if(sessions.length === 0) { list.innerHTML = '<p style="color:#888; font-size:18px;">此里辦目前尚無課程紀錄 📭</p>'; return; }

        sessions.forEach(session => {
            let dateStr = session.created_at;
            if (!dateStr.endsWith('Z')) dateStr += 'Z';
            const localDate = new Date(dateStr).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit' });

            const btn = document.createElement('button');
            btn.className = 'date-btn'; btn.innerText = localDate + ` 上課紀錄`;
            btn.onclick = () => loadHistoryPhotos(session.id);
            list.appendChild(btn);
        });
    }

    async function loadHistoryPhotos(courseId) {
        const gridNormal = document.getElementById('history-normal-grid');
        const gridPet = document.getElementById('history-pet-grid');
        const awardsDiv = document.getElementById('history-awards');
        gridNormal.innerHTML = '<p style="color:#888;">載入中...</p>'; gridPet.innerHTML = ''; awardsDiv.innerHTML = '';

        const res = await apiFetch(`/api/photos?course_id=` + courseId);
        const data = await res.json();
        gridNormal.innerHTML = ''; gridPet.innerHTML = '';
        
        let hasPets = false;
        if (!data.photos || data.photos.length === 0) {
            gridNormal.innerHTML = '<p style="color:#888;">無照片紀錄</p>';
        } else {
            data.photos.forEach(photo => {
                const div = document.createElement('div');
                div.className = 'photo-card';
                const imgSrc = apiUrl('/api/image?id=' + photo.id);
                let badge = photo.is_class_photo ? `<span style="position:absolute; top:5px; left:5px; background:#1565C0; color:white; font-size:12px; padding:3px 8px; border-radius:5px; z-index:10; font-weight:bold;">📸 花絮</span>` : (photo.is_ai_pet ? `<span style="position:absolute; top:5px; left:5px; background:#9c27b0; color:white; font-size:12px; padding:3px 8px; border-radius:5px; z-index:10; font-weight:bold;">✨ AI 創作</span>` : '');
                
                let promptHtml = '';
                if (photo.prompt_text) promptHtml = `<p style="font-size:11px; color:#555; background:#f3e5f5; border-radius:4px; padding:4px; margin: 4px 0 0 0; line-height:1.3; font-weight:normal; border: 1px solid #e1bee7; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">📜 ` + photo.prompt_text + `</p>`;

                div.innerHTML = badge + `<img src="` + imgSrc + `"><p>` + photo.student_name + `</p>` + promptHtml;
                div.onclick = () => showLightbox(imgSrc, photo.student_name, photo.prompt_text);
                
                if(photo.is_ai_pet) { hasPets = true; gridPet.appendChild(div); } 
                else gridNormal.appendChild(div);
            });
        }
        
        document.getElementById('history-pet-title').style.display = hasPets ? 'block' : 'none';
        document.getElementById('history-normal-title').style.display = hasPets ? 'block' : 'none';

        document.getElementById('history-pet-grid').style.display = '';
        const spanPet = document.querySelector('#history-pet-title span');
        if(spanPet) spanPet.innerText = '▼ 點擊收合';

        const course = historyCoursesData.find(c => c.id == courseId);
        if (course && course.awards_data) {
            try {
                const awards = JSON.parse(course.awards_data);
                let awardsHTML = `<div style="background:#222; padding:15px; border-radius:10px; margin-bottom:20px; border:1px solid #555;">`;
                awardsHTML += `<h3 style="color:gold; margin-top:0;">🏆 當時的大賞得主</h3>`;
                
                if(awards.popular && awards.popular.length > 0) awardsHTML += `<h4 style="color:#ff9800; text-align:left; margin-left:10px;">👑 人氣獎</h4><div class="award-images">` + renderCardsHTML(awards.popular) + `</div>`;
                if(awards.popular_pet && awards.popular_pet.length > 0) awardsHTML += `<h4 style="color:#e65100; text-align:left; margin-left:10px;">🐾 最有創意 AI 創作</h4><div class="award-images">` + renderCardsHTML(awards.popular_pet) + `</div>`;
                if(awards.funny && awards.funny.length > 0) awardsHTML += `<h4 style="color:white; text-align:left; margin-left:10px;">😂 搞笑獎</h4><div class="award-images">` + renderCardsHTML(awards.funny) + `</div>`;
                if(awards.ai_fav && awards.ai_fav.length > 0) awardsHTML += `<h4 style="color:white; text-align:left; margin-left:10px;">👽 AI 最愛</h4><div class="award-images">` + renderCardsHTML(awards.ai_fav) + `</div>`;
                awardsHTML += `</div>`;
                awardsDiv.innerHTML = awardsHTML;
            } catch(e) {}
        }
    }

    async function clearDb() {
        if (!confirm('確定要清理本堂課照片嗎？\n系統會保留本堂得獎作品與課程花絮，其餘未封存照片將刪除。')) return;
        const res = await apiFetch('/api/clear', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: adminKey })
        });
        const data = await res.json();
        alert(data.message);
        localStorage.removeItem('hasVoted');
        loadAdminPhotos(); 
    }

    // === 20 款爆款 Gemini 影像指令 控制邏輯（每卡專屬精準選項對應版） ===
    const RAW_GEMINI_PROMPTS = {"01": "Exploded technical view of [主體], floating disassembled components neatly aligned in mid-air, mechanical parts diagram, engineering precision, studio lighting, isolated neutral background.", "02": "Architectural blueprint of [主體], cyanotype blue background with crisp white technical line drawings, cross-section elevations, grid overlay, handwritten engineering annotations.", "03": "Clean isometric 3D illustration of [場景/主體], orthographic axonometric projection, vibrant pastel colors, miniature diorama scale, soft ambient shadows, 4k render.", "04": "Low-poly geometric 3D art of [主體], faceted flat polygons, vibrant gradients, stylized minimalist origami aesthetic, clean lighting.", "05": "Detailed graphite pencil sketch of [主體], expressive hand-drawn hatching and cross-hatching linework, rough paper texture, chiaroscuro shading, artist sketchbook page.", "06": "Futuristic 3D neon holographic wireframe of [主體], glowing electric cyan and blue vector polygon grid lines, rotating floating in dark void, sci-fi HUD aesthetic.", "07": "Commercial studio packshot of [商品/主體], pristine cosmetic packaging design, soft diffuse natural studio lighting, delicate soft shadows, clean luxury podium background.", "08": "Overhead top-down 90-degree flat lay of [主題物件集合], knolling style, perfectly aligned and organized at right angles, morning natural light, textured wooden surface.", "09": "Sequential timelapse evolution of [主體] across 4 distinct developmental stages from left to right, continuous panoramic single frame, chronological progression, unified lighting.", "10": "True scale comparison photo, [物件A] placed directly side-by-side with [物件B], same depth of field, ground level perspective, measuring scale context, photorealistic.", "11": "A [主體] completely sculpted out of [質地：e.g. frosted iridescent glass / polished mahogany / liquid chrome], caustics, subsurface scattering, macro texture.", "12": "Intricate pop-up paper craft book illustration, layered cut-out paper folds forming [場景/主體], tactile craft paper texture, soft dimensional shadows, whimsical storybook.", "13": "Cute stop-motion claymation sculpture of [主體], soft plasticine matte texture with subtle artisan fingerprint details, Aardman studio style, warm tactile lighting.", "14": "Glowing luminous neon sign forming the text/shape \"[文字/圖案]\", vivid electric pink and cyan glass gas tubes, mounted on dark distressed damp brick wall with wet reflection.", "15": "Stylized tourist isometric illustrated map of [地點/主題], cute landmarks, dotted navigation route with pin marker, playful vector cartography, clean pastel topography.", "16": "Chibi vinyl collectible designer art toy figurine of [角色/主體], Pop Mart style, glossy and matte plastic finish, smooth oversized head, standing on display base.", "17": "A [外殼物件] cracked open in half, revealing a hidden magical miniature world of [內部細節] inside, glowing inner core, cinematic fantasy concept art, cross-section.", "18": "Step-by-step DIY flat-pack assembly instruction manual diagram for [主體], monochrome minimalist line art, numbered sequential steps 1-2-3, exploded view with arrows.", "19": "Split panoramic comparison of [同一場景], left half under radiant sunny blue sky, transition into right half under heavy snowfall / stormy rain, atmospheric environment lighting.", "20": "Aging progression study of [主體], showing the natural passage of time, weathered patina, subtle peeling paint, rust, moss, and vintage decay, hyper-detailed texture."};
    const GEMINI_CARD_OPTIONS = {"01": ["復古單眼機械相機 (Vintage Mechanical SLR Camera)", "瑞士奢華陀飛輪機械錶 (Luxury Tourbillon Mechanical Watch)", "義式濃縮半自動咖啡機 (Italian Espresso Machine)", "四軸航拍無人機 (Quadcopter Camera Drone)", "經典保時捷水平對臥引擎 (Classic Porsche Flat-Six Engine)", "復古黑膠唱盤機 (Vintage Vinyl Turntable)", "雙眼反射式相機 (TLR Rolleiflex Camera)", "電吉他雙線圈拾音器與電路 (Electric Guitar Pickups & Circuitry)", "航太渦輪噴射發動機 (Aerospace Turbofan Jet Engine)", "機械鍵盤自訂軸體與鍵帽 (Custom Mechanical Keyboard & Switches)", "經典鋼筆與活塞上墨機構 (Classic Fountain Pen & Piston Mechanism)", "登山健行自動計時指南針 (Field Watch & Magnetic Compass)", "手工定焦相機鏡頭鏡片組 (Prime Camera Lens Optics Assembly)", "智慧型手機旗艦內部主板與模組 (Flagship Smartphone Motherboard & Optics)", "復古留聲機發條與號角 (Vintage Gramophone Spring Motor & Horn)", "越野登山自行車前叉避震系統 (Mountain Bike Suspension Fork)", "復古卡帶隨身聽 (Vintage Cassette Walkman Player)", "專業望遠鏡稜鏡光學組 (Astronomical Telescope Prism Assembly)", "義式手搖磨豆機雙軸承刀盤 (High-End Manual Coffee Grinder)", "經典打字機字鍵與色帶機構 (Vintage Mechanical Typewriter)"], "02": ["台北101摩天大樓 (Taipei 101 Skyscraper)", "日式傳統木造五重塔 (Traditional Japanese Wooden Pagoda)", "歐洲哥德式玫瑰窗大教堂 (Gothic Cathedral with Rose Window)", "19世紀古典蒸汽火車頭 (19th-Century Steam Locomotive)", "大航海時代三桅古典帆船 (Three-Masted Vintage Galleon Ship)", "未來環形太空殖民站 (Futuristic Orbital Space Station)", "舊金山金門大橋鋼纜吊橋 (Golden Gate Suspension Bridge)", "巴黎艾菲爾鐵塔鍛鐵幾何結構 (Eiffel Tower Wrought Iron Structure)", "羅馬競技場多層拱門與地下室 (Colosseum Multi-Tier Arches)", "雪梨歌劇院帆狀混凝土薄殼 (Sydney Opera House Sail Shells)", "泰姬瑪哈陵對稱大理石穹頂 (Taj Mahal Symmetrical Marble Dome)", "倫敦塔橋雙塔與開合結構 (London Tower Bridge Bascule Mechanism)", "土耳其聖索菲亞大教堂懸臂穹頂 (Hagia Sophia Pendented Dome)", "經典二戰噴火戰鬥機外形與機翼 (Supermarine Spitfire Fighter Aircraft)", "德國新天鵝堡童話高塔與迴廊 (Neuschwanstein Castle Fairy Towers)", "日本姬路城白鷺天守閣木構 (Himeji Castle Wooden Donjon)", "威尼斯貢多拉木船流線船體 (Venetian Gondola Wooden Hull)", "高雄流行音樂中心音浪塔 (Kaohsiung Music Center Wave Tower)", "倫敦大笨鐘機械鐘樓與鐘擺 (Big Ben Clock Tower & Pendulum)", "阿波羅11號土星五號運載火箭 (Apollo 11 Saturn V Lunar Rocket)"], "03": ["巴黎街角陽光烘焙咖啡館 (Cozy Parisian Corner Bakery Cafe)", "深夜發光的日式屋台拉麵攤 (Late-Night Japanese Ramen Stall)", "陽光灑落的熱帶植物玻璃溫室 (Sunlit Botanical Glass Greenhouse)", "充滿書香的兩層閣樓木質圖書館 (Two-Story Cozy Loft Wooden Library)", "昭和復古柑仔店與扭蛋機 (Retro Showa Era Japanese Candy Store)", "懸崖邊被波浪拍打的紅白燈塔 (Coastal Cliff Lighthouse with Waves)", "森林木屋手沖露營野炊營地 (Forest Cabin Camping & Campfire Site)", "歐洲街角繽紛鮮花花藝工坊 (Charming European Corner Flower Shop)", "復古黑膠唱片行與試聽耳機吧 (Vintage Vinyl Record Store & Audio Bar)", "山林間溫泉旅館與露天風呂 (Traditional Mountain Onsen Ryokan)", "貓咪咖啡館與多層貓爬架 (Cat Cafe with Climbing Towers)", "復古街機遊戲廳與投幣機台 (Retro Neon Arcade & Arcade Cabinets)", "手工陶藝拉胚工坊與柴燒窯 (Handmade Ceramic Pottery Workshop)", "巷弄深夜復古爵士酒吧 (Hidden Alleyway Midnight Jazz Bar)", "聖誕薑餅屋與積雪松樹小鎮 (Snowy Christmas Gingerbread Village)", "頂樓空中花園與透明水泡帳篷 (Rooftop Sky Garden & Bubble Glamping)", "海濱衝浪小屋與椰子樹露台 (Beachside Surf Shack & Coconut Deck)", "鐘錶師工作坊與零件展示櫃 (Watchmaker Artisan Workshop)", "日式庭園石燈籠與枯山水 (Japanese Zen Rock Garden & Stone Lantern)", "奇幻樹屋星空天文觀測台 (Fantasy Treehouse Star Observatory)"], "04": ["仰望星空的雄偉森林麋鹿 (Majestic Forest Stag Deer)", "劃破夕陽天際的摺紙幾何老鷹 (Geometric Origami Soaring Eagle)", "穿越霓虹賽博都市的超跑 (Cyberpunk Supercar speeding in City)", "躍出深藍海面的幾何大翅鯨 (Geometric Humpback Whale leaping)", "佇立在荒野積雪中的幾何孤狼 (Geometric Howling Wolf in Snow)", "環繞在熱帶花叢間的幾何蜂鳥 (Prismatic Hummingbird hovering near Flowers)", "晨曦中奔馳的幾何野馬群 (Wild Galloping Stallion in Dawn Mist)", "棲息在竹林深處的幾何熊貓 (Low-Poly Giant Panda in Bamboo Grove)", "展翅飛翔的幾何火鳳凰 (Mythical Low-Poly Fire Phoenix)", "攀爬在高聳懸崖上的幾何山羊 (Mountain Ibex perched on Steep Cliff)", "盤旋在冰川之巔的幾何雪豹 (Low-Poly Snow Leopard on Glacier)", "幾何摺紙風格的日本武士 (Origami Styled Japanese Samurai Warrior)", "穿梭在珊瑚礁的金黃小丑魚 (Geometric Vibrant Clownfish in Coral)", "站在古老枯木上的智慧貓頭鷹 (Wise Low-Poly Owl perched on Tree)", "邁步在金黃沙漠中的駱駝商隊 (Camel Caravan marching in Desert Dunes)", "沉睡在水晶洞穴的幾何小幼龍 (Baby Dragon sleeping in Crystal Cave)", "幾何造型的太空人漫步月球 (Low-Poly Astronaut walking on Moon)", "幾何粉紅紅鶴停歇在鹽湖 (Low-Poly Pink Flamingo in Salt Lake)", "咆哮的非洲雄獅與夕陽剪影 (Roaring Low-Poly African Lion at Sunset)", "幾何熱氣球漂浮在晨光山谷 (Colorful Low-Poly Hot Air Balloon over Valley)"], "05": ["米開朗基羅大衛石膏雕像 (Classical Marble Bust of David)", "展翅降臨的羅浮宮勝利女神像 (Winged Victory of Samothrace)", "達文西飛行器與齒輪草圖手稿 (Da Vinci Flying Machine & Gear Sketches)", "飽經風霜的愛爾蘭老漁夫肖像 (Weathered Portrait of Old Irish Fisherman)", "倫敦西敏寺細緻哥德拱門素描 (Gothic Arches of Westminster Abbey)", "盛開的英倫古典重瓣玫瑰素描 (Detailed Botanical Sketch of English Rose)", "盤根錯節的千年古老老榕樹 (Ancient Banyan Tree with Hanging Roots)", "展翅滑翔的白頭海雕羽翼細節 (Bald Eagle Wingspan & Claw Details)", "解剖學人體肌肉動態素描研究 (Classical Human Musculature Study)", "奔馳中的駿馬骨骼力學動態 (Galloping Thoroughbred Skeleton & Muscles)", "羅馬萬神殿柱廊光影透視圖 (Pantheon Portico Light & Shadow Perspective)", "蜷縮在舊羊毛毯睡覺的小貓 (Sleeping Kitten curled in Woolen Blanket)", "手工小提琴面板與渦形琴頭 (Violin Soundboard & Scroll Craft Study)", "陽光透過森林樹冠的丁達爾光 (Sunlight filtering through Forest Canopy)", "歐洲中古世紀騎士全身板金鎧甲 (Medieval Knight Plate Armor Study)", "植物學銀杏葉與種子細緻解剖 (Botanical Study of Ginkgo Leaves & Seeds)", "古典老爺車經典車頭水箱罩 (Vintage Classic Car Grille & Hood Ornament)", "芭蕾舞女演員繫舞鞋的優雅手態 (Ballet Dancer tying Satin Pointe Shoes)", "威尼斯聖馬可廣場石獅雕像 (Winged Lion of Saint Mark in Venice)", "堆疊的古老羊皮紙精裝古籍 (Stack of Ancient Leather-bound Grimoires)"], "06": ["未來概念超跑空氣力學車體 (Futuristic Aerodynamic Supercar)", "賽博朋克無人偵察多軸飛行器 (Cyberpunk Surveillance Drone)", "脈動發光的仿生機械心臟 (Glowing Biomechanical Cyber Heart)", "重型動力外骨骼裝甲戰士 (Heavy Powered Exoskeleton Armor)", "未來垂直起降太空戰機 (VTOL Sci-Fi Atmospheric Fighter)", "懸浮在虛空中的神經突觸大腦 (Holographic Neural Synapse Brain)", "人形具身智慧機器人骨架 (Humanoid Embodied Robot Skeleton)", "軌道防禦電磁軌道砲塔 (Orbital Defense Railgun Turret)", "賽博龐克重型光子摩托車 (Cyberpunk Photon Light Cycle Bike)", "全息地球儀與衛星星座軌跡 (Holographic Globe with Starlink Orbits)", "深海探測六足機械潛水艇 (Deep-Sea Hexapod Research Submarine)", "未來奈米機械人穿透DNA雙螺旋 (Nanobots repairing DNA Double Helix)", "量子電腦超導低溫晶片結構 (Quantum Computing Superconducting Chip)", "戰術頭盔抬頭顯示全息面罩 (Tactical Helmet HUD Visor Interface)", "機械機械手臂精密組裝線 (Robotic Articulated Assembly Arm)", "未來巨型浮空核融合母艦 (Futuristic Airborne Fusion Carrier)", "全息幾何生化防護服 (Holographic Hazmat Bio-Suit)", "賽博武士機械義肢手臂 (Cybernetic Samurai Prosthetic Arm)", "宇宙曲率引擎核心力場球 (Warp Drive Core Field Sphere)", "智慧仿生機械獵豹骨骼 (Biomimetic Robotic Cheetah Skeleton)"], "07": ["山茶花精萃奢華水晶香水瓶 (Luxury Crystal Camellia Perfume Bottle)", "金屬拉絲降噪無線耳罩耳機 (Brushed Aluminum ANC Over-Ear Headphones)", "頂級瑞士陶瓷圈潛水機械腕錶 (High-End Ceramic Diver Mechanical Watch)", "磨砂墨黑精品咖啡豆金屬密封罐 (Matte Black Premium Coffee Bean Canister)", "玫瑰金奢華保濕精華液滴管瓶 (Rose Gold Luxury Serum Dropper Bottle)", "手工植鞣皮革極簡多卡位短夾 (Minimalist Vegetable-Tanned Leather Wallet)", "純天然手工冷壓精油香氛皂 (Artisan Cold-Process Essential Oil Soap Bar)", "北歐霧面陶瓷手沖咖啡濾杯組 (Nordic Matte Ceramic Dripper & Server Set)", "航太鈦金屬奢華機械鋼筆 (Aerospace Titanium Luxury Fountain Pen)", "琥珀色有機天然大豆香氛蠟燭 (Amber Glass Organic Soy Scented Candle)", "極簡鋁合金精密磁吸筆電支架 (Minimalist Aluminum Magnetic Laptop Stand)", "頂級單一麥芽威士忌雕花水晶瓶 (Single Malt Whisky Engraved Crystal Decanter)", "義大利特級初榨冷壓橄欖油瓶 (Italian Extra Virgin Cold-Pressed Olive Oil)", "高保濕啞光絲絨霧面唇膏 (Matte Velvet Luxury Lip Color Lipstick)", "復古黃銅外殼機械碼表 (Vintage Brass Mechanical Chronometer)", "日本手工鎚目紋鍛打廚師刀 (Handmade Hammered Damascus Chef Knife)", "極光漸層抗眩光運動太陽眼鏡 (Aurora Gradient Polarized Sports Sunglasses)", "陶瓷鈦金屬智慧健康監測戒指 (Ceramic Titanium Smart Health Tracking Ring)", "高端有機冷萃抹茶玻璃瓶裝 (Cold Brew Ceremonial Matcha Glass Bottle)", "瑞士手工黑巧克力精品禮盒 (Artisan Swiss Dark Chocolate Truffle Gift Box)"], "08": ["職人手沖咖啡全套器具與咖啡豆 (Barista Pour-Over Coffee Gear & Beans)", "復古底片攝影師隨身器材包 (Vintage Film Photographer EDC Camera Gear)", "森林系單人野營野炊求生裝備 (Solo Bushcraft Camping & Survival Kit)", "經典老式機械手錶維修工具組 (Horologist Watchmaker Repair Tool Set)", "法式甜點主廚烘焙模具與原料 (French Pastry Chef Baking Tools & Ingredients)", "水彩植物插畫家桌面顏料與畫筆 (Botanical Watercolor Artist Palette & Brushes)", "戶外高山徒步健行與急救裝備 (Alpine Mountain Hiking & First Aid Kit)", "日本抹茶道刷茶器具與茶筅 (Traditional Japanese Matcha Tea Ceremony Kit)", "經典紳士復古刮鬍刀與修容皮件 (Vintage Classic Wet Shaving & Grooming Kit)", "精密電子工程師焊接與除錯工具 (Electronics Prototyping & Soldering Toolkit)", "手工皮革工匠裁刀打斬與縫線 (Leathercraft Tools, Awls, Mallet & Needles)", "自行車長途旅行維修工具與配件 (Bicycle Touring Repair Tools & Spare Parts)", "專業調酒師雪克杯量酒器與裝飾 (Professional Mixology Barware & Citrus Kit)", "經典木工手刨鑿刀與直角規 (Hand Tool Woodworking Planes, Chisels & Square)", "登山攀岩快扣安全吊帶與岩盔 (Rock Climbing Carabiners, Harness & Helmet)", "手工吉他製琴師量具與木料 (Luthier Guitar Maker Tools & Tonewood Pieces)", "復古手帳愛好者印章膠帶與鋼筆 (Vintage Journaling Stationery, Stamps & Washi)", "專業盆栽園藝剪刀噴霧與土鏟 (Bonsai Gardening Scissors, Soil & Copper Wire)", "義大利手工披薩柴燒原料與鏟子 (Neapolitan Artisan Pizza Ingredients & Peel)", "傳統中醫針灸銅人草藥與脈枕 (Traditional Chinese Medicine Herbs & Acupoints)"], "09": ["櫻花樹從春芽、盛開、楓紅到冬雪 (A Cherry Blossom Tree across Four Seasons)", "咖啡果實採收、發酵、烘焙到濃縮 (Coffee: Cherry, Fermentation, Roast, Espresso)", "綠毛毛蟲結蛹到化為斑斕彩蝶 (Caterpillar, Chrysalis, Cocoon to Butterfly)", "台北信義區從1980農田到摩天巨廈 (Taipei Xinyi: Farmland to Modern Skyline)", "經典金龜車從1938年演化至當代 (Volkswagen Beetle from 1938 to Modern Day)", "小麥種子發芽、金黃麥浪到剛出爐麵包 (Wheat Seed, Golden Field to Baked Bread)", "古典木造帆船演進至現代航空母艦 (Vintage Wooden Galleon to Modern Supercarrier)", "恐龍化石經過地質沉積變為鳥類 (Velociraptor Fossil Evolution to Modern Bird)", "橡樹種子、小樹苗、繁茂大樹到老樹 (Acorn Seed, Sapling, Giant Oak to Ancient Trunk)", "粗糙原石、粗磨、精密切割到閃耀鑽石 (Raw Diamond Ore, Cutting to Faceted Gem)", "泥土陶土拉胚、素燒、上釉到成瓷 (Raw Clay, Throwing, Bisque to Glazed Porcelain)", "老舊磚造矮房演變至智能摩天大樓 (Rustic Brick House to Smart Skyscraper)", "人類通訊從飛鴿傳書到衛星智慧手機 (Communication: Carrier Pigeon to 5G Satellite)", "蘋果電腦從Apple I、Macintosh到M4 (Apple Computers from 1976 to Silicon Era)", "蒸汽火車、柴油車頭、電氣高鐵到磁浮 (Railways: Steam Engine to High-Speed Maglev)", "冰川在氣候變遷下的融冰退縮歷程 (Glacier Retreat Timeline over Fifty Years)", "紅酒葡萄發酵、橡木桶陳釀到醒酒 (Grape Harvesting, Oak Barrel to Aged Wine)", "宇宙大爆炸、星雲凝聚、恆星到黑洞 (Cosmic Evolution: Nebula, Star to Black Hole)", "嬰兒爬行、青年奔跑、壯年到銀髮睿智 (Human Aging: Toddler, Youth, Prime to Wisdom)", "金屬礦砂經熔煉、鍛造到大馬士革刀 (Iron Ore, Smelting, Forging to Damascus Blade)"], "10": ["a tiny teacup Chihuahua puppy (迷你茶杯吉娃娃) | a giant gentle Saint Bernard dog (巨大聖伯納犬)", "a modern space shuttle orbiter (現代太空梭) | the Great Sphinx of Giza (埃及吉薩人面獅身像)", "a delicate ruby-throated hummingbird (小巧紅喉蜂鳥) | a standard wooden pencil tip (鉛筆筆芯)", "a massive blue whale heart (巨大藍鯨心臟) | a classic vintage Volkswagen Beetle car (福斯金龜車)", "a microchip processor die (微型電腦晶片) | a single grain of polished white rice (一粒白米)", "a Boeing 747 jumbo passenger jet (波音747巨型客機) | the RMS Titanic ocean liner (鐵達尼號郵輪)", "a giant sequoia redwood tree trunk (巨型紅杉樹樹幹) | a standard yellow school bus (黃色校車)", "an ostrich egg (巨型鴕鳥蛋) | a tiny hummingbird egg (微小蜂鳥蛋)", "a human diver swimming (人類潛水員) | a majestic oceanic manta ray (巨型海洋鬼蝠魟)", "a Tyrannosaurus Rex skull (暴龍化石頭骨) | a full-grown adult human (成年人類身高)", "a single red blood cell (單顆人體紅血球) | a micro-needle puncture point (微米注射針頭)", "the Moon diameter (月球直徑尺寸) | the continental United States (美國本土大陸寬度)", "an adult African elephant (成年非洲雄象) | a double-decker London bus (倫敦雙層巴士)", "a cruise ship propeller blade (郵輪巨大螺旋槳葉片) | a dockyard shipyard engineer (船塢工程師)", "a tiny sea horse (指尖大小的侏儒海馬) | a standard postage stamp (普通郵票尺寸)", "a massive windmill turbine blade (離岸風力發電機葉片) | a passenger jet airliner (噴射客機機身)", "a Komodo dragon lizard (巨型科莫多巨蜥) | a domestic pet cat (家養寵物貓)", "the Burj Khalifa skyscraper (哈里發塔摩天樓) | Mount Everest peak silhouette (聖母峰山頂輪廓)", "an astronaut spacewalking (太空漫步的太空人) | the International Space Station (國際太空站)", "a golden retriever dog (黃金獵犬) | a giant Alaskan timber wolf (阿拉斯加大灰狼)"], "11": ["leaping ocean dolphin (躍起的海豚) | frosted iridescent aurora glass (磨砂極光彩虹琉璃)", "roaring African lion (咆哮的非洲雄獅) | polished warm mahogany wood (拋光溫潤紅木)", "elegant flying swan (優雅展翅的天鵝) | pure translucent glowing crystal (純淨透光發光水晶)", "charging robotic bull (奔騰的公牛) | liquid chrome mirror fluid (液態鏡面水銀流體)", "coiled Chinese dragon (盤旋的東方巨龍) | imperial green translucent jade (帝王透光翡翠玉石)", "meditating Zen Buddha (靜坐沉思的佛陀) | weathered dark volcanic obsidian (風化深邃火山黑曜石)", "majestic stag deer (昂首的森林麋鹿) | faceted geometric smoked quartz (幾何面切煙燻茶晶)", "soaring eagle (盤旋長空的老鷹) | hammered antique patinated bronze (鍛打古董銅綠青銅)", "graceful ballerina (優雅的芭蕾女伶) | delicate translucent spun sugar (晶透細緻拉糖工藝)", "roaring tiger (下山猛虎) | luminous glowing golden amber (溫潤透光的金黃琥珀)", "coiled cobra snake (昂首眼鏡蛇) | brushed matte rose gold metal (拉絲霧面玫瑰金金屬)", "galloping stallion (狂奔的駿馬) | sculpted frozen clear ice sculpture (晶瑩剔透的天然冰雕)", "swimming sea turtle (悠游的綠蠵龜) | mother-of-pearl iridescent shell (珍珠母貝幻彩虹光)", "wise owl (守護智慧的貓頭鷹) | textured weathered sandstone (帶有風化紋理的黃砂岩)", "armored robotic beetle (機械裝甲獨角仙) | iridescent titanium rainbow metal (彩虹陽極氧化鈦金屬)", "mythical unicorn (純白獨角獸) | soft white Carrara polished marble (卡拉拉純白拋光大理石)", "deep sea octopus (深海八爪章魚) | bioluminescent glowing neon resin (深海自發光螢光樹脂)", "soaring falcon (獵鷹俯衝) | forged layered Damascus steel (鍛造層疊大馬士革花紋鋼)", "sleeping fox (蜷縮沉睡的赤狐) | warm soft terracotta clay (溫暖質樸的紅陶陶土)", "soaring phoenix (涅槃重生的火鳳凰) | glowing smoldering molten lava (流動發光的半凝固熔岩)"], "12": ["阿里山紅色森林小火車穿越櫻花鐵橋 (Alishan Forest Train Crossing Cherry Blossom Bridge)", "深海巨大藍鯨與成群發光水母 (Giant Blue Whale Swimming with Luminous Jellyfish)", "繁星夜空下的雪白歐洲童話城堡 (Snowy European Fairy Castle Under Starry Sky)", "熱氣球漫步飄過土耳其卡帕多奇亞 (Hot Air Balloons Drifting Over Cappadocia)", "茂密熱帶雨林與隱藏的瑪雅古文明金字塔 (Tropical Rainforest Hiding Ancient Mayan Pyramid)", "威尼斯運河上的貢多拉與嘆息橋 (Venetian Gondola Gliding Under Bridge of Sighs)", "愛麗絲夢遊仙境的蘑菇與瘋狂茶會 (Alice in Wonderland Tea Party & Mushrooms)", "乘著木舟穿越發光螢火蟲紅樹林 (Canoe Paddling Through Glowing Firefly Mangrove)", "奇幻蒸汽龐克飛行船航向浮空島嶼 (Steampunk Airship Sailing to Floating Islands)", "日本京都伏見稻荷千本鳥居步道 (Fushimi Inari Senbon Torii Pathway in Kyoto)", "倫敦大笨鐘與雙層巴士雨夜倒影 (London Big Ben & Red Bus with Wet Reflection)", "北極冰原上的北極熊媽媽與小熊 (Polar Bear Mother & Cub on Arctic Ice Floe)", "魔法森林深處發光蘑菇與獨角獸 (Magic Forest with Glowing Mushrooms & Unicorn)", "萬聖節南瓜鬼屋與飛行小女巫 (Halloween Haunted Pumpkin House & Flying Witch)", "巴黎塞納河畔艾菲爾鐵塔春季野餐 (Picnic by Eiffel Tower on River Seine in Spring)", "埃及尼羅河畔沙漠金字塔與駱駝 (Nile River, Desert Pyramids & Camel Caravan)", "綠野仙蹤黃磚路通往翡翠城 (Yellow Brick Road Leading to Emerald City)", "太空人插旗月球與遠方的蔚藍地球 (Astronaut on Moon with Glowing Earth in Distance)", "台灣九份山城老街紅色燈籠茶樓 (Jiufen Old Street Red Lantern Teahouse at Dusk)", "荷蘭鬱金香花海與古典轉動風車 (Dutch Tulip Fields in Full Bloom with Windmill)"], "13": ["戴著高帽正在揉麵團做披薩的圓滾滾小熊廚師 (Chubby Bear Chef tossing pizza dough)", "戴著安全帽操作微型挖土機的小企鵝建築工 (Little Penguin Builder driving yellow digger)", "穿著紅色毛衣在客廳看書的溫柔樹懶奶奶 (Granny Sloth in knit sweater reading book)", "在花園裡推著獨輪車收割胡蘿蔔的小兔子 (Rabbit Gardener with wheelbarrow of carrots)", "戴著宇航頭盔在粉紅外星球種花的小狗太空人 (Astronaut Puppy planting daisy on alien planet)", "在黑膠唱片機上滑冰的小肥啾山雀 (Chubby Tit Bird ice-skating on vinyl record)", "正在用放大鏡觀察甲蟲的刺蝟偵探 (Hedgehog Detective with magnifying glass & pipe)", "在小茶杯裡舒服泡熱水澡的微型水豚 (Tiny Capybara relaxing in a warm teacup spa)", "揹著小書包走在上學路上的恐龍寶寶 (Baby T-Rex walking to school with backpack)", "拿著畫筆調色盤在畫向日葵的松鼠畫家 (Squirrel Artist painting sunflower on canvas)", "穿著雨衣踩黃色水坑的戴雨帽小鴨子 (Duckling in yellow raincoat splashing in puddles)", "坐在樹枝上認真彈烏克麗麗的樹蛙 (Tree Frog playing a tiny wooden ukulele)", "開著復古紅色老爺車去野餐的河馬一家 (Hippo Family driving vintage red car to picnic)", "穿著圍裙專心沖煮手沖咖啡的貓咪咖啡師 (Cat Barista in apron brewing pour-over coffee)", "戴著睡帽抱著月亮抱枕打哈欠的無尾熊 (Koala in nightcap yawning with moon pillow)", "正在用毛線球織圍巾的章魚奶奶 (Octopus Granny knitting scarves with eight arms)", "穿著運動鞋在起跑線上做熱身的小倉鼠 (Hamster Runner stretching on running track)", "在森林圖書館整理高聳書堆的小貓頭鷹 (Baby Owl stacking books in forest library)", "拿著望遠鏡站在船頭眺望的狐狸船長 (Fox Pirate Captain with spyglass on ship bow)", "正在烤棉花糖露營圍著篝火的浣熊露營客 (Raccoon Camper roasting marshmallows by fire)"], "14": ["COFFEE & DREAMS with a steaming coffee cup icon (咖啡與夢想＋熱咖啡杯圖案)", "OPEN 24 HOURS with a glowing retro cocktail glass (24小時營業＋復古調酒杯圖案)", "LIVE MUSIC TONIGHT with an electric guitar silhouette (今晚現場音樂＋電吉他剪影)", "CYBERPUNK 2077 with glowing Japanese kanji characters (賽博龐克2077＋日文漢字)", "STAY WEIRD with a cosmic astronaut helmet shape (保持古怪＋太空人頭盔形狀)", "MIDNIGHT DINER with a warm bowl of ramen noodles (深夜食堂＋發光拉麵碗圖案)", "NO BAD VIBES with a tropical palm tree and sunset (拒絕負能量＋椰子樹夕陽圖案)", "GAME OVER with an 8-bit retro arcade pixel joystick (遊戲結束＋復古像素搖桿圖案)", "TACOS & TEQUILA with a flaming sombrero hat (塔可與龍舌蘭＋燃燒墨西哥帽)", "RECORD STORE with a glowing pink vinyl disc (唱片行＋發光粉紅黑膠唱片圖案)", "DONUT STOP BELIEVING with a frosted sprinkled donut (甜甜圈不要停＋糖霜甜甜圈)", "CINEMA PARADISO with an old film roll reel (天堂電影院＋復古電影膠捲輪)", "LOST IN TOKYO with cherry blossom petals (迷失東京＋隨風飄落的櫻花花瓣)", "BARBER SHOP with a classic rotating striped pole (理髮廳＋經典旋轉紅白藍三色燈筒)", "ROCK & ROLL FOREVER with lightning bolt bolts (搖滾不死＋鮮明金色閃電符號)", "PIZZA IS LIFE with a melting cheese pizza slice (披薩就是生命＋牽絲起司披薩切片)", "BOOK LOVER with an open book and glowing stars (愛書人＋翻開的書本與閃爍繁星)", "ART STUDIO with an artist palette and brush tip (藝術工坊＋調色盤與水彩筆刷)", "BEER GARDEN with two clinking foaming beer mugs (啤酒花園＋乾杯泡沫啤酒杯)", "CHILL OUT ZONE with an icy blue snowflake icon (放鬆放空區＋冰藍色雪花標誌)"], "15": ["Kyoto Cherry Blossom Historic District & Temples (日本京都古都賞櫻名所散策)", "Taipei Culinary & Cultural Landmarks Route (台北經典美食與歷史文化漫遊地圖)", "Paris Seine River & Iconic Monuments Walk (巴黎塞納河畔藝術與歷史地標步道)", "New York Manhattan Central Park & Broadway (紐約曼哈頓中央公園與百老匯地圖)", "Swiss Alps Scenic Glacier Express Train Route (瑞士阿爾卑斯山冰河列車景觀路線)", "London Thames Historic Castles & Bridges Trail (倫敦泰晤士河沿岸古堡與橋樑巡禮)", "Tokyo Akihabara & Shinjuku Neon Pop Route (東京秋葉原動漫與新宿潮流散策)", "Rome Ancient Imperial Colosseum & Forum Map (羅馬帝國古蹟競技場與萬神殿地圖)", "Amsterdam Historic Canals & Windmill Trail (阿姆斯特丹運河自行車與風車步道)", "Iceland Golden Circle Waterfalls & Geysers (冰島黃金圈瀑布與間歇泉自駕環島)", "Jiufen Mountain Village & Gold Mine Historic Trail (台灣九份山城老街與黃金神社步道)", "San Francisco Cable Car & Golden Gate Coast (舊金山叮叮車與金門大橋海灣地圖)", "Barcelona Gaudi Architecture & Beach Promenade (巴塞隆納高第建築聖家堂與海灘)", "Venice Grand Canal & Historic Island Gondola Map (威尼斯大運河與彩色島水上導覽)", "Grand Canyon National Park Rim Trail & River (美國大峽谷國家公園步道與科羅拉多河)", "Kumano Kodo Ancient Pilgrimage Mountain Trail (日本熊野古道世界遺產參拜健行路線)", "Bangkok Riverside Temples & Floating Market (曼谷湄南河畔大皇宮與水上市場地圖)", "Hawaii Oahu Island Surfing & Volcano Coastal Trail (夏威夷歐胡島衝浪海灘與火山海岸)", "Edinburgh Royal Mile & Castle Highlands Gateway (愛丁堡皇家哩大道與蘇格蘭古堡)", "Alishan Sunrise Railway & Giant Cedar Trees Route (阿里山祝山日出鐵道與巨木群棧道)"], "16": ["a cute astronaut kitten holding a glowing star (抱著發光星星的太空小貓)", "a sleepy red panda hugging a bamboo thermos (抱著竹筒保溫杯打瞌睡的小貓熊)", "a steampunk aviator corgi with bronze goggles (戴著黃銅飛行護目鏡的柯基犬)", "a chubby white seal dressed in a shark costume (穿著鯊魚連身睡衣的圓滾滾海豹)", "a little mushroom sprite with dewdrops and clover (頂著雨滴與幸運草的蘑菇小精靈)", "a cyberpunk bunny hacker with a holographic screen (戴著發光全息眼鏡的賽博龐克兔)", "a barista shiba inu holding a latte art coffee (端著拉花咖啡杯的柴犬咖啡師)", "a baby dinosaur wearing a cracked eggshell helmet (戴著破裂蛋殼頭盔的恐龍寶寶)", "a sleepy koala wrapped in a warm knitted blanket (裹著彩色粗毛線毯的嗜睡無尾熊)", "a dessert baker duckling with a strawberry on head (頭頂頂著大草莓的甜點烘焙小鴨)", "a midnight owl wizard with a tiny spellbook and wand (拿著微縮魔法書與小魔杖的貓頭鷹法師)", "a cheerful otter holding a shining clam pearl (捧著發光大蛤蜊珍珠的快樂小水獺)", "a samurai Shiba Inu with a bamboo katana on back (背著竹製武士刀的柴犬小浪人)", "a tiny cloud angel with glowing golden halo (頂著金色發光光環的微縮棉花糖雲朵天使)", "an arctic fox wearing a fluffy winter pompom beanie (戴著毛球毛線帽的雪白北極狐)", "a bubble tea hamster sipping a boba straw (抱著超大珍珠奶茶大口吸珍珠的倉鼠)", "a retro gamer teddy bear holding a pixel handheld (拿著復古薄荷綠掌上遊戲機的泰迪熊)", "a camping raccoon with a mini backpack and lantern (揹著登山包手提復古油燈的露營浣熊)", "a fortune cat maneki-neko with cherry blossom kimono (穿著粉嫩櫻花和服的招財貓咪)", "a cosmic alien octopus with galaxy translucent tentacles (擁有半透明星空觸手的星際外星章魚)"], "17": ["antique brass pocket watch (古老黃銅懷錶) | a glowing steampunk clockwork city and floating library (發光齒輪城市與漂浮圖書館)", "vintage Edison light bulb (復古愛迪生燈泡) | a magical bonsai tree village with fireflies (螢火蟲飛舞的發光微縮盆栽樹屋村落)", "freshly sliced kiwi fruit (切開的新鮮奇異果) | a miniature lush tropical rainforest with cascading waterfall (隱藏在果肉裡的熱帶雨林與瀑布)", "an old leather book (厚重的古老皮質精裝書) | an enchanted fairy tale kingdom with stone bridges and castles (浮現城堡與石橋的魔法童話王國)", "cracked chicken eggshell (裂開的白蛋殼) | a tiny cozy bakery kitchen with aroma steam (香氣蒸氣瀰漫的微縮烘焙廚房)", "classic crystal snow globe (古典水晶雪花球) | an active miniature volcanic island with glowing lava (正在噴發微縮熔岩的熱帶火山島)", "transparent glass teardrop (透明玻璃水滴) | a deep ocean coral reef with colorful tropical clownfish (色彩斑斕的珊瑚礁與小丑魚生態)", "hollow bamboo stalk (中空的青竹竹節) | a serene Japanese tea house with zen rock garden (帶有枯山水石庭的微縮日式茶室)", "giant vintage camera lens (巨大的復古相機鏡頭) | an observatory stargazing room with celestial telescope (設有星空天文望遠鏡的觀星穹頂室)", "halved ripe avocado (對切的熟成酪梨) | a hidden golden Incan treasure temple inside the stone pit (果核中隱藏的印加黃金寶藏神廟)", "antique wooden radio (古董木質收音機) | a miniature jazz band playing under warm dim stage light (微縮爵士樂團在暖黃舞台上熱情演奏)", "cracked coconut shell (破開的棕櫚椰子殼) | a tropical white sand beach with turquoise lagoon and hammocks (帶有吊床的夢幻白沙灘與潟湖)", "vintage violin body (古典小提琴琴身內部) | a grand classical symphony concert hall with tiered balconies (金碧輝煌的古典交響樂音樂廳)", "ceramic retro teapot (復古彩繪陶瓷茶壺) | an underwater Atlantis sunken palace with glowing ruins (長滿海草與發光遺跡的亞特蘭提斯水下宮殿)", "cracked walnut shell (裂開的核桃硬殼) | an elven treehouse village with rope bridges and lantern lights (精靈的繩橋樹屋村落與暖黃吊燈)", "glass hourglass timer (雙球玻璃沙漏) | two contrasting worlds: sunny desert above, snowy pine forest below (上半部金黃沙漠與下半部白雪松林)", "retro CRT television (復古大頭CRT映像管電視) | a cyberpunk neon Tokyo alleyway with flying delivery drones (雨夜賽博龐克東京巷弄與飛行無人機)", "antique copper coffee grinder (古董手搖黃銅磨豆機) | a miniature coffee plantation with farmers harvesting red cherries (正在採收紅果的微型高山咖啡莊園)", "polished geode amethyst rock (切開的天然紫水晶晶洞) | a futuristic crystalline space colony with monorail tracks (穿梭著單軌列車的未來水晶太空基地)", "vintage postage envelope (拆封的復古牛皮紙信封) | a bustling miniature European postal railway station (蒸汽火車進站的繁華歐洲微縮郵政車站)"], "18": ["a Nordic wooden multi-level cat tree tower (北歐風木質多層貓跳台)", "a minimalist mid-century modern ergonomic office chair (極簡中世紀人體工學人體辦公椅)", "an automated hydroponic indoor herb garden kit (室內智慧水耕蔬菜植物種植機)", "a lightweight aluminum solo camping pop-up tent (輕量化鋁合金單人戶外露營帳篷)", "a vintage mechanical wall clock with gears and weights (帶有齒輪重錘的復古木製機械壁鐘)", "a DIY espresso wooden knock box and tamp station (手工木質填壓座與咖啡渣敲粉盒)", "a compact multi-tier bamboo kitchen spice rack (多層多功能天然竹製廚房調味料架)", "a flat-pack acoustic plywood electric guitar kit (扁平包裝可組裝電吉他套件)", "a portable outdoor folding fire pit grill (便攜式不鏽鋼戶外折疊焚火台烤肉架)", "a children's wooden balance bike with rubber wheels (兒童木製雙輪滑步車平衡車)", "a modular honeycomb hexagonal wall bookshelf (六角蜂巢式模組化幾何壁掛書架)", "a DIY wooden solar-powered miniature windmill (太陽能驅動DIY木質拼裝荷蘭風車)", "a wooden mechanical telescope with brass tripod (配有黃銅三腳架的木製天文望遠鏡)", "a retro arcade cabinet flat-pack assembly kit (復古街機遊戲機台扁平組裝套件)", "a foldable wooden camping deck chair with canvas (戶外便攜式實木帆布折疊休閒躺椅)", "a multi-functional standing laptop desk converter (氣壓升降多功能站立式筆電工作台)", "a custom mechanical macro keyboard pad kit (客製化機械快捷小鍵盤外殼與電路板)", "an automatic pet feeder with portion dispenser (定時定量智慧寵物自動餵食器)", "an adjustable wooden artist painting studio easel (多角度可調節專業實木美術繪畫畫架)", "a wooden birdhouse feeder with roof tiles (附帶斜頂防水木瓦的戶外庭園鳥屋)"], "19": ["Shirakawa-go Gassho-zukuri thatched village in Japan (日本白川鄉合掌村童話木屋群)", "Taipei 101 and Xinyi District city skyline (台北101與信義區城市天際線)", "Mount Fuji with Chureito Pagoda and cherry blossoms (日本富士山與忠靈塔五重塔景觀)", "European Alpine lakeside castle with mountain reflection (歐洲阿爾卑斯山湖畔古堡與倒影)", "Kiyomizu-dera wooden temple and historic slope in Kyoto (京都清水寺舞台與二年坂古街)", "dramatic coastal lighthouse standing on rocky ocean cliff (矗立於海岬懸崖上的紅白燈塔)", "New York Central Park Bow Bridge and autumn trees (紐約中央公園弓橋與林蔭步道)", "Jiufen mountain old street with glowing lanterns (九份山城石階老街與紅色燈籠步道)", "Hallstatt lakefront wooden houses in Austria (奧地利哈修塔特湖畔木屋明信片景致)", "Paris Eiffel Tower viewed across the Seine River (塞納河對岸眺望的巴黎艾菲爾鐵塔)", "Swiss Zermatt village with the Matterhorn peak (瑞士策馬特小鎮與馬特洪峰雄姿)", "Banff National Park Moraine Lake with turquoise water (加拿大班夫國家公園夢蓮湖與十峰山)", "Venice Grand Canal with historic marble palaces (威尼斯大運河兩岸古典大理石宮殿)", "London Tower Bridge crossing the River Thames (橫跨泰晤士河的倫敦塔橋全景)", "Golden Gate Bridge enveloped in shifting coastal fog (穿梭在太平洋海霧中的舊金山金門大橋)", "Sun Moon Lake with Ci'en Pagoda on mountain crest (台灣日月潭湖光山色與慈恩塔晨霧)", "Amsterdam canal townhouses with arched stone bridge (阿姆斯特丹山牆運河街屋與拱橋)", "Iceland black sand beach with basalt sea stacks (冰島維克黑沙灘與玄武岩海蝕柱)", "Taroko Gorge marble cliffs and suspension footbridge (太魯閣國家公園大理石峽谷與吊橋)", "Santorini white cliffside villas overlooking Aegean sea (希臘聖托里尼懸崖白色圓頂別墅群)"], "20": ["a classic turquoise Volkswagen Beetle parked in a forest (停在森林深處的復古藍綠金龜車)", "a vintage red British telephone booth on a cobblestone street (鵝卵石街角的復古紅色電話亭)", "an antique brass diving helmet resting on the ocean floor (沉睡在海底的古老黃銅潛水頭盔)", "an abandoned steampunk locomotive train overgrown with vines (被藤蔓與青苔包圍的廢棄蒸汽火車頭)", "an ornate carousel horse in an old forgotten amusement park (廢棄遊樂園裡的華麗彩繪旋轉木馬)", "a retro mint-green rotary telephone on a dusty wooden desk (老舊木桌上斑駁的復古轉盤電話機)", "an antique leather Chesterfield armchair with worn cracks (皮革龜裂斑駁的古董雀斯特菲爾德沙發)", "a weathered wooden fishing boat stranded on a rocky shoreline (擱淺在岩石海岸邊的風化斑駁老漁船)", "a vintage gas station pump with peeling enamel paint (荒野公路邊油漆剝落的復古老式加油機)", "an abandoned grand piano in a decaying historic ballroom (老舊廢棄舞廳中央落滿灰塵的三角平台鋼琴)", "a rusty vintage Vespa scooter parked against a brick wall (停在紅磚牆邊生鏽褪色的經典偉士牌機車)", "an antique brass balance scale with oxidation patina (長滿古銅綠氧化痕跡的古董天平秤)", "an old sea chest trunk with tarnished iron straps (帶有生鏽鐵件邊框的海盜老航海木箱)", "a vintage jukebox with cracked neon tubes in a diner (廢棄美式公路餐廳裡落灰的復古點唱機)", "a rustic barn wooden door with a rusty iron padlock (掛著巨大生鏽鐵掛鎖的老舊穀倉原木大門)", "an antique pocket compass with cracked glass and patina (指南針玻璃碎裂且指針泛黃的航海羅盤)", "a neglected vintage typewriter with rusted levers (鍵桿鏽蝕落滿厚厚灰塵的經典老式打字機)", "a retro 1950s refrigerator with worn chrome handle (外表刮傷掉漆但帶有鍍鉻手把的50年代老冰箱)", "an old iron park bench with peeling paint under autumn trees (秋天落葉下油漆層層脫落的鑄鐵公園長椅)", "an ancient stone sundial covered in green moss and lichen (長滿青苔與地衣的古老花園石雕日晷)"]};

    function renderPromptWithSubject(num, rawPrompt, subject) {
        if (!rawPrompt) return '';
        let text = rawPrompt;
        const val = (subject || '').trim();
        if (num === '10') {
            const parts = val.split('|').map(s => s.trim()).filter(Boolean);
            if (parts.length >= 2) {
                text = text.replace('[物件A]', parts[0]).replace('[物件B]', parts[1]);
            } else {
                text = text.replace('[物件A] placed directly side-by-side with [物件B]', val || 'Object A and Object B');
            }
        } else if (num === '11') {
            const parts = val.split('|').map(s => s.trim()).filter(Boolean);
            if (parts.length >= 2) {
                text = text.replace('[主體]', parts[0]);
                text = text.replace(/\[質地[^\]]*\]/g, parts[1]);
            } else {
                text = text.replace('[主體]', val);
                text = text.replace(/\[質地[^\]]*\]/g, 'frosted iridescent glass');
            }
        } else if (num === '17') {
            const parts = val.split('|').map(s => s.trim()).filter(Boolean);
            if (parts.length >= 2) {
                text = text.replace('[外殼物件]', parts[0]).replace('[內部細節]', parts[1]);
            } else {
                text = text.replace('[外殼物件]', val).replace('[內部細節]', 'a glowing miniature fantasy world');
            }
        } else {
            text = text.replace(/\[[^\]]+\]/g, val);
        }
        return text;
    }

    function onSelectCardOption(num, selectedVal) {
        const inp = document.getElementById('subject-' + num);
        if (inp) inp.value = selectedVal;
        updateSinglePrompt(num);
    }

    function updateSinglePrompt(num) {
        const inp = document.getElementById('subject-' + num);
        const pool = GEMINI_CARD_OPTIONS[num] || [];
        const fallback = pool.length ? pool[0] : 'Vintage Camera';
        const subject = inp && inp.value.trim() ? inp.value.trim() : fallback;
        const raw = RAW_GEMINI_PROMPTS[num] || '';
        const rendered = renderPromptWithSubject(num, raw, subject);
        const box = document.getElementById('prompt-box-' + num);
        if (box) box.textContent = rendered;
    }

    function randomizeSingleSubject(num) {
        const sel = document.getElementById('select-' + num);
        const inp = document.getElementById('subject-' + num);
        const pool = GEMINI_CARD_OPTIONS[num] || [];
        if (!pool.length) return;
        let nextIdx = 0;
        if (sel && sel.options.length > 1) {
            // 切換到下一個不同的合理選項
            const cur = sel.selectedIndex;
            let step = Math.floor(Math.random() * (pool.length - 1)) + 1;
            nextIdx = (cur + step) % pool.length;
            sel.selectedIndex = nextIdx;
        } else {
            nextIdx = Math.floor(Math.random() * pool.length);
        }
        const chosen = pool[nextIdx];
        if (inp) inp.value = chosen;
        updateSinglePrompt(num);
    }

    function randomizeGlobalGeminiSubject() {
        for (let i = 1; i <= 20; i++) {
            const num = String(i).padStart(2, '0');
            randomizeSingleSubject(num);
        }
    }

    function filterGeminiCategory(cat, btn) {
        document.querySelectorAll('.gemini-tab-btn').forEach(b => {
            b.style.borderColor = '#cbd5e1';
            b.style.background = '#f8fafc';
            b.style.color = '#475569';
        });
        if (btn) {
            btn.style.borderColor = '#4338ca';
            btn.style.background = '#4338ca';
            btn.style.color = '#ffffff';
        }
        document.querySelectorAll('.gemini-prompt-card').forEach(card => {
            if (cat === 'all' || card.getAttribute('data-cat') === cat) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    function copyGeminiPrompt(btn, elemId) {
        const elem = document.getElementById(elemId);
        if (!elem) return;
        const text = elem.innerText || elem.textContent;
        const orig = btn.innerText;
        const done = () => {
            btn.innerText = '✅ 已複製！貼給 Gemini 立即出圖';
            setTimeout(() => { btn.innerText = orig; }, 2200);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done).catch(() => { fallbackCopyTextToClipboard(text); done(); });
        } else {
            fallbackCopyTextToClipboard(text);
            done();
        }
    }

    let geminiPromptsInitialized = false;
    function initializeGeminiPrompts() {
        if (!geminiPromptsInitialized) {
            for (let i = 1; i <= 20; i++) {
                const num = String(i).padStart(2, '0');
                const sel = document.getElementById('select-' + num);
                const pool = GEMINI_CARD_OPTIONS[num] || [];
                if (sel && pool.length) {
                    sel.innerHTML = pool.map(item => `<option value="${item}">${item}</option>`).join('');
                }
                updateSinglePrompt(num);
            }
            geminiPromptsInitialized = true;
        }
        const nameEl = document.getElementById('geminiPromptsStudentName');
        if (nameEl && (!nameEl.value || nameEl.value === '匿名')) {
            const st = localStorage.getItem('studentName');
            nameEl.value = (st && st !== '匿名') ? st : getDefaultSystemUserName();
        }
    }



// === SPLIT SCRIPT ===


function scrollToTopForceGlobal() {
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
}
window.addEventListener('DOMContentLoaded', () => {
    scrollToTopForceGlobal();
    setTimeout(scrollToTopForceGlobal, 50);
    setTimeout(scrollToTopForceGlobal, 200);
});
window.addEventListener('load', () => {
    scrollToTopForceGlobal();
    setTimeout(scrollToTopForceGlobal, 100);
    setTimeout(scrollToTopForceGlobal, 400);
});
window.addEventListener('pageshow', (event) => {
    scrollToTopForceGlobal();
    setTimeout(scrollToTopForceGlobal, 80);
});


    
    // ==========================================
    // 📰 24小時世界新聞精準指令抽籤機 (NewsOps 懶人直達版 JS)
    // ==========================================
    const NEWS_SLOT_DATA = {
        cats: [
            {
                id: "ai",
                name: "🤖 AI 技術與大模型",
                searchKw: "AI artificial intelligence LLM OpenAI Nvidia",
                topics: [
                    "OpenAI GPT-5 與 o 系列推理模型最新突破",
                    "Nvidia 次世代 Blackwell AI 晶片與伺服器供應鏈",
                    "Google Gemini 2.5 / Flash 與開源大模型生態進展",
                    "AI Agent 自主智慧體與程式碼工程全自動化",
                    "具身智能 (Embodied AI) 與人形機器人量產商用",
                    "Apple Intelligence 繁體中文與全球生態佈局",
                    "AI 影像/影片生成模型 (Sora/Runway/Nano Banana)",
                    "歐盟與全球 AI 監管法規、版權與資料安全訴訟"
                ]
            },
            {
                id: "finance",
                name: "📈 金融市場與總體經濟",
                searchKw: "financial markets economy stocks Fed interest rate",
                topics: [
                    "美國聯準會 (Fed) 降息決策與美債殖利率動向",
                    "美股科技七巨頭 (Magnificent 7) 財報與股價波動",
                    "台股加權指數多空攻防與台積電千元行情展望",
                    "日本央行 (BOJ) 升息步調與日圓匯率劇烈波動",
                    "全球通膨指數 CPI/PCE 與非農就業景氣指標",
                    "國際黃金與白銀價格創高與避險資金走向",
                    "比特幣與加密貨幣 ETF 資金流向與監管法規",
                    "台灣央行房市信用管制與打炒房政策最新成效"
                ]
            },
            {
                id: "tech",
                name: "💻 科技產業與半導體",
                searchKw: "semiconductor tech TSMC chips hardware ASML",
                topics: [
                    "台積電 2nm 先進製程試產與海外晶圓廠進度",
                    "艾司摩爾 (ASML) High-NA EUV 光刻機出貨動態",
                    "美歐晶片法案補貼落實與全球半導體供應鏈重組",
                    "三星電子與英特爾晶圓代工良率突破與轉型",
                    "SpaceX 星鏈 (Starlink) 低軌通訊與太空經濟商機",
                    "固態電池技術突破與次世代電動車平台競逐",
                    "量子電腦商業化運算試點與超導晶片研發",
                    "旗艦手機處理器高通 Snapdragon 與聯發科天璣大戰"
                ]
            },
            {
                id: "geopolitics",
                name: "🌍 地緣政治與國際外交",
                searchKw: "geopolitics diplomacy international relations world news",
                topics: [
                    "美國新政府對外貿易關稅與國際地緣政策走向",
                    "烏克蘭戰局最新戰況與美歐和平談判斡旋進展",
                    "中東以巴情勢與紅海航運危機停火談判進度",
                    "美中科技戰出口管制與關鍵稀土物資戰略博弈",
                    "兩岸局勢演變與台海周邊軍事外交最新動態",
                    "北約 (NATO) 國防預算佔比提升與防衛戰略部署",
                    "東協 (ASEAN) 經貿整合與全球供應鏈外移佈局",
                    "全球南方國家 (Global South) 與金磚集團擴張影響力"
                ]
            },
            {
                id: "climate",
                name: "🌿 氣候變遷與綠色能源",
                searchKw: "climate renewable energy green transition net zero",
                topics: [
                    "全球極端氣候高溫紀錄與聖嬰/反聖嬰現象監測",
                    "核能復興：小型模組化反應爐 (SMR) 獲科技大廠支持",
                    "OPEC+ 原油減產策略與全球能源市場價格波動",
                    "歐洲碳邊境調整機制 (CBAM) 申報與碳權交易制度",
                    "太陽能光電與離岸風電建置進展與綠電電網韌性",
                    "國際能源署 (IEA) 全球綠能轉型與減碳進程評估",
                    "全球水資源枯竭與半導體高科技產業用水安全",
                    "全球塑膠減量公約與循環經濟最新國際談判"
                ]
            },
            {
                id: "health",
                name: "🏥 生物醫學與公共衛生",
                searchKw: "medical research healthcare biotechnology medicine",
                topics: [
                    "GLP-1 瘦瘦針降脂與慢性心血管疾病擴大適應症",
                    "mRNA 癌症治療疫苗與個人化免疫療法最新臨床",
                    "阿茲海默症新藥減緩認知衰退真實世界追蹤",
                    "Neuralink 腦機介面人體臨床實驗與功能進展",
                    "全球新興呼吸道傳染病監測與次世代疫苗研發",
                    "CRISPR 基因編輯療法突破與罕見遺傳疾病臨床",
                    "醫療 AI 輔助影像判讀與智慧診斷合規落地",
                    "全民健保財務改革與新藥納入健保給付爭議"
                ]
            },
            {
                id: "defense",
                name: "⚔️ 全球防衛與軍事科技",
                searchKw: "defense military technology security aerospace weapons",
                topics: [
                    "軍用無人機蜂群戰術與反制干擾電子防禦系統",
                    "極音速武器試射研發與新一代飛彈防禦網部署",
                    "國家級關鍵基礎設施遭受網路攻擊與資安防禦",
                    "太平洋第一島鏈各國海空聯合軍事演訓動態",
                    "AI 自主武器系統 (AWS) 倫理限制與作戰評估",
                    "國防自主軍工製造擴產與全球彈藥庫存調度",
                    "低軌反衛星武器威脅與太空防禦戰略構想",
                    "各國國防支出攀升對財政與總體經濟之連鎖效應"
                ]
            },
            {
                id: "hiking",
                name: "🏔️ 戶外健行與山林安全",
                searchKw: "hiking mountaineering trail safety outdoor rescue",
                topics: [
                    "台灣百岳登山步道災後修復與入山入園申請現況",
                    "高山迷途搜救案例分析與離線地圖 GPX 導航宣導",
                    "國家公園山屋預約改制與無痕山林 (LNT) 實踐",
                    "超輕量化 (Ultralight) 登山裝備與高山防水防寒科技",
                    "全球著名健行步道 (熊野古道/朝聖之路) 最新規定",
                    "高山衛星 SOS 雙向通訊緊急求救實測與普及",
                    "台灣越野跑與百公里長距離健行賽事熱門動態",
                    "急性高山症 (AMS) 預防藥物與快速高度適應指南"
                ]
            },
            {
                id: "entertainment",
                name: "🎬 文化娛樂與社群浪潮",
                searchKw: "entertainment culture streaming box office social media",
                topics: [
                    "全球串流巨頭打擊寄生帳號與訂閱價格調整策略",
                    "國際級巨星巡迴演唱會帶動的龐大城市經濟效應",
                    "短影音演算法 (TikTok/Reels) 與社群注意力經濟研究",
                    "3A 遊戲大作發布、遊戲引擎升級與硬體效能評測",
                    "AI 生成音樂與數位虛擬人版權法規跨國訴訟",
                    "日圓匯率變動下之全球觀光深度旅遊與消費熱潮",
                    "國際影展黑馬電影與原創影集口碑話題焦點",
                    "知名 Podcast 節目與自媒體社群商業變現新模式"
                ]
            }
        ],
        times: [
            { label: "過去 12 小時", span: "12小時" },
            { label: "過去 24 小時", span: "24小時" },
            { label: "過去 48 小時", span: "48小時" },
            { label: "過去一週", span: "一週" }
        ],
        sources: [
            { label: "所有權威來源", site: "", tag: "所有來源" },
            { label: "Reuters 路透社", site: "site:reuters.com", tag: "路透社" },
            { label: "BBC 國際新聞", site: "site:bbc.com", tag: "BBC" },
            { label: "AP News 美聯社", site: "site:apnews.com", tag: "美聯社" },
            { label: "NY Times 紐約時報", site: "site:nytimes.com", tag: "紐約時報" },
            { label: "The Guardian 衛報", site: "site:theguardian.com", tag: "衛報" },
            { label: "中央社 (CNA)", site: "site:cna.com.tw", tag: "中央社" },
            { label: "鉅亨網 (cnyes)", site: "site:cnyes.com", tag: "鉅亨網" }
        ]
    };

    let newsSlotState = {
        cat: NEWS_SLOT_DATA.cats[0],
        topic: NEWS_SLOT_DATA.cats[0].topics[0],
        time: NEWS_SLOT_DATA.times[1], // 24小時
        src: NEWS_SLOT_DATA.sources[0]  // 預設 所有權威來源
    };

    let newsSlotSpinning = false;

    // 將選中/抽中的 item 同步自動填入自訂輸入欄
    function syncSlotToCustomInput(type, val) {
        const el = document.getElementById(`news-custom-${type}`);
        if (el) el.value = val || '';
    }

    function syncAllSlotsToCustomInputs() {
        if (newsSlotState.cat) {
            syncSlotToCustomInput('cat', newsSlotState.cat.name.replace(/^[^\s]+\s/, ''));
        }
        if (newsSlotState.topic) {
            syncSlotToCustomInput('topic', newsSlotState.topic);
        }
        if (newsSlotState.time) {
            syncSlotToCustomInput('time', newsSlotState.time.label);
        }
        if (newsSlotState.src) {
            syncSlotToCustomInput('src', newsSlotState.src.label);
        }
    }

    // 依據新聞類別，動態填入專屬且合理的主題焦點
    function populateNewsTopicsForCat(catIdx, selectedTopic) {
        const selTopic = document.getElementById('sel-news-topic');
        if (!selTopic) return;
        const cat = NEWS_SLOT_DATA.cats[catIdx] || NEWS_SLOT_DATA.cats[0];
        const topics = cat.topics || [];

        selTopic.innerHTML = topics.map((t, i) => `<option value="${i}">${t}</option>`).join('');

        if (selectedTopic && topics.includes(selectedTopic)) {
            selTopic.value = String(topics.indexOf(selectedTopic));
            newsSlotState.topic = selectedTopic;
        } else {
            selTopic.value = "0";
            newsSlotState.topic = topics[0] || '';
        }
    }

    function initNewsOpsSlots() {
        const selCat = document.getElementById('sel-news-cat');
        if (selCat) {
            selCat.innerHTML = NEWS_SLOT_DATA.cats.map((c, i) => `<option value="${i}">${c.name}</option>`).join('');
            selCat.value = "0";
        }

        // 連動填入第一個類別 (AI) 的主題
        populateNewsTopicsForCat(0);

        const selTime = document.getElementById('sel-news-time');
        if (selTime) {
            selTime.innerHTML = NEWS_SLOT_DATA.times.map((t, i) => `<option value="${i}">${t.label}</option>`).join('');
            selTime.value = "1"; // 預設 24小時
        }

        const selSrc = document.getElementById('sel-news-src');
        if (selSrc) {
            selSrc.innerHTML = NEWS_SLOT_DATA.sources.map((s, i) => `<option value="${i}">${s.label}</option>`).join('');
            selSrc.value = "0"; // 預設 所有權威來源
        }

        const dateBadge = document.getElementById('news-live-date-badge');
        if (dateBadge) {
            const now = new Date();
            dateBadge.textContent = "📅 " + now.toLocaleDateString('zh-TW', { month:'long', day:'numeric', weekday:'short' });
        }

        // 🌟 選到的 item 自動填到自定輸入欄
        syncAllSlotsToCustomInputs();

        initNewsOpsTableStatic();
        updateNewsSlotUI();
    }

    function onManualSelectNewsSlot(type, idxStr) {
        const idx = parseInt(idxStr, 10);
        if (isNaN(idx)) return;
        if (type === 'cat' && NEWS_SLOT_DATA.cats[idx]) {
            newsSlotState.cat = NEWS_SLOT_DATA.cats[idx];
            // 🌟 核心連動：切換新聞類別時，主題下拉選單立即重新填充該類別專屬主題！
            populateNewsTopicsForCat(idx);
            syncSlotToCustomInput('cat', newsSlotState.cat.name.replace(/^[^\s]+\s/, ''));
            syncSlotToCustomInput('topic', newsSlotState.topic);
        }
        if (type === 'topic') {
            const cat = newsSlotState.cat || NEWS_SLOT_DATA.cats[0];
            const topics = cat.topics || [];
            if (topics[idx]) {
                newsSlotState.topic = topics[idx];
                syncSlotToCustomInput('topic', newsSlotState.topic);
            }
        }
        if (type === 'time' && NEWS_SLOT_DATA.times[idx]) {
            newsSlotState.time = NEWS_SLOT_DATA.times[idx];
            syncSlotToCustomInput('time', newsSlotState.time.label);
        }
        if (type === 'src' && NEWS_SLOT_DATA.sources[idx]) {
            newsSlotState.src = NEWS_SLOT_DATA.sources[idx];
            syncSlotToCustomInput('src', newsSlotState.src.label);
        }
        updateNewsSlotUI();
    }

    function onCustomNewsInput(type, val) {
        const trimmed = val.trim();
        if (type === 'cat') {
            if (trimmed) {
                newsSlotState.cat = { id: 'custom', name: trimmed, searchKw: trimmed, topics: [trimmed] };
            } else {
                const sel = document.getElementById('sel-news-cat');
                const idx = sel ? parseInt(sel.value, 10) : 0;
                newsSlotState.cat = NEWS_SLOT_DATA.cats[idx] || NEWS_SLOT_DATA.cats[0];
            }
        } else if (type === 'topic') {
            if (trimmed) {
                newsSlotState.topic = trimmed;
            } else {
                const sel = document.getElementById('sel-news-topic');
                const cat = newsSlotState.cat || NEWS_SLOT_DATA.cats[0];
                const topics = cat.topics || [];
                const idx = sel ? parseInt(sel.value, 10) : 0;
                newsSlotState.topic = topics[idx] || topics[0] || '焦點新聞';
            }
        } else if (type === 'time') {
            if (trimmed) {
                const cleanSpan = trimmed.replace(/^過去\s*/, '');
                newsSlotState.time = { label: trimmed, span: cleanSpan };
            } else {
                const sel = document.getElementById('sel-news-time');
                const idx = sel ? parseInt(sel.value, 10) : 1;
                newsSlotState.time = NEWS_SLOT_DATA.times[idx] || NEWS_SLOT_DATA.times[1];
            }
        } else if (type === 'src') {
            if (trimmed && trimmed !== '所有權威來源' && trimmed !== '所有權威' && trimmed !== '所有來源') {
                newsSlotState.src = { label: trimmed, site: '', tag: trimmed };
            } else {
                const sel = document.getElementById('sel-news-src');
                const idx = sel ? parseInt(sel.value, 10) : 0;
                newsSlotState.src = NEWS_SLOT_DATA.sources[idx] || NEWS_SLOT_DATA.sources[0];
            }
        }
        updateNewsSlotUI();
    }

    function spinNewsSlots() {
        if (newsSlotSpinning) return;
        newsSlotSpinning = true;
        const btn = document.getElementById('btn-spin-news-slots');
        if (btn) btn.disabled = true;

        const started = Date.now();
        const timer = setInterval(() => {
            // 隨機選一個類別，並從該類別綁定的主題中選一個，確保動畫過程邏輯一致
            const rCatIdx = Math.floor(Math.random() * NEWS_SLOT_DATA.cats.length);
            const rCat = NEWS_SLOT_DATA.cats[rCatIdx];
            const rTopic = rCat.topics[Math.floor(Math.random() * rCat.topics.length)];
            const rTime = NEWS_SLOT_DATA.times[Math.floor(Math.random() * NEWS_SLOT_DATA.times.length)];
            const rSrc = NEWS_SLOT_DATA.sources[0]; // 🌟 Default 都是所有權威來源

            const elCat = document.getElementById('slot-news-cat-result');
            const elTopic = document.getElementById('slot-news-topic-result');
            const elTime = document.getElementById('slot-news-time-result');
            const elSrc = document.getElementById('slot-news-src-result');

            if (elCat) elCat.textContent = rCat.name;
            if (elTopic) elTopic.textContent = rTopic;
            if (elTime) elTime.textContent = rTime.label;
            if (elSrc) elSrc.textContent = rSrc.label;

            if (Date.now() - started >= 1200) {
                clearInterval(timer);
                const finalCatIdx = Math.floor(Math.random() * NEWS_SLOT_DATA.cats.length);
                const finalCat = NEWS_SLOT_DATA.cats[finalCatIdx];
                const finalTopic = finalCat.topics[Math.floor(Math.random() * finalCat.topics.length)];

                newsSlotState.cat = finalCat;
                newsSlotState.topic = finalTopic;
                newsSlotState.time = NEWS_SLOT_DATA.times[Math.floor(Math.random() * NEWS_SLOT_DATA.times.length)];
                // 🌟 Default 都是所有權威來源
                newsSlotState.src = NEWS_SLOT_DATA.sources[0];

                // 同步類別下拉選單
                const sCat = document.getElementById('sel-news-cat');
                if (sCat) sCat.value = String(finalCatIdx);

                // 🌟 連動重整主題下拉選單，並選定抽中的該類別主題！
                populateNewsTopicsForCat(finalCatIdx, finalTopic);

                const sTime = document.getElementById('sel-news-time');
                if (sTime) sTime.value = String(NEWS_SLOT_DATA.times.indexOf(newsSlotState.time));
                const sSrc = document.getElementById('sel-news-src');
                if (sSrc) sSrc.value = "0";

                // 🌟 選到的 item 自動填到自定輸入欄
                syncAllSlotsToCustomInputs();

                updateNewsSlotUI();
                newsSlotSpinning = false;
                if (btn) btn.disabled = false;
            }
        }, 80);
    }

    function buildCurrentNewsMainPrompt() {
        const catName = newsSlotState.cat ? newsSlotState.cat.name.replace(/^[^\s]+\s/, '') : '全球';
        const topic = newsSlotState.topic || '重要頭條';
        let timeSpan = newsSlotState.time ? (newsSlotState.time.span || newsSlotState.time.label) : '24小時';
        timeSpan = timeSpan.replace(/^過去\s*/, '');
        const isAllSources = !newsSlotState.src || newsSlotState.src.tag === '所有來源' || newsSlotState.src.label === '所有權威來源' || newsSlotState.src.label === '所有權威';
        const srcTag = isAllSources ? '' : `，來源限定 ${newsSlotState.src.tag || newsSlotState.src.label}`;

        return `請幫我整理過去 ${timeSpan} 內【${catName}】領域最重大的 10 則【${topic}】頭條新聞${srcTag}，並提供每則的一句核心摘要與深度影響解析。`;
    }

    function buildCurrentGoogleSearchCmd() {
        const catKw = newsSlotState.cat ? newsSlotState.cat.searchKw : 'world news';
        const topic = newsSlotState.topic || '';
        const srcSite = newsSlotState.src && newsSlotState.src.site ? `${newsSlotState.src.site} ` : '';
        const now = new Date();
        const yesterday = new Date(now - 86400000);
        const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
        return `"${topic}" ${catKw} after:${ymd(yesterday)} ${srcSite}`.trim();
    }

    function updateNewsSlotUI() {
        const elCat = document.getElementById('slot-news-cat-result');
        const elTopic = document.getElementById('slot-news-topic-result');
        const elTime = document.getElementById('slot-news-time-result');
        const elSrc = document.getElementById('slot-news-src-result');

        if (elCat && newsSlotState.cat) elCat.textContent = newsSlotState.cat.name;
        if (elTopic && newsSlotState.topic) elTopic.textContent = newsSlotState.topic;
        if (elTime && newsSlotState.time) elTime.textContent = newsSlotState.time.label;
        if (elSrc && newsSlotState.src) elSrc.textContent = newsSlotState.src.label;

        const mainPromptBox = document.getElementById('news-main-prompt-box');
        const mainPrompt = buildCurrentNewsMainPrompt();
        if (mainPromptBox) mainPromptBox.textContent = mainPrompt;

        const status = document.getElementById('news-main-copy-status');
        if (status) status.textContent = '';

        // 更新折疊區的 5 款卡片
        renderMoreNewsCards();
    }

    function renderMoreNewsCards() {
        const container = document.getElementById('news-cards-output');
        if (!container) return;

        const catName = newsSlotState.cat ? newsSlotState.cat.name.replace(/^[^\s]+\s/, '') : '全球';
        const topic = newsSlotState.topic || '重要頭條';
        let timeSpan = newsSlotState.time ? (newsSlotState.time.span || newsSlotState.time.label) : '24小時';
        timeSpan = timeSpan.replace(/^過去\s*/, '');
        const googleCmd = buildCurrentGoogleSearchCmd();
        const isAllSources = !newsSlotState.src || newsSlotState.src.tag === '所有來源' || newsSlotState.src.label === '所有權威來源' || newsSlotState.src.label === '所有權威';
        const srcTag = isAllSources ? '' : `，來源限定 ${newsSlotState.src.tag || newsSlotState.src.label}`;

        const extraCmds = [
            {
                type: '🔍 Google 精準搜尋指令',
                cmd: googleCmd,
                desc: '貼入 Google 搜尋列，利用 after: 與 site: 精準過濾最新報導'
            },
            {
                type: '📰 多角度深度立場分析',
                cmd: `針對過去 ${timeSpan} 內「${topic}」新聞，請分別整理：① 核心事件摘要 ② 各國或各方立場與反應 ③ 預期後續市場與社會影響${srcTag}。`,
                desc: '用於深度透析事件脈絡與利益衝突'
            },
            {
                type: '📊 關鍵數據與市場指標',
                cmd: `過去 ${timeSpan} 內，在「${topic}」相關領域最重要的數據變動或市場指標是什麼？請列出 3 個關鍵數字並解析其代表意義。`,
                desc: '迅速掌握量化數據與市場指標'
            },
            {
                type: '⚡ 30 秒即時速報格式',
                cmd: `以「極簡即時速報」格式整理過去 ${timeSpan} 的「${topic}」即時動態，每則嚴格不超過 30 字，列出最多 10 則精要${srcTag}。`,
                desc: '適合手機碎片時間快速瀏覽重點'
            },
            {
                type: '🌐 Google Trends 爆發熱搜話題',
                cmd: `Google Trends Global Real-time — 搜尋 "${topic}" 並篩選過去 24 小時 Breakout 爆發話題`,
                desc: '探測社群討論熱門爆點與最新熱搜'
            }
        ];

        container.innerHTML = extraCmds.map(c => `
            <div class="news-card" style="background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:14px; text-align:left; box-shadow:0 2px 8px rgba(0,0,0,0.03);">
                <div style="font-size:12px; font-weight:800; color:#0284c7; margin-bottom:6px;">${c.type}</div>
                <div style="font-family:Menlo,monospace; font-size:12.5px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:10px; margin-bottom:8px; word-break:break-word; color:#1e293b;">${c.cmd}</div>
                <div style="font-size:11.5px; color:#64748b; margin-bottom:10px;">${c.desc}</div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button type="button" class="copy-btn" onclick="copyNewsGenericPrompt(this, \`${c.cmd.replace(/`/g, '\`')}\`)" style="flex:1; padding:8px 10px; font-size:12px; font-weight:700; border-radius:6px; border:none; background:#0f172a; color:#fff; cursor:pointer;">📋 複製</button>
                    <button type="button" onclick="window.open('https://gemini.google.com/', '_blank')" style="padding:8px 10px; font-size:12px; font-weight:700; border-radius:6px; border:1px solid #cbd5e1; background:#f8fafc; color:#334155; cursor:pointer;">✨ Gemini</button>
                </div>
            </div>
        `).join('');
    }

    async function copyNewsSlotMain(btn) {
        const text = buildCurrentNewsMainPrompt();
        const status = document.getElementById('news-main-copy-status');
        try {
            await navigator.clipboard.writeText(text);
            if (status) status.innerText = '✅ 已複製新聞指令！點右側按鈕可一鍵直達 Gemini 或 ChatGPT 貼上。';
        } catch (_) {
            const ta = document.createElement('textarea');
            ta.value = text; document.body.appendChild(ta);
            ta.select(); document.execCommand('copy');
            document.body.removeChild(ta);
            if (status) status.innerText = '✅ 已複製新聞指令！點右側按鈕可一鍵直達 Gemini 或 ChatGPT 貼上。';
        }
        if (btn) {
            const orig = btn.innerText;
            btn.innerText = '✅ 已成功複製！';
            btn.style.background = '#16a34a';
            setTimeout(() => {
                btn.innerText = orig;
                btn.style.background = '#0f172a';
            }, 2000);
        }
    }

    function openNewsGeminiDirect() {
        const text = buildCurrentNewsMainPrompt();
        copyNewsSlotMain(null);
        window.open('https://gemini.google.com/', '_blank');
    }

    function openNewsChatGPTDirect() {
        const text = buildCurrentNewsMainPrompt();
        copyNewsSlotMain(null);
        window.open('https://chatgpt.com/', '_blank');
    }

    function openNewsGoogleDirect() {
        const cmd = buildCurrentGoogleSearchCmd();
        window.open(`https://www.google.com/search?q=${encodeURIComponent(cmd)}`, '_blank');
    }

    async function copyNewsGenericPrompt(btn, text) {
        try {
            await navigator.clipboard.writeText(text);
        } catch (_) {
            const ta = document.createElement('textarea');
            ta.value = text; document.body.appendChild(ta);
            ta.select(); document.execCommand('copy');
            document.body.removeChild(ta);
        }
        if (btn) {
            const orig = btn.innerText;
            btn.innerText = '✅ 已複製';
            btn.style.background = '#16a34a';
            setTimeout(() => {
                btn.innerText = orig;
                btn.style.background = '#0f172a';
            }, 1500);
        }
    }

    function initNewsOpsTableStatic() {
        const tbody = document.querySelector('#news-ref-table tbody');
        if (!tbody || tbody.children.length > 0) return;
        const now = new Date();
        const yesterday = new Date(now - 86400000);
        const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
        const ydayStr = ymd(yesterday);

        const refRows = [
            {need:'全方位懶人包', cmd:`總結最近 24 小時全球發生的大事，包含政治、科技與經濟各一則。`, desc:'適合每日晨間快速掌握'},
            {need:'特定領域追蹤', cmd:`搜尋過去 24 小時內與 Nvidia 或 OpenAI 相關的最新國際新聞。`, desc:'替換公司/人物名稱即可'},
            {need:'多角度對比', cmd:`針對 [某國際事件]，請列出過去一天內路透社與美聯社的不同報導重點。`, desc:'比較媒體立場差異'},
            {need:'數據與股市', cmd:`過去 24 小時內，全球金融市場最顯著的變動與相關新聞為何？`, desc:'適合盤前盤後研究'},
            {need:'Google 搜尋', cmd:`world news after:${ydayStr}`, desc:'直接貼入 Google 搜尋列'},
            {need:'指定媒體', cmd:`world news site:bbc.com after:${ydayStr}`, desc:'限定 BBC 報導'},
            {need:'排除雜訊', cmd:`world news -sports after:${ydayStr}`, desc:'去除體育相關報導'},
            {need:'Google Trends', cmd:`Google Trends Global Real-time`, desc:'看 24h 搜尋量爆升話題'}
        ];

        refRows.forEach(r => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td style="padding:10px 12px; border-bottom:1px solid #e2e8f0;"><strong>${r.need}</strong></td><td style="padding:10px 12px; border-bottom:1px solid #e2e8f0; font-family:Menlo,monospace; color:#0369a1; cursor:pointer;" title="點擊複製">${r.cmd}</td><td style="padding:10px 12px; border-bottom:1px solid #e2e8f0; color:#64748b;">${r.desc}</td>`;
            tr.querySelector('td:nth-child(2)').onclick = () => copyNewsGenericPrompt(null, r.cmd);
            tbody.appendChild(tr);
        });
    }


    // ==========================================
    // 🍌 Google Gemini Nano Banana：18 大指令邏輯
    // ==========================================
    const BANANA_TEMPLATES = {"01": "使用這個 Google 地圖座標 [主體] 生成等距視角的 3D 建築圖像，以遊戲主題公園風格呈現，並套疊在原始地圖上。", "02": "請畫出這張地圖中 [主體] 的真實世界第一人稱視角，光影逼真且細節豐富。", "03": "觀察這張食品照片，識別 [主體] 中所有可能的原料與配料，分別放置在碗或碟中，搭配調味料與香料，俯拍角度（Knolling Flat Lay），背景為淺木紋與白色乾淨桌面。", "04": "根據這張圖片，繪製 [主體] 的 3D 立體剖面設計圖，以高擬真方式清晰展現內部構造層次，並附精準的英文標註名稱與功能說明箭頭。", "05": "將這張照片轉為四格繪畫過程教學圖，主題為 [主體]：第一步鉛筆線稿草圖、第二步填入底色固有色、第三步加上光影與層次陰影、第四步完成細緻豐富的彩色插畫。", "06": "請仔細修復這張舊照片：去除刮痕、摺痕與雜點，提升清晰度，並為 [主體] 進行自然細膩的上色，還原真實自然的皮膚色澤與場景光影。", "07": "請將第一張人物照片中的服裝，完美替換為 [主體] 的版型與款式，生成高畫質真實全身照片。必須 100% 保留第一張人物的五官特徵、臉型髮型、身形比例與站立姿勢。", "08": "將這張 [主體] 的 2D 平面圖，轉換為逼真寫實的 3D 立體等距建築模型。場景擺放在木質設計工作桌面上，呈現出設計圖紙與微縮實體模型同時對照的展示效果。", "09": "請將上傳的圖片進行深度多圖融合：[主體]，嚴格統一所有素材的光源方向、透視比例、色溫與人物在地面上的自然投影，生成毫無合成瑕疵的電影級真實照片。", "10": "將提供的設計圖稿套用到 [主體]，呈現逼真的曲面貼合、透光材質、環境反射與真實立體陰影，生成專業電商與雜誌廣告級商品展示 Mockup。", "11": "請將這張房間照片改造為 [主體]，嚴格保留原本空間結構、天花板高度與門窗採光位置，生成高擬真室內設計完工效果圖。", "12": "將這張商業廣告視覺的主體產品，轉換置入於 [主體] 中，保留產品本體細節無失真，完美融合整體節慶氛圍與行銷宣傳視覺。", "13": "（在編輯器點選目標物件後輸入）[主體]", "14": "[主體]", "15": "[主體]", "16": "把這張圖拆成圖層：[主體]，除了背景之外每層都是透明背景，大小和位置都跟原圖一樣。", "17": "[主體]", "18": "[主體]"};

    function onSelectBananaOption(num, val) {
        const inp = document.getElementById("banana-subject-" + num);
        if (inp) {
            inp.value = val;
            updateBananaPrompt(num);
        }
    }

    function updateBananaPrompt(num) {
        const inp = document.getElementById("banana-subject-" + num);
        const box = document.getElementById("banana-prompt-box-" + num);
        const template = BANANA_TEMPLATES[num];
        if (inp && box && template) {
            const val = inp.value.trim() || "指定主題";
            box.innerText = template.replace("[主體]", val);
        }
    }

    function randomizeBananaCard(num) {
        const sel = document.getElementById("banana-select-" + num);
        if (!sel || sel.options.length <= 1) return;
        const currentIdx = sel.selectedIndex;
        let newIdx = Math.floor(Math.random() * sel.options.length);
        if (newIdx === currentIdx) {
            newIdx = (newIdx + 1) % sel.options.length;
        }
        sel.selectedIndex = newIdx;
        onSelectBananaOption(num, sel.value);
    }

    function randomizeAllBananaCards() {
        for (let i = 1; i <= 18; i++) {
            const num = (i < 10 ? "0" : "") + i;
            randomizeBananaCard(num);
        }
    }

    // ==========================================
    // 🎨 我的臉就是貼圖！AI 專屬 LINE 貼圖製作大師 JS
    // ==========================================
    const STICKER_SLIDES_DATA = [
        { num: 1, file: "139988_0.jpg", title: "今天要做什麼？AI 專屬貼圖製作流程" },
        { num: 2, file: "139989_0.jpg", title: "今天會完成的三個作品：Q版/動物分身/真人搞笑" },
        { num: 3, file: "139990_0.jpg", title: "三套 LINE 心情貼圖範例展示（搞笑版/工作版/溫馨版）" },
        { num: 4, file: "139991_0.jpg", title: "ChatGPT 手機操作步驟示意圖" },
        { num: 5, file: "139992_0.jpg", title: "單元一：LINE 心情貼圖規劃指令" },
        { num: 6, file: "139993_0.jpg", title: "選出你最喜歡的貼圖風格：8 大風格對照" },
        { num: 7, file: "139994_0.jpg", title: "單元一：前四個表情生成指令（2x2 正方形去背）" },
        { num: 8, file: "139995_0.jpg", title: "單元一：後四個表情生成指令（第五到第八張）" },
        { num: 9, file: "139996_0.jpg", title: "Q版心情貼圖成品效果展示" },
        { num: 10, file: "139997_0.jpg", title: "單元二：製作我的動物分身貼圖" },
        { num: 11, file: "139998_0.jpg", title: "ChatGPT 手機上傳照片操作指引" },
        { num: 12, file: "139999_0.jpg", title: "單元二：AI 推薦專屬動物分身寵物指令" },
        { num: 13, file: "140000_0.jpg", title: "動物分身畫風選擇：8 大風格" },
        { num: 14, file: "140001_0.jpg", title: "單元二：動物分身前四格表情指令" },
        { num: 15, file: "140002_0.jpg", title: "動物分身貼圖效果展示" },
        { num: 16, file: "140003_0.jpg", title: "單元二：動物分身後四格表情指令" },
        { num: 17, file: "140004_0.jpg", title: "單元三：製作真人搞笑大頭 LINE 貼圖" },
        { num: 18, file: "140005_0.jpg", title: "真人搞笑貼圖手機操作步驟" },
        { num: 19, file: "140006_0.jpg", title: "單元三：真人大頭搞笑貼圖規劃指令" },
        { num: 20, file: "140007_0.jpg", title: "真人搞笑大頭範例展示" },
        { num: 21, file: "140008_0.jpg", title: "單元三：真人寫實四格貼圖指令（前四格）" },
        { num: 22, file: "140009_0.jpg", title: "單元三：真人寫實四格貼圖指令（後四格）" },
        { num: 23, file: "140010_0.jpg", title: "真人搞笑大頭貼圖成品展示" },
        { num: 24, file: "140011_0.jpg", title: "單元四：LINE 拍貼 App 步驟 ① 導入與自動描邊裁切" },
        { num: 25, file: "140012_0.jpg", title: "單元四：送出申請前確認 3 個重要設定（免費用本人貼圖秘訣）" },
        { num: 26, file: "140013_0.jpg", title: "單元四：LINE 拍貼步驟 ② 儲存、湊滿 8 張與送出" },
        { num: 27, file: "140014_0.jpg", title: "單元四：審核通過與免費下載教學" },
        { num: 28, file: "140015_0.jpg", title: "恭喜完成！在聊天室享受專屬 AI 貼圖" }
    ];

    let currentStickerSlideIdx = 0;

    function initCustomStickersView() {
        updateStickerUnit1Prompt();
        updateStickerUnit2Prompt();
        updateStickerUnit3Prompt();
        renderStickerSlideThumbs();
        updateStickerSlideDisplay();
    }

    function renderStickerSlideThumbs() {
        const grid1 = document.getElementById('sticker-slide-thumb-grid');
        const grid2 = document.getElementById('sticker-slide-thumb-grid-tab');

        const html = STICKER_SLIDES_DATA.map((slide, idx) => {
            return `
                <div class="sticker-slide-thumb-item" data-idx="${idx}" onclick="jumpToStickerSlide(${idx})" style="cursor: pointer; border: 2px solid ${idx === currentStickerSlideIdx ? '#0284c7' : '#e2e8f0'}; border-radius: 6px; overflow: hidden; background: #fff; position: relative; transition: all 0.15s; aspect-ratio: 16/9; display: flex; align-items: center; justify-content: center;">
                    <img src="./製作貼圖/${slide.file}" loading="lazy" alt="第 ${slide.num} 頁" style="width: 100%; height: 100%; object-fit: cover;">
                    <div style="position: absolute; bottom: 0; left: 0; right: 0; background: rgba(0,0,0,0.65); color: #fff; font-size: 11px; font-weight: bold; padding: 2px 4px; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                        ${slide.num}. ${slide.title}
                    </div>
                </div>
            `;
        }).join('');

        if (grid1) grid1.innerHTML = html;
        if (grid2) grid2.innerHTML = html;
    }

    function updateStickerSlideDisplay() {
        const slide = STICKER_SLIDES_DATA[currentStickerSlideIdx];
        if (!slide) return;

        const path = `./製作貼圖/${slide.file}`;

        // 更新內嵌播放機
        const mainImg = document.getElementById('main-sticker-slide-img');
        if (mainImg) mainImg.src = path;
        const pageBadge = document.getElementById('slide-page-badge');
        if (pageBadge) pageBadge.textContent = `${slide.num} / ${STICKER_SLIDES_DATA.length}`;
        const infoTitle = document.getElementById('slide-info-title');
        if (infoTitle) infoTitle.textContent = slide.title;

        // 更新原廠講義 Tab 播放機
        const mainImgTab = document.getElementById('main-sticker-slide-img-tab');
        if (mainImgTab) mainImgTab.src = path;
        const infoTitleTab = document.getElementById('slide-info-title-tab');
        if (infoTitleTab) infoTitleTab.textContent = `第 ${slide.num} 頁：${slide.title}`;

        // 更新燈箱
        const lightboxImg = document.getElementById('lightbox-slide-img');
        if (lightboxImg) lightboxImg.src = path;
        const lightboxNum = document.getElementById('lightbox-page-num');
        if (lightboxNum) lightboxNum.textContent = `第 ${slide.num} / ${STICKER_SLIDES_DATA.length} 頁 · ${slide.title}`;

        // 更新縮圖選中樣式
        document.querySelectorAll('.sticker-slide-thumb-item').forEach(el => {
            const idx = parseInt(el.getAttribute('data-idx'));
            if (idx === currentStickerSlideIdx) {
                el.style.borderColor = '#0284c7';
                el.style.transform = 'scale(1.04)';
                el.style.boxShadow = '0 0 0 2px rgba(2,132,199,0.4)';
            } else {
                el.style.borderColor = '#e2e8f0';
                el.style.transform = 'none';
                el.style.boxShadow = 'none';
            }
        });
    }

    function nextStickerSlide(e) {
        if (e && e.stopPropagation) e.stopPropagation();
        if (currentStickerSlideIdx < STICKER_SLIDES_DATA.length - 1) {
            currentStickerSlideIdx++;
        } else {
            currentStickerSlideIdx = 0; // 循環翻頁
        }
        updateStickerSlideDisplay();
    }

    function prevStickerSlide(e) {
        if (e && e.stopPropagation) e.stopPropagation();
        if (currentStickerSlideIdx > 0) {
            currentStickerSlideIdx--;
        } else {
            currentStickerSlideIdx = STICKER_SLIDES_DATA.length - 1;
        }
        updateStickerSlideDisplay();
    }

    function jumpToStickerSlide(idx) {
        if (idx >= 0 && idx < STICKER_SLIDES_DATA.length) {
            currentStickerSlideIdx = idx;
            updateStickerSlideDisplay();
        }
    }

    function openSlideLightbox(e) {
        if (e && e.stopPropagation) e.stopPropagation();
        const box = document.getElementById('sticker-slide-lightbox');
        if (box) {
            box.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            updateStickerSlideDisplay();
        }
    }

    function closeSlideLightbox(e) {
        if (e && e.stopPropagation) e.stopPropagation();
        const box = document.getElementById('sticker-slide-lightbox');
        if (box) {
            box.style.display = 'none';
            document.body.style.overflow = '';
        }
    }

    // 鍵盤左右翻頁支援
    window.addEventListener('keydown', (e) => {
        const stickersView = document.getElementById('view-custom-stickers');
        const lightbox = document.getElementById('sticker-slide-lightbox');
        const flowLightbox = document.getElementById('google-flow-lightbox');
        const isLightboxOpen = lightbox && lightbox.style.display === 'flex';
        const isFlowLightboxOpen = flowLightbox && flowLightbox.style.display === 'flex';
        const isStickersVisible = stickersView && stickersView.style.display !== 'none';

        if (e.key === 'Escape') {
            if (isLightboxOpen) closeSlideLightbox();
            if (isFlowLightboxOpen) closeFlowImageLightbox();
        } else if (isLightboxOpen || isStickersVisible) {
            if (e.key === 'ArrowRight') {
                nextStickerSlide();
            } else if (e.key === 'ArrowLeft') {
                prevStickerSlide();
            }
        }
    });

    function switchStickerTab(unitId, btn) {
        document.querySelectorAll('.sticker-unit-section').forEach(sec => {
            sec.style.display = 'none';
        });
        const target = document.getElementById(unitId);
        if (target) target.style.display = 'block';

        document.querySelectorAll('#view-custom-stickers .planner-tab-btn').forEach(b => {
            b.classList.remove('active');
            b.style.borderColor = '#cbd5e1';
            b.style.background = '#f8fafc';
            b.style.color = '#475569';
        });

        if (btn) {
            btn.classList.add('active');
            btn.style.borderColor = '#06c755';
            btn.style.background = '#06c755';
            btn.style.color = '#fff';
        }
    }

    function updateStickerUnit1Prompt() {
        const moodSel = document.getElementById('sticker-mood-select');
        const customMoodInp = document.getElementById('sticker-custom-mood');
        const styleSel = document.getElementById('sticker-style-select');
        const customStyleInp = document.getElementById('sticker-custom-style');

        let mood = (customMoodInp && customMoodInp.value.trim()) || (moodSel ? moodSel.value : '溫馨版');
        let style = (customStyleInp && customStyleInp.value.trim()) || (styleSel ? styleSel.value : '日系可愛Q版');

        const boxPlan = document.getElementById('prompt-sticker-mood-plan');
        if (boxPlan) {
            boxPlan.textContent = `請看我的照片，請幫我設計一套完整 LINE 心情貼圖：\n「${mood}」\n每套各設計八種常用表情，搭配簡短的文字和人物動作。\n請清楚標示每個貼圖的名稱，以及詳細描述每套八個表情。\n先寫出規劃，不要畫圖。`;
        }

        const boxFirst4 = document.getElementById('prompt-sticker-first4');
        if (boxFirst4) {
            boxFirst4.textContent = `請用我上傳的照片，依照剛才規劃的『${mood}』八種表情，製作「${style}」的 LINE 貼圖。\n保留我的五官和個人特色。\n先做前四個表情，排成一張正方形四格圖片。\n每格獨立、間距要大、背景透明去背，方便裁切。`;
        }

        const boxLast4 = document.getElementById('prompt-sticker-last4');
        if (boxLast4) {
            boxLast4.textContent = `依照剛剛寫的規劃，做出剩下第五到第八張的表情圖，排成一張正方形四格圖片，每格獨立，間距要大，背景透明去背方便裁切。`;
        }
    }

    function updateStickerUnit2Prompt() {
        const animalSel = document.getElementById('sticker-animal-select');
        const customAnimalInp = document.getElementById('sticker-custom-animal');
        const styleSel = document.getElementById('sticker-animal-style-select');

        let animal = (customAnimalInp && customAnimalInp.value.trim()) || (animalSel ? animalSel.value : '柴犬');
        let style = styleSel ? styleSel.value : '日系可愛Q版';

        const boxFirst4 = document.getElementById('prompt-animal-first4');
        if (boxFirst4) {
            boxFirst4.textContent = `請用我的照片，把我變成「${animal}」，畫成「${style}」的 LINE 貼圖。\n保留我的招牌配件、服裝特色和神情，讓人認得出是我，但動物不要有人類頭髮。\n先做四格：早安、謝謝、哈哈、收到。\n排成一張正方形四格圖片。每格獨立，間距要大，背景透明去背方便裁切。`;
        }
    }

    function updateStickerUnit3Prompt() {
        const faceSel = document.getElementById('sticker-face-select');
        let version = faceSel ? faceSel.value : '八點檔誇張版';

        const boxPlan = document.getElementById('prompt-face-plan');
        if (boxPlan) {
            boxPlan.textContent = `請看我的照片，請幫我規劃一套真人大頭 LINE 貼圖：\n「${version}」\n請設計八種有趣、常用的表情，搭配簡短文字和臉部動作。先寫出規劃，不要畫圖。`;
        }
    }

    function randomizeStickersInspiration() {
        const moodSel = document.getElementById('sticker-mood-select');
        if (moodSel && moodSel.options.length) {
            moodSel.selectedIndex = Math.floor(Math.random() * moodSel.options.length);
        }
        const customMoodInp = document.getElementById('sticker-custom-mood');
        if (customMoodInp) customMoodInp.value = '';

        const styleSel = document.getElementById('sticker-style-select');
        if (styleSel && styleSel.options.length) {
            styleSel.selectedIndex = Math.floor(Math.random() * styleSel.options.length);
        }
        const customStyleInp = document.getElementById('sticker-custom-style');
        if (customStyleInp) customStyleInp.value = '';

        const animalSel = document.getElementById('sticker-animal-select');
        if (animalSel && animalSel.options.length) {
            animalSel.selectedIndex = Math.floor(Math.random() * animalSel.options.length);
        }
        const customAnimalInp = document.getElementById('sticker-custom-animal');
        if (customAnimalInp) customAnimalInp.value = '';

        const animalStyleSel = document.getElementById('sticker-animal-style-select');
        if (animalStyleSel && animalStyleSel.options.length) {
            animalStyleSel.selectedIndex = Math.floor(Math.random() * animalStyleSel.options.length);
        }

        const faceSel = document.getElementById('sticker-face-select');
        if (faceSel && faceSel.options.length) {
            faceSel.selectedIndex = Math.floor(Math.random() * faceSel.options.length);
        }

        updateStickerUnit1Prompt();
        updateStickerUnit2Prompt();
        updateStickerUnit3Prompt();

        showToast('🎲 已隨機換好全套貼圖靈感配置！');
    }

    async function copyStickerText(btn, elementId) {
        const el = document.getElementById(elementId);
        if (!el) return;
        const text = el.innerText || el.textContent;
        try {
            await navigator.clipboard.writeText(text);
        } catch (_) {
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
        }
        showToast('已複製貼圖指令！可直接貼至 Gemini 或 ChatGPT 執行');
        if (btn) {
            const originalText = btn.innerText;
            btn.innerText = '已複製 ✓';
            btn.style.filter = 'brightness(1.15)';
            setTimeout(() => {
                btn.innerText = originalText;
                btn.style.filter = 'none';
            }, 2000);
        }
    }

    // ==========================================
    // 🎬 Google Flow 第一次做 AI 影片 JS
    // ==========================================
    const FLOW_TOPIC_DATA = {
        'cute-dog': {
            zh: '一隻可愛的柴犬戴著黑色太陽眼鏡在金色沙灘上緩慢漫步，清澈的海浪輕輕拍打岸邊，陽光耀眼燦爛，神情悠閒自在。',
            en: 'A cute Shiba Inu wearing black sunglasses walks slowly along a golden sunny beach, crystal clear waves gently lapping at the shore, bright cinematic sunlight, highly detailed fur and cheerful expression.'
        },
        'mountain-clouds': {
            zh: '晨曦破曉時分，壯麗高山之巔金色的雲海如瀑布般緩緩流動翻湧，第一道朝陽灑在山脈稜線上，畫面震撼而寧靜。',
            en: 'At dawn, majestic mountain peaks surrounded by a golden sea of clouds flowing slowly like a waterfall, first morning sun rays hitting the mountain ridge, breathtaking, serene and cinematic.'
        },
        'cyber-city': {
            zh: '未來賽博龐克城市的雨夜街道，五彩斑斕的霓虹燈倒映在濕潤的柏油路面上，飛天車輛在摩天大樓間穿梭，蒸氣從地面孔蓋冉冉升起。',
            en: 'A futuristic cyberpunk city street on a rainy night, vibrant neon signs reflecting on wet asphalt, flying vehicles cruising between towering skyscrapers, steam rising from manholes, Blade Runner aesthetic.'
        },
        'sakura-girl': {
            zh: '唯美春日櫻花樹下，身穿淡雅古典服飾的東方少女，微風吹落漫天粉紅櫻花雨，少女緩緩回眸對鏡頭露出溫柔微笑。',
            en: 'Under blooming cherry blossom trees in spring, an elegant young woman in delicate traditional pastel dress, gentle breeze blowing pink sakura petals falling, she turns around slowly and smiles softly at the camera, dreamy anime aesthetic.'
        },
        'coffee-steam': {
            zh: '復古溫馨的街角木質咖啡廳內，一杯精緻拉花的熱拿鐵放在窗邊，白色的熱蒸汽在晨光中緩緩旋轉飄散，氛圍寧靜治癒。',
            en: 'Inside a cozy vintage wooden coffee shop, a steaming cup of artisan latte with leaf latte art sitting on a windowsill, white steam gracefully swirling up into morning sunbeams, cozy warm relaxing atmosphere.'
        },
        'cozy-cat': {
            zh: '溫暖午後陽光斜照在客廳木地板上，一隻胖嘟嘟的橘貓舒服地蜷縮著伸懶腰打瞌睡，細微的呼吸起伏，空氣中微塵光斑舞動。',
            en: 'Warm afternoon sunlight streaming across a cozy living room wooden floor, an adorable chubby ginger cat curled up taking a nap, slowly stretching and breathing gently, dancing dust motes in sunbeams.'
        },
        'night-market': {
            zh: '熱鬧繁華的台灣傳統夜市，炭火燒烤攤上香氣熱氣裊裊升起，紅黃燈籠搖曳，小吃金黃酥脆的微距特寫，充滿濃厚人情煙火氣。',
            en: 'A vibrant Taiwanese traditional night market, charcoal barbecue stall with fragrant steam and sizzle, swaying warm red lanterns, delicious street food close-up, authentic bustling night atmosphere.'
        },
        'underwater-reef': {
            zh: '蔚藍清澈的熱帶海洋深處，金色陽光如光柱般穿透水面，繽紛瑰麗的珊瑚礁群間，成群的小丑魚與海龜緩緩優雅游過。',
            en: 'Deep in clear turquoise tropical ocean, radiant god rays piercing through water surface, colorful coral reef teeming with exotic clownfish and a sea turtle gliding peacefully past.'
        },
        'space-walk': {
            zh: '浩瀚無垠的深邃太空中，一位身穿白色宇航服的太空人站在月球靜止地表，緩慢轉身遙望遠方蔚藍美麗的地球在黑暗中升起。',
            en: 'In deep starry space, an astronaut in a high-tech white space suit standing on the rugged moon surface, slowly turning to look at the radiant blue planet Earth rising in the dark void.'
        },
        'super-car': {
            zh: '一台炫酷流線型的超跑在沿海懸崖公路疾馳，背景是燃燒般壯麗的落日晚霞，車身漆面反射出夕陽耀眼流光，動感十足。',
            en: 'A sleek futuristic supercar cruising along a coastal cliff highway during a dramatic fiery sunset, brilliant orange sun flares reflecting on metallic paint, aerodynamic speed and cinematic elegance.'
        }
    };

    const FLOW_CAMERA_DATA = {
        'slow-zoom-in': { zh: '鏡頭緩慢向前推進', en: 'slow cinematic zoom in' },
        'drone-shot': { zh: '無人機高空俯瞰大景空拍', en: 'epic drone aerial shot, wide angle' },
        'orbit-shot': { zh: '360度電影感平穩環繞鏡頭', en: 'smooth 360-degree orbit camera rotation' },
        'close-up': { zh: '極具戲劇張力的特寫鏡頭', en: 'dramatic close-up shot focusing on fine details' },
        'pan-right': { zh: '流暢緩慢的鏡頭向右橫移', en: 'smooth and steady pan right' },
        'low-angle': { zh: '極具視覺震撼的低角度仰拍', en: 'dynamic low angle perspective with depth' }
    };

    const FLOW_MOTION_DATA = {
        'slow-mo': { zh: '細膩 120fps 慢動作呈現', en: 'captured in smooth 120fps slow motion' },
        'smooth-natural': { zh: '動態自然生動流暢', en: 'organic, realistic fluid motion' },
        'gentle-breeze': { zh: '微風輕柔吹動細部起伏', en: 'gentle breeze moving subtle elements' },
        'timelapse': { zh: '帶有微縮時光流逝感', en: 'subtle cinematic timelapse movement' }
    };

    const FLOW_LIGHTING_DATA = {
        'cinematic': { zh: '好萊塢電影級光影與高動態範圍調色', en: 'cinematic lighting, 8k resolution, professional color grading, masterpiece' },
        'golden-hour': { zh: '黃金時刻柔和暖陽光暈漫射', en: 'warm golden hour sun flare, soft ambient lighting, high aesthetic' },
        'cyber-neon': { zh: '賽博龐克高飽和霓虹光影對比', en: 'vibrant cyberpunk neon glow, moody high contrast volumetric lights' },
        'clean-japanese': { zh: '日系小清新純淨空氣透明感', en: 'airy, clean pastel tone, ethereal natural daylight, subtle bokeh' },
        'epic-dramatic': { zh: '史詩級強烈光影交錯與細膩質感', en: 'epic dramatic rim lighting, atmospheric volumetric fog, hyper-detailed' }
    };

    function initGoogleFlowView() {
        updateFlowPrompt();
    }

    function switchFlowTab(tabId, btn) {
        document.querySelectorAll('.flow-unit-section').forEach(sec => {
            sec.style.display = 'none';
        });
        const target = document.getElementById(tabId);
        if (target) target.style.display = 'block';

        document.querySelectorAll('#view-google-flow .planner-tab-btn').forEach(b => {
            b.classList.remove('active');
            b.style.borderColor = '#cbd5e1';
            b.style.background = '#f8fafc';
            b.style.color = '#475569';
        });

        if (btn) {
            btn.classList.add('active');
            btn.style.borderColor = '#1976d2';
            btn.style.background = '#1976d2';
            btn.style.color = '#fff';
        }
    }

    function updateFlowPrompt() {
        const modelKey = document.getElementById('flow-model-select')?.value || 'veo';
        const qualityKey = document.getElementById('flow-quality-select')?.value || '720p-916';
        const topicKey = document.getElementById('flow-topic-select')?.value || 'cute-dog';
        const cameraKey = document.getElementById('flow-camera-select')?.value || 'slow-zoom-in';
        const motionKey = document.getElementById('flow-motion-select')?.value || 'slow-mo';
        const lightingKey = document.getElementById('flow-lighting-select')?.value || 'cinematic';
        const customDetail = document.getElementById('flow-custom-detail')?.value.trim() || '';

        const topic = FLOW_TOPIC_DATA[topicKey] || FLOW_TOPIC_DATA['cute-dog'];
        const camera = FLOW_CAMERA_DATA[cameraKey] || FLOW_CAMERA_DATA['slow-zoom-in'];
        const motion = FLOW_MOTION_DATA[motionKey] || FLOW_MOTION_DATA['slow-mo'];
        const lighting = FLOW_LIGHTING_DATA[lightingKey] || FLOW_LIGHTING_DATA['cinematic'];

        const modelNameZh = modelKey === 'omni' ? 'Omni 1.2 Flash（自訂長度）' : 'Veo 3.1 Lite（固定 7 秒）';
        const modelNameEn = modelKey === 'omni' ? 'Omni 1.2 Flash' : 'Veo 3.1 Lite';

        let ratioZh = '9:16 直式';
        let ratioEn = '9:16 vertical aspect ratio';
        let qualityZh = '720p HD';
        let qualityEn = '720p HD';

        if (qualityKey === '720p-169') {
            ratioZh = '16:9 橫式';
            ratioEn = '16:9 widescreen';
        } else if (qualityKey === '360p-916') {
            ratioZh = '9:16 直式';
            ratioEn = '9:16 vertical';
            qualityZh = '360p 測試預覽';
            qualityEn = '360p preview';
        } else if (qualityKey === '360p-169') {
            ratioZh = '16:9 橫式';
            ratioEn = '16:9 widescreen';
            qualityZh = '360p 測試預覽';
            qualityEn = '360p preview';
        }

        let zhPrompt = `${topic.zh} ${camera.zh}，${motion.zh}，${lighting.zh}。`;
        if (customDetail) {
            zhPrompt += ` 特別細節：${customDetail}。`;
        }
        zhPrompt += `（推薦模型：${modelNameZh}，畫質比例：${qualityZh} · ${ratioZh}）`;

        let enPrompt = `${topic.en}, ${camera.en}, ${motion.en}, ${lighting.en}`;
        if (customDetail) {
            enPrompt += `, with subtle details: ${customDetail}`;
        }
        enPrompt += `, ${ratioEn}, ${qualityEn}, generated with ${modelNameEn}`;

        const zhBox = document.getElementById('flow-prompt-zh');
        if (zhBox) zhBox.textContent = zhPrompt;

        const enBox = document.getElementById('flow-prompt-en');
        if (enBox) enBox.textContent = enPrompt;
    }

    function selectModelScenario(topicKey, modelType) {
        const selTopic = document.getElementById('flow-topic-select');
        if (selTopic && topicKey) selTopic.value = topicKey;

        const selModel = document.getElementById('flow-model-select');
        if (selModel && modelType) selModel.value = modelType;

        switchFlowTab('unit-flow-prompt', document.getElementById('tab-btn-flow-prompt'));
        updateFlowPrompt();

        const modelText = modelType === 'omni' ? 'Omni 1.2 Flash' : 'Veo 3.1 Lite';
        showToast(`🎯 已套用推薦【${modelText}】模型與專屬提示詞！`);
    }

    function randomizeFlowPrompt() {
        const topics = Object.keys(FLOW_TOPIC_DATA);
        const cameras = Object.keys(FLOW_CAMERA_DATA);
        const motions = Object.keys(FLOW_MOTION_DATA);
        const lightings = Object.keys(FLOW_LIGHTING_DATA);

        const selTopic = document.getElementById('flow-topic-select');
        if (selTopic) selTopic.value = topics[Math.floor(Math.random() * topics.length)];

        const selCam = document.getElementById('flow-camera-select');
        if (selCam) selCam.value = cameras[Math.floor(Math.random() * cameras.length)];

        const selMot = document.getElementById('flow-motion-select');
        if (selMot) selMot.value = motions[Math.floor(Math.random() * motions.length)];

        const selLight = document.getElementById('flow-lighting-select');
        if (selLight) selLight.value = lightings[Math.floor(Math.random() * lightings.length)];

        const selModel = document.getElementById('flow-model-select');
        if (selModel) selModel.value = Math.random() > 0.5 ? 'veo' : 'omni';

        const inpDetail = document.getElementById('flow-custom-detail');
        if (inpDetail) inpDetail.value = '';

        updateFlowPrompt();
        showToast('🎲 已隨機換好一組電影級影片靈感！');
    }

    async function copyFlowPrompt(elementId, btn) {
        const el = document.getElementById(elementId);
        if (!el) return;
        const text = el.innerText || el.textContent;
        try {
            await navigator.clipboard.writeText(text);
        } catch (_) {
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
        }
        showToast('已複製影片提示詞！可直接至 Google Flow 貼上生成');
        if (btn) {
            const originalText = btn.innerText;
            btn.innerText = '已複製 ✓';
            btn.style.filter = 'brightness(1.15)';
            setTimeout(() => {
                btn.innerText = originalText;
                btn.style.filter = 'none';
            }, 2000);
        }
    }

    function openFlowImageLightbox(imgSrc, title) {
        const box = document.getElementById('google-flow-lightbox');
        const img = document.getElementById('google-flow-lightbox-img');
        const titleEl = document.getElementById('google-flow-lightbox-title');

        if (img && imgSrc) img.src = imgSrc;
        if (titleEl && title) titleEl.textContent = title;

        if (box) {
            box.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    }

    function closeFlowImageLightbox(e) {
        if (e && e.stopPropagation) e.stopPropagation();
        const box = document.getElementById('google-flow-lightbox');
        if (box) {
            box.style.display = 'none';
            document.body.style.overflow = '';
        }
    }

    // ==========================================
    // 🎵 Google Flow Music 音樂工作站邏輯
    // ==========================================
    const FLOW_MUSIC_GENRE_DATA = {
        'taiwanese-worship': {
            zh: '溫馨莊嚴的台語主日禮拜木吉他與弦樂片頭曲，充滿清晨禮拜堂的盼望與平安氛圍',
            en: 'Warm acoustic folk and cinematic orchestral sanctuary intro music, peaceful Sunday morning vibe, hopeful and reverent'
        },
        'mandarin-worship': {
            zh: '現代華語敬拜讚美風格，明亮溫暖、鼓舞人心的靈修氛圍',
            en: 'Modern contemporary worship music, uplifting and inspiring spiritual atmosphere, clean studio mix'
        },
        'whiteboard-edu': {
            zh: '輕快具知識好奇心的教學與白板手繪動畫背景配樂，簡約不搶戲',
            en: 'Light upbeat corporate educational background music, minimalist and curious tone for whiteboard animation'
        },
        'hiking-vlog': {
            zh: '陽光輕快的戶外山林健行與旅遊紀錄配樂，充滿大自然呼吸感與喜悅',
            en: 'Breezy acoustic outdoor mountain hiking and travel vlog music, sunny, joyful and relaxing'
        },
        'lofi-study': {
            zh: '深夜台北微雨的 Lo-Fi Chillhop 讀書工作配樂，放鬆療癒',
            en: 'Late night rainy Taipei vibe Lo-Fi chillhop beat, relaxing study and focus atmosphere'
        },
        'indie-pop': {
            zh: '陽光灑落的清晨兜風獨立流行搖滾，旋律朗朗上口',
            en: 'Sunlit morning drive indie pop rock song, catchy and breezy melody'
        },
        'cinematic-epic': {
            zh: '電影級史詩交響配樂，情緒層層推進，氣勢磅礡',
            en: 'Cinematic epic orchestral soundtrack, building emotional tension to a grand resolution'
        },
        'bossa-cafe': {
            zh: '慵懶愜意的午後咖啡廳 Bossa Nova 爵士風格',
            en: 'Cozy afternoon cafe Bossa Nova jazz groove, warm and intimate'
        }
    };

    const FLOW_MUSIC_INST_DATA = {
        'acoustic-strings': {
            zh: '細膩木吉他指彈搭配溫暖的大提琴與小提琴弦樂鋪陳',
            en: 'gentle fingerpicking acoustic guitar accompanied by uplifting cello and violin strings'
        },
        'grand-piano-pad': {
            zh: '明亮平台鋼琴分解和弦搭配空間感延遲電吉他與溫暖合成器襯底',
            en: 'bright grand piano arpeggios, ambient delay electric guitar swells and soft warm synth pad'
        },
        'marimba-guitar': {
            zh: '輕巧木琴 (Marimba) 搭配悶音木吉他與柔和極簡打擊樂',
            en: 'playful marimba and muted acoustic guitar with minimalist soft percussion'
        },
        'ukulele-shaker': {
            zh: '活潑烏克麗麗刷弦搭配輕快木吉他、沙鈴與拍手節奏',
            en: 'cheerful ukulele, light acoustic guitar strumming, subtle shaker and handclaps'
        },
        'rhodes-vinyl': {
            zh: '溫暖復古 Rhodes 電鋼琴和弦搭配微弱黑膠唱片底噪與柔和鼓組',
            en: 'warm vintage Rhodes piano chords, dusty vinyl crackle and mellow boom-bap drums'
        },
        'full-band': {
            zh: '完整樂團編制（清脆電吉他 Riff、有力 Punchy 貝斯與動感爵士鼓）',
            en: 'full band arrangement with crisp electric guitar riffs, punchy bassline and driving drums'
        }
    };

    const FLOW_MUSIC_VOCAL_DATA = {
        'instrumental-vo': {
            zh: '純器樂演奏無歌詞，特別將中頻挖空以保留旁白人聲空間（適合 15% 預設音量背景配樂）',
            en: 'pure instrumental, no vocals, scooped midrange to leave clean room for voiceover narration'
        },
        'instrumental-pure': {
            zh: '純樂器演奏曲，無人聲，旋律層次豐富',
            en: 'pure instrumental track, no vocals, rich melodic arrangement'
        },
        'mandarin-female': {
            zh: '溫柔清亮的華語女聲演唱，繁體中文咬字清晰自然',
            en: 'clear and warm female vocal, sung clearly in Traditional Chinese Mandarin lyrics'
        },
        'mandarin-male': {
            zh: '溫暖富磁性的華語男聲演唱，繁體中文咬字清晰富感情',
            en: 'deep and emotional male vocal, sung clearly in Traditional Chinese Mandarin lyrics'
        },
        'taiwanese-vocal': {
            zh: '深情道地的台語（Taiwanese Hokkien）歌聲演繹，韻味濃厚',
            en: 'authentic and soulful Taiwanese Hokkien vocal delivery'
        },
        'choir-harmony': {
            zh: '溫暖和諧的教會詩班多聲部和聲吟唱',
            en: 'warm uplifting gospel choir harmonies'
        }
    };

    const FLOW_MUSIC_TEMPO_DATA = {
        '85bpm-intro': {
            zh: '速度 85 BPM，約 45 秒片頭曲結構，結尾最後一個和弦平滑漸弱淡出 (3-second fade-out)',
            en: '85 BPM, 45-second intro structure building gently to a smooth 3-second fade-out on the final chord'
        },
        '105bpm-loop': {
            zh: '速度 105 BPM，節奏穩定流暢，支援無縫循環播放 (Seamless loop)',
            en: '105 BPM, steady groove, seamless loop ready for background playback'
        },
        '115bpm-upbeat': {
            zh: '速度 115 BPM，活力輕快，包含完整前奏、主歌、副歌與尾奏結構',
            en: '115 BPM, upbeat energy, full structured arrangement with intro, verse, chorus and outro'
        },
        '75bpm-ballad': {
            zh: '速度 75 BPM，抒情慢板，情緒細膩鋪陳',
            en: '75 BPM, slow emotional ballad tempo, expressive dynamic range'
        }
    };

    function initGoogleFlowMusicView() {
        updateFlowMusicPrompt();
    }

    function switchFlowMusicTab(tabId, btn) {
        document.querySelectorAll('.flow-music-unit-section').forEach(sec => {
            sec.style.display = 'none';
        });
        const target = document.getElementById(tabId);
        if (target) target.style.display = 'block';

        document.querySelectorAll('#view-google-flow-music .planner-tab-btn').forEach(b => {
            b.classList.remove('active');
            b.style.borderColor = '#cbd5e1';
            b.style.background = '#f8fafc';
            b.style.color = '#475569';
        });

        if (btn) {
            btn.classList.add('active');
            btn.style.borderColor = '#be185d';
            btn.style.background = '#be185d';
            btn.style.color = '#fff';
        }
    }

    function updateFlowMusicPrompt() {
        const genreKey = document.getElementById('fm-genre-select')?.value || 'taiwanese-worship';
        const instKey = document.getElementById('fm-inst-select')?.value || 'acoustic-strings';
        const vocalKey = document.getElementById('fm-vocal-select')?.value || 'instrumental-vo';
        const tempoKey = document.getElementById('fm-tempo-select')?.value || '85bpm-intro';
        const customDetail = document.getElementById('fm-custom-detail')?.value.trim() || '';

        const genre = FLOW_MUSIC_GENRE_DATA[genreKey] || FLOW_MUSIC_GENRE_DATA['taiwanese-worship'];
        const inst = FLOW_MUSIC_INST_DATA[instKey] || FLOW_MUSIC_INST_DATA['acoustic-strings'];
        const vocal = FLOW_MUSIC_VOCAL_DATA[vocalKey] || FLOW_MUSIC_VOCAL_DATA['instrumental-vo'];
        const tempo = FLOW_MUSIC_TEMPO_DATA[tempoKey] || FLOW_MUSIC_TEMPO_DATA['85bpm-intro'];

        let zhPrompt = `${genre.zh}。編曲採用${inst.zh}；${vocal.zh}。${tempo.zh}。`;
        if (customDetail) {
            zhPrompt += ` 額外細節要求：${customDetail}。`;
        }

        let enPrompt = `${genre.en}, featuring ${inst.en}, ${vocal.en}, ${tempo.en}`;
        if (customDetail) {
            enPrompt += `, additional details: ${customDetail}`;
        }
        enPrompt += `, high-fidelity stereo production powered by Lyria 3`;

        const zhBox = document.getElementById('fm-prompt-zh');
        if (zhBox) zhBox.textContent = zhPrompt;

        const enBox = document.getElementById('fm-prompt-en');
        if (enBox) enBox.textContent = enPrompt;
    }

    function randomizeFlowMusicPrompt() {
        const genres = Object.keys(FLOW_MUSIC_GENRE_DATA);
        const insts = Object.keys(FLOW_MUSIC_INST_DATA);
        const vocals = Object.keys(FLOW_MUSIC_VOCAL_DATA);
        const tempos = Object.keys(FLOW_MUSIC_TEMPO_DATA);

        const selGenre = document.getElementById('fm-genre-select');
        if (selGenre) selGenre.value = genres[Math.floor(Math.random() * genres.length)];

        const selInst = document.getElementById('fm-inst-select');
        if (selInst) selInst.value = insts[Math.floor(Math.random() * insts.length)];

        const selVocal = document.getElementById('fm-vocal-select');
        if (selVocal) selVocal.value = vocals[Math.floor(Math.random() * vocals.length)];

        const selTempo = document.getElementById('fm-tempo-select');
        if (selTempo) selTempo.value = tempos[Math.floor(Math.random() * tempos.length)];

        const inpDetail = document.getElementById('fm-custom-detail');
        if (inpDetail) inpDetail.value = '';

        updateFlowMusicPrompt();
        showToast('🎲 已隨機換好一組 Google Flow Music 作曲配樂靈感！');
    }

    function testFlowMusic15PctTone() {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            const ctx = new AudioCtx();
            const masterGain = ctx.createGain();
            // 嚴格遵守全域預設音量 15% 規範 (0.15)
            masterGain.gain.value = 0.15;
            masterGain.connect(ctx.destination);

            const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
            notes.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const noteGain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.18);

                noteGain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.18);
                noteGain.gain.exponentialRampToValueAtTime(1.0, ctx.currentTime + idx * 0.18 + 0.05);
                noteGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.18 + 1.1);

                osc.connect(noteGain);
                noteGain.connect(masterGain);
                osc.start(ctx.currentTime + idx * 0.18);
                osc.stop(ctx.currentTime + idx * 0.18 + 1.15);
            });
            showToast('🔊 正在以 15% 黃金預設音量 (Gain = 0.15) 播放溫暖分解和弦示範！');
        } catch (err) {
            showToast('您的瀏覽器暫不支援 Web Audio 試聽');
        }
    }

    // === 9101 / 9107 / 9205 / 9206 控制邏輯 ===

    function update9101Prompt() {
        const el = document.getElementById('prompt-9101');
        if (!el) return;
        const fest = document.getElementById('c9101-festival')?.value || '';
        const style = document.getElementById('c9101-style')?.value || '';
        const subj = document.getElementById('c9101-subject')?.value || '';
        const greet = (document.getElementById('c9101-greeting')?.value || '').trim() || '平安喜樂，順心如意！';
        const sign = (document.getElementById('c9101-sign')?.value || '').trim();
        const signText = sign ? `\n右下角加上溫馨署名：「${sign}」。` : '';
        el.innerText = `請幫我設計一張直式 9:16 比例的節慶祝福賀卡圖片。\n主題氛圍：${fest}。\n畫面主角：${subj}。\n藝術畫風：${style}。\n請在畫面適當留白處，用優雅清晰的繁體中文書法／圓潤字體寫上祝福語：「${greet}」。${signText}\n整體構圖喜氣溫暖、色彩和諧，文字務必清晰正確無錯字。`;
    }

    function randomize9101() {
        const pick = id => {
            const s = document.getElementById(id);
            if (s && s.options.length) s.selectedIndex = Math.floor(Math.random() * s.options.length);
        };
        pick('c9101-festival');
        pick('c9101-style');
        pick('c9101-subject');
        const greets = ['平安喜樂，新年快樂！', '聖誕快樂，幸福常伴！', '冬至團圓，溫暖安康！', '天天開心，福氣滿滿！', '歲歲平安，吉祥如意！'];
        const gEl = document.getElementById('c9101-greeting');
        if (gEl) gEl.value = greets[Math.floor(Math.random() * greets.length)];
        update9101Prompt();
        showToast('🎲 已隨機換好一組節慶祝福圖靈感！');
    }

    function update9107Prompt() {
        const el = document.getElementById('prompt-9107');
        if (!el) return;
        const mag = document.getElementById('c9107-mag')?.value || '';
        const outfit = document.getElementById('c9107-outfit')?.value || '';
        const head = (document.getElementById('c9107-headline')?.value || '').trim() || '活出精彩人生';
        el.innerText = `請參考我上傳的正面照片，保持本人最核心的五官特徵、神韻與親和力，為我製作一張專業級的「${mag}」。\n人物造型與場景：${outfit}。\n排版設計：上方放置雜誌經典大刊頭，側邊或下方搭配繁體中文封面主標題：「${head}」，並點綴精緻的雜誌副標題與條碼排版。\n商業棚拍級光影、高畫質人像攝影質感。`;
    }

    function randomize9107() {
        const pick = id => {
            const s = document.getElementById(id);
            if (s && s.options.length) s.selectedIndex = Math.floor(Math.random() * s.options.length);
        };
        pick('c9107-mag');
        pick('c9107-outfit');
        const heads = ['活出精彩：AI 時代的樂齡生活家', '風格不設限：我的第二人生首映', '探索世界：永遠保持好奇心的旅人', '溫暖日常：用科技記錄幸福時刻'];
        const hEl = document.getElementById('c9107-headline');
        if (hEl) hEl.value = heads[Math.floor(Math.random() * heads.length)];
        update9107Prompt();
        showToast('🎲 已隨機換好一組雜誌封面造型！');
    }

    function update9205Prompt() {
        const hero = (document.getElementById('c9205-hero')?.value || '').trim() || '可愛的小刺蝟主角';
        const style = document.getElementById('c9205-style')?.value || '溫暖療癒的手繪水彩插畫';
        const scene = (document.getElementById('c9205-scene')?.value || '').trim() || '在森林小路上散步';
        const sheetEl = document.getElementById('prompt-9205-sheet');
        const pageEl = document.getElementById('prompt-9205-page');
        if (sheetEl) {
            sheetEl.innerText = `請為我的兒童繪本設計「主角定裝照（Character Sheet）」。\n主角設定：${hero}。\n畫風：${style}。\n請在同一張純白背景圖中，畫出主角的「正面、側面、背面」三種角度全身照，以及「開心、驚訝、微笑」三種表情，保持服裝與配件完全一致，方便我後續每一頁都參考這張圖。`;
        }
        if (pageEl) {
            pageEl.innerText = `請參考我上傳的這張「主角定裝照」，保持完全相同的主角外觀、服裝配件與「${style}」畫風。\n繪製這一頁的橫式 16:9 繪本跨頁插畫：\n情節與場景：${scene}。\n構圖請在畫面左上方或下方保留適當的乾淨留白空間（方便之後放故事文字），畫面中不要出現任何文字。`;
        }
    }

    function update9206Prompt() {
        const el = document.getElementById('prompt-9206-video');
        if (!el) return;
        const motion = document.getElementById('c9206-motion')?.value || '';
        const camera = document.getElementById('c9206-camera')?.value || '';
        el.innerText = `請讓這張繪本插畫動起來，保持原本的童話插畫畫風、色彩與主角外觀不變。\n畫面動態：${motion}。\n鏡頭運鏡：${camera}。\n整體節奏柔和溫暖、動畫流暢自然，宛如電影級的繪本動畫短片。`;
    }

    document.addEventListener('DOMContentLoaded', () => {
        update9101Prompt();
        update9107Prompt();
        update9205Prompt();
        update9206Prompt();
    });



// === 獨立工具頁安全橋接器 + 圖1統一行動列 + 清除上傳/觀摩區 ===
(function() {
  const INDEX_PAGE = "2026-12-17_AI互動創作工具總目錄.html";
  const RETOUCH_PAGE = "2026-12-17_AI工具_08_AI專業相片修圖大師.html";

  const _origSwitchView = typeof switchView === "function" ? switchView : null;
  window.switchView = function(viewId) {
    if (viewId === "view-upload" || viewId === "view-wall" || viewId === "view-history") {
      window.location.href = INDEX_PAGE;
      return;
    }
    if (viewId === "view-photo-retouch" && window.STANDALONE_VIEW_ID !== "view-photo-retouch") {
      window.location.href = RETOUCH_PAGE;
      return;
    }
    if (_origSwitchView) _origSwitchView(viewId);
  };

  window.openExternalView = function(viewId) {
    window.switchView(viewId);
  };

  function showUaToast(msg) {
    let t = document.getElementById("ua-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "ua-toast";
      t.className = "ua-toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = "1";
    clearTimeout(window.__uaTimer);
    window.__uaTimer = setTimeout(() => { t.style.opacity = "0"; }, 2200);
  }

  // 智慧擷取目前頁面可見之 Prompt / 指令文字
  window.getActivePagePromptText = function() {
    const scope = document.querySelector(".view-section.active-view") || document.querySelector(".standalone-wrap") || document.body;
    const isVisible = (el) => el && el.offsetParent !== null && getComputedStyle(el).display !== "none";

    // 1. 優先尋找可見的 textarea（排除姓名/心得輸入）
    const textareas = Array.from(scope.querySelectorAll("textarea")).filter(isVisible);
    for (const ta of textareas) {
      const val = (ta.value || "").trim();
      if (val.length >= 12) return val;
    }
    // 2. 尋找 prompt 顯示容器
    const selectors = [
      "pre", ".prompt-text", ".book-generated-prompt",
      '[id*="prompt" i]', '[id*="Prompt"]', '[id*="output" i]', '[id*="result" i]'
    ];
    for (const sel of selectors) {
      const els = Array.from(scope.querySelectorAll(sel)).filter(isVisible);
      for (const el of els) {
        const txt = (el.value !== undefined ? el.value : el.innerText || "").trim();
        if (txt.length >= 15 && !txt.includes("複製 Prompt")) return txt;
      }
    }
    // 3. 退而求其次：若為無 textarea 的抽籤機/文字塊，擷取主要結果文字
    const fallback = (scope.innerText || "").trim();
    return fallback.slice(0, 3000);
  };

  window.uaCopyPrompt = function() {
    const txt = window.getActivePagePromptText();
    if (!txt) {
      showUaToast("⚠️ 目前尚未產生指令內容");
      return;
    }
    navigator.clipboard.writeText(txt).then(() => {
      showUaToast("📋 已複製 Prompt 到剪貼簿！");
    }).catch(() => {
      showUaToast("⚠️ 複製失敗，請手動選取");
    });
  };

  window.uaDownloadTxt = function() {
    const txt = window.getActivePagePromptText();
    if (!txt) {
      showUaToast("⚠️ 目前沒有可下載的內容");
      return;
    }
    const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    const title = (document.querySelector(".standalone-title")?.textContent || "AI_Prompt").replace(/[\\/:*?"<>|\s]+/g, "_");
    a.download = `${title}_Prompt.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
    showUaToast("💾 已下載 .txt 檔案");
  };

  window.uaResetPage = function() {
    window.location.reload();
  };

  // 移除所有圖片上傳／觀摩／照片牆相關 DOM
  function stripUploadAndGalleryUI() {
    const root = document.querySelector(".standalone-wrap") || document.body;

    // 1. 移除所有呼叫 uploadPhoto 的按鈕所屬的上傳外框卡片
    root.querySelectorAll('button[onclick*="uploadPhoto"], input[type="file"]').forEach(el => {
      const box = el.closest("div");
      if (box && !box.classList.contains("view-section") && !box.classList.contains("standalone-wrap")) {
        // 若外層是更完整的上傳專屬卡片（含 h3 專屬上傳區），一併移除
        const outer = box.parentElement;
        if (outer && outer.tagName === "DIV" && !outer.classList.contains("view-section") && !outer.classList.contains("standalone-wrap") && /專屬上傳區|上傳/.test(outer.innerText || "")) {
          outer.remove();
        } else {
          box.remove();
        }
      }
    });

    // 2. 移除「前往上傳作品／班級照片牆／觀看照片牆」按鈕與提示
    root.querySelectorAll("button, a, p, div, h3").forEach(el => {
      if (el.classList.contains("view-section") || el.classList.contains("standalone-wrap") || el.classList.contains("universal-action-card")) return;
      const txt = (el.innerText || "").trim();
      const onclick = el.getAttribute("onclick") || "";
      if (
        /view-wall|view-upload|view-history|pasteFromClipboard/.test(onclick) ||
        /^📥\s*專屬上傳區|^📷\s*前往上傳作品|^🍌\s*專屬上傳區|^📸\s*專屬上傳區|^完成後\s*→\s*回來上傳作品/.test(txt)
      ) {
        if (el.tagName === "H3" && el.parentElement && !el.parentElement.classList.contains("view-section")) {
          el.parentElement.remove();
        } else {
          el.remove();
        }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function() {
    if (!window.STANDALONE_VIEW_ID) return;
    try {
      if (typeof initAllSlotDropdowns === "function") initAllSlotDropdowns();
    } catch (e) {}
    try {
      if (typeof openRequestedView === "function") {
        openRequestedView(window.STANDALONE_VIEW_ID);
      } else if (typeof switchView === "function") {
        switchView(window.STANDALONE_VIEW_ID);
      }
    } catch (e) {
      console.warn("Init view warning:", e);
    }
    stripUploadAndGalleryUI();
  });
})();
