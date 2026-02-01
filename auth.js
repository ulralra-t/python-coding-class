// 인증 관리 모듈

/**
 * 로그인 처리
 */
async function login(id, password) {
    // Google Drive API를 통한 로그인 검증
    const result = await validateLogin(id, password);

    if (result.success && result.user) {
        // 세션 정보 저장
        const sessionData = {
            id: result.user.id,
            name: result.user.name,
            role: result.user.role,
            class: result.user.class || '',
            loginTime: new Date().toISOString()
        };

        localStorage.setItem('currentUser', JSON.stringify(sessionData));
        return { success: true, user: sessionData };
    }

    return { success: false, error: result.error || '로그인 실패' };
}

/**
 * 로그아웃
 */
function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

/**
 * 현재 로그인한 사용자 정보 가져오기
 */
function getCurrentUser() {
    const userData = localStorage.getItem('currentUser');
    if (userData) {
        try {
            return JSON.parse(userData);
        } catch (e) {
            console.error('Failed to parse user data:', e);
            return null;
        }
    }
    return null;
}

/**
 * 로그인 여부 확인
 */
function isAuthenticated() {
    return getCurrentUser() !== null;
}

/**
 * 페이지 접근 권한 확인
 * 로그인하지 않은 경우 로그인 페이지로 리다이렉트
 */
function requireAuth() {
    if (!isAuthenticated()) {
        // 현재 페이지 URL 저장 (로그인 후 돌아오기 위해)
        localStorage.setItem('returnUrl', window.location.href);
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

/**
 * 교사 권한 확인
 */
function requireTeacher() {
    if (!requireAuth()) return false;

    const user = getCurrentUser();
    if (user.role !== 'teacher') {
        alert('교사만 접근할 수 있습니다.');
        window.location.href = 'python-index.html';
        return false;
    }
    return true;
}

/**
 * 사용자 정보 UI 업데이트
 */
function updateUserUI() {
    const user = getCurrentUser();
    if (!user) return;

    // 사용자 이름 표시
    const userNameElements = document.querySelectorAll('.user-name');
    userNameElements.forEach(el => {
        el.textContent = user.name;
    });

    // 역할별 UI 표시
    if (user.role === 'teacher') {
        const teacherElements = document.querySelectorAll('.teacher-only');
        teacherElements.forEach(el => {
            el.style.display = 'block';
        });
    }
}

/**
 * SHA-256 해싱 (클라이언트 측)
 */
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}

/**
 * 학생 등록
 */
async function registerNewStudent(studentId, name, password, className) {
    // 비밀번호 해싱
    const hashedPassword = await hashPassword(password);

    // Google Drive에 등록
    const result = await registerStudent(studentId, name, hashedPassword, className);
    return result;
}
