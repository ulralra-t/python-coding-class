// Google Drive API 연동 모듈
// Google Apps Script 웹앱 URL (배포 후 여기에 입력하세요)
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzHEbkDRaaD66HUgFKRsLFfHh2YTVgA1QFaD5UW5Rz5GbyXNuIsi5fO6RglrRi5ej9znQ/exec'; // 예: https://script.google.com/macros/s/.../exec

/**
 * Google Apps Script 백엔드에 GET 요청 전송
 */
async function driveGet(action, params = {}) {
    const url = new URL(SCRIPT_URL);
    url.searchParams.append('action', action);

    for (const [key, value] of Object.entries(params)) {
        url.searchParams.append(key, value);
    }

    try {
        const response = await fetch(url.toString());
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Drive API GET Error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Google Apps Script 백엔드에 POST 요청 전송
 */
async function drivePost(action, data = {}) {
    try {
        const response = await fetch(SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors', // CORS 회피
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ action, ...data })
        });

        // no-cors 모드에서는 응답을 읽을 수 없으므로 성공으로 간주
        return { success: true };
    } catch (error) {
        console.error('Drive API POST Error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * 학생 로그인 검증
 */
async function validateLogin(id, password) {
    return await driveGet('login', { id, password });
}

/**
 * 학생 등록
 */
async function registerStudent(studentId, name, password, className) {
    return await drivePost('register', {
        studentId,
        name,
        password,
        className
    });
}

/**
 * 코드 제출
 */
async function submitCodeToDrive(studentId, studentName, lessonId, code) {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');

    return await drivePost('submit', {
        studentId,
        studentName,
        lessonId,
        code
    });
}

/**
 * 학생 제출 내역 조회
 */
async function getStudentSubmissions(studentId) {
    return await driveGet('getSubmissions', { studentId });
}

/**
 * 전체 학생 목록 조회 (교사용)
 */
async function getAllStudents() {
    return await driveGet('getStudents');
}

/**
 * 전체 제출 내역 조회 (교사용)
 */
async function getAllSubmissions() {
    return await driveGet('getSubmissions');
}

/**
 * SCRIPT_URL 설정 여부 확인
 */
function isScriptConfigured() {
    return SCRIPT_URL !== 'YOUR_SCRIPT_URL_HERE' && SCRIPT_URL.includes('script.google.com');
}

/**
 * 설정 상태 확인 및 경고
 */
function checkConfiguration() {
    if (!isScriptConfigured()) {
        console.warn('⚠️ Google Apps Script URL이 설정되지 않았습니다.');
        console.warn('drive-api.js 파일의 SCRIPT_URL을 설정하세요.');
        return false;
    }
    return true;
}
