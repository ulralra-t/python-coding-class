// 코드 제출 관리 모듈

/**
 * 코드 제출
 */
async function submitCode(lessonId, code) {
    const user = getCurrentUser();
    if (!user) {
        return { success: false, error: '로그인이 필요합니다.' };
    }

    if (user.role !== 'student') {
        return { success: false, error: '학생만 제출할 수 있습니다.' };
    }

    // Google Drive에 제출
    const result = await submitCodeToDrive(
        user.id,
        user.name,
        lessonId,
        code
    );

    if (result.success) {
        // 제출 성공 시 로컬에도 기록
        saveSubmissionLocally(lessonId, code);
    }

    return result;
}

/**
 * 로컬에 제출 기록 저장 (백업용)
 */
function saveSubmissionLocally(lessonId, code) {
    const user = getCurrentUser();
    if (!user) return;

    const key = `submission_${user.id}`;
    let submissions = {};

    try {
        const data = localStorage.getItem(key);
        if (data) {
            submissions = JSON.parse(data);
        }
    } catch (e) {
        console.error('Failed to parse submissions:', e);
    }

    submissions[lessonId] = {
        code: code,
        timestamp: new Date().toISOString(),
        submitted: true
    };

    localStorage.setItem(key, JSON.stringify(submissions));
}

/**
 * 특정 차시의 제출 여부 확인
 */
function isLessonSubmitted(lessonId) {
    const user = getCurrentUser();
    if (!user) return false;

    const key = `submission_${user.id}`;
    const data = localStorage.getItem(key);

    if (data) {
        try {
            const submissions = JSON.parse(data);
            return submissions[lessonId] && submissions[lessonId].submitted;
        } catch (e) {
            return false;
        }
    }
    return false;
}

/**
 * 학생의 진도율 계산
 */
function getStudentProgress(studentId) {
    const key = `submission_${studentId}`;
    const data = localStorage.getItem(key);

    if (!data) return 0;

    try {
        const submissions = JSON.parse(data);
        const submittedCount = Object.keys(submissions).filter(
            lessonId => submissions[lessonId].submitted
        ).length;

        return Math.round((submittedCount / 16) * 100);
    } catch (e) {
        return 0;
    }
}

/**
 * 내 진도 현황 가져오기
 */
function getMyProgress() {
    const user = getCurrentUser();
    if (!user) return { total: 16, completed: 0, percentage: 0 };

    const key = `submission_${user.id}`;
    const data = localStorage.getItem(key);

    if (!data) {
        return { total: 16, completed: 0, percentage: 0 };
    }

    try {
        const submissions = JSON.parse(data);
        const completed = Object.keys(submissions).filter(
            lessonId => submissions[lessonId].submitted
        ).length;

        return {
            total: 16,
            completed: completed,
            percentage: Math.round((completed / 16) * 100)
        };
    } catch (e) {
        return { total: 16, completed: 0, percentage: 0 };
    }
}

/**
 * Toast 알림 표시
 */
function showToast(message, type = 'success') {
    // Toast 컨테이너 확인/생성
    let toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container';
        document.body.appendChild(toastContainer);
    }

    // Toast 요소 생성
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;

    toastContainer.appendChild(toast);

    // 애니메이션
    setTimeout(() => toast.classList.add('show'), 10);

    // 3초 후 제거
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/**
 * 제출 버튼 UI 업데이트
 */
function updateSubmitButton(lessonId) {
    const submitBtn = document.getElementById('submit-btn');
    if (!submitBtn) return;

    if (isLessonSubmitted(lessonId)) {
        submitBtn.textContent = '✓ 제출됨 (재제출)';
        submitBtn.classList.add('submitted');
    } else {
        submitBtn.textContent = '📤 제출하기';
        submitBtn.classList.remove('submitted');
    }
}
