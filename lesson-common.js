// 공통 레슨 페이지 스크립트
// 모든 레슨 페이지에서 사용할 수 있는 공통 함수들

/**
 * 레슨 페이지 초기화
 * data-lesson-id 속성에서 레슨 ID를 자동으로 가져옵니다
 */
function initLessonPage() {
    // 로그인 확인
    if (!requireAuth()) return;

    // 레슨 ID 가져오기
    const lessonId = document.body.dataset.lessonId || getLessonIdFromUrl();

    if (lessonId) {
        // 제출 버튼 상태 업데이트
        updateSubmitButton(lessonId);
    }
}

/**
 * URL에서 레슨 ID 추출
 */
function getLessonIdFromUrl() {
    const path = window.location.pathname;
    const match = path.match(/lesson(\d+)\.html/);
    if (match) {
        return 'lesson' + match[1].padStart(2, '0');
    }
    return null;
}

/**
 * 제출 처리 (모든 레슨 페이지에서 공통 사용)
 */
async function handleLessonSubmit() {
    const code = document.getElementById('code-editor').value;
    const lessonId = document.body.dataset.lessonId || getLessonIdFromUrl();

    if (!lessonId) {
        showToast('레슨 ID를 찾을 수 없습니다.', 'error');
        return;
    }

    if (!code.trim()) {
        showToast('코드를 입력해주세요.', 'error');
        return;
    }

    showToast('제출 중...', 'info');

    const result = await submitCode(lessonId, code);

    if (result.success) {
        showToast('✅ 제출 완료!', 'success');
        updateSubmitButton(lessonId);
    } else {
        showToast('❌ ' + (result.error || '제출 실패'), 'error');
    }
}

// 페이지 로드 시 자동 초기화
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLessonPage);
} else {
    initLessonPage();
}
