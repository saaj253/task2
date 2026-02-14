
function initializeProgress() {
    if (!localStorage.getItem('learningProgress')) {
        const initialProgress = {
            puzzles: {},
            quizzes: {},
            activities: [],
            totalTimeSpent: 0,
            createdAt: new Date().toISOString()
        };
        localStorage.setItem('learningProgress', JSON.stringify(initialProgress));
    }
}

// Get learning progress
function getProgress() {
    return JSON.parse(localStorage.getItem('learningProgress')) || {
        puzzles: {},
        quizzes: {},
        activities: [],
        totalTimeSpent: 0
    };
}

// Save progress
function saveProgress(progress) {
    localStorage.setItem('learningProgress', JSON.stringify(progress));
}

// Update progress after solving puzzle or quiz
function updateProgress(type, isCorrect, score = null) {
    const progress = getProgress();
    const timestamp = new Date().toISOString();

    if (type === 'puzzle') {
        const activity = {
            type: 'puzzle',
            description: isCorrect ? 'Solved a puzzle successfully' : 'Attempted a puzzle',
            correct: isCorrect,
            timestamp: timestamp
        };
        progress.activities.push(activity);
    } else if (type === 'quiz') {
        const activity = {
            type: 'quiz',
            description: `Completed a quiz with ${score}% score`,
            correct: score >= 70,
            timestamp: timestamp,
            score: score
        };
        progress.activities.push(activity);
    }

    saveProgress(progress);
}

// Get user statistics
function getStatistics() {
    const progress = getProgress();

    const totalAttempts = progress.activities.length;
    const successfulAttempts = progress.activities.filter(a => a.correct).length;
    const successRate = totalAttempts > 0 ? Math.round((successfulAttempts / totalAttempts) * 100) : 0;

    const puzzleAttempts = progress.activities.filter(a => a.type === 'puzzle').length;
    const quizAttempts = progress.activities.filter(a => a.type === 'quiz').length;

    const averageQuizScore = progress.activities
        .filter(a => a.type === 'quiz' && a.score)
        .reduce((sum, a) => sum + a.score, 0) / (quizAttempts || 1);

    return {
        totalAttempts,
        successfulAttempts,
        successRate,
        puzzleAttempts,
        quizAttempts,
        averageQuizScore: Math.round(averageQuizScore) || 0
    };
}

// Calculate streak
function calculateStreak() {
    const progress = getProgress();

    if (progress.activities.length === 0) {
        return 0;
    }

    // Sort activities by date
    const sortedActivities = [...progress.activities].sort((a, b) => 
        new Date(b.timestamp) - new Date(a.timestamp)
    );

    let streak = 0;
    let currentDate = new Date(sortedActivities[0].timestamp);
    currentDate.setHours(0, 0, 0, 0);

    for (let activity of sortedActivities) {
        const activityDate = new Date(activity.timestamp);
        activityDate.setHours(0, 0, 0, 0);

        const dayDifference = Math.floor((currentDate - activityDate) / (1000 * 60 * 60 * 24));

        if (dayDifference === streak) {
            streak++;
            currentDate = new Date(activityDate);
        } else {
            break;
        }
    }

    return streak;
}

/* =====================================================
   PAGE INITIALIZATION
===================================================== */

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeProgress();
    updateNavigation();
});

// Update active navigation link
function updateNavigation() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

/* =====================================================
   UTILITY FUNCTIONS
===================================================== */

// Format date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Format time
function formatTime(dateString) {
    const options = { hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleTimeString(undefined, options);
}

// Get difficulty color
function getDifficultyColor(difficulty) {
    switch(difficulty) {
        case 'easy': return '#10b981';
        case 'medium': return '#f59e0b';
        case 'hard': return '#ef4444';
        default: return '#6366f1';
    }
}

// Animate progress bar
function animateProgressBar(element, targetWidth, duration = 500) {
    const startWidth = 0;
    const startTime = Date.now();

    function update() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const currentWidth = startWidth + (targetWidth - startWidth) * progress;

        element.style.width = currentWidth + '%';

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

/* =====================================================
   SEARCH & FILTER UTILITIES
===================================================== */

// Search function
function searchContent(searchTerm, content) {
    return content.filter(item => 
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );
}

// Sort content
function sortContent(content, sortBy = 'difficulty') {
    const sorted = [...content];

    if (sortBy === 'difficulty') {
        const difficultyOrder = { easy: 1, medium: 2, hard: 3 };
        sorted.sort((a, b) => (difficultyOrder[a.difficulty] || 0) - (difficultyOrder[b.difficulty] || 0));
    } else if (sortBy === 'name') {
        sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'recent') {
        sorted.reverse();
    }

    return sorted;
}

/* =====================================================
   TOAST NOTIFICATIONS
===================================================== */

function showToast(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background-color: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#6366f1'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        animation: slideInUp 0.3s ease;
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOutDown 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

/* =====================================================
   KEYBOARD SHORTCUTS
===================================================== */

document.addEventListener('keydown', function(event) {
    // Escape key to close modals
    if (event.key === 'Escape') {
        const modals = document.querySelectorAll('.modal[style*="display: block"]');
        modals.forEach(modal => {
            modal.style.display = 'none';
        });
    }

    // Ctrl/Cmd + K for search
    if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault();
        // Search functionality can be added here
    }
});

/* =====================================================
   PERFORMANCE MONITORING
===================================================== */

class PerformanceMonitor {
    constructor() {
        this.metrics = {};
    }

    startTimer(label) {
        this.metrics[label] = Date.now();
    }

    endTimer(label) {
        if (this.metrics[label]) {
            const duration = Date.now() - this.metrics[label];
            console.log(`${label}: ${duration}ms`);
            delete this.metrics[label];
            return duration;
        }
    }
}

const performanceMonitor = new PerformanceMonitor();

/* =====================================================
   THEME MANAGEMENT
===================================================== */

class ThemeManager {
    constructor() {
        this.theme = localStorage.getItem('theme') || 'light';
        this.applyTheme();
    }

    toggle() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        localStorage.setItem('theme', this.theme);
        this.applyTheme();
    }

    applyTheme() {
        if (this.theme === 'dark') {
            document.documentElement.style.setProperty('--dark-bg', '#1a1a2e');
            document.documentElement.style.setProperty('--light-bg', '#16213e');
            document.documentElement.style.setProperty('--card-bg', '#0f3460');
            document.documentElement.style.setProperty('--text-primary', '#eaeaea');
            document.documentElement.style.setProperty('--text-secondary', '#b0b0b0');
        } else {
            // Light theme (default)
            document.documentElement.style.setProperty('--dark-bg', '#0f172a');
            document.documentElement.style.setProperty('--light-bg', '#f8fafc');
            document.documentElement.style.setProperty('--card-bg', '#ffffff');
            document.documentElement.style.setProperty('--text-primary', '#1e293b');
            document.documentElement.style.setProperty('--text-secondary', '#64748b');
        }
    }

    getTheme() {
        return this.theme;
    }
}

const themeManager = new ThemeManager();

/* =====================================================
   FORM VALIDATION
===================================================== */

class FormValidator {
    static validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    static validatePassword(password) {
        return password.length >= 8;
    }

    static validateUsername(username) {
        return username.length >= 3 && username.length <= 20;
    }

    static validateRequired(value) {
        return value && value.trim().length > 0;
    }
}

/* =====================================================
   USER INTERACTION LOGGING
===================================================== */

class InteractionLogger {
    static logAction(action, details = {}) {
        const log = {
            action,
            timestamp: new Date().toISOString(),
            ...details
        };
        // Can be used for analytics
        console.log('User Action:', log);
    }

    static logPageView(page) {
        this.logAction('page_view', { page });
    }

    static logPuzzleAttempt(puzzleId, isCorrect) {
        this.logAction('puzzle_attempt', { puzzleId, isCorrect });
    }

    static logQuizAttempt(quizId, score) {
        this.logAction('quiz_attempt', { quizId, score });
    }
}

/* =====================================================
   ANIMATIONS & TRANSITIONS
===================================================== */

// Add CSS animations dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInUp {
        from {
            transform: translateY(20px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }

    @keyframes slideOutDown {
        from {
            transform: translateY(0);
            opacity: 1;
        }
        to {
            transform: translateY(20px);
            opacity: 0;
        }
    }

    @keyframes pulse {
        0%, 100% {
            opacity: 1;
        }
        50% {
            opacity: 0.5;
        }
    }

    @keyframes spin {
        from {
            transform: rotate(0deg);
        }
        to {
            transform: rotate(360deg);
        }
    }

    .animate-pulse {
        animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }

    .animate-spin {
        animation: spin 1s linear infinite;
    }
`;
document.head.appendChild(style);

/* =====================================================
   API SIMULATION (FOR FUTURE INTEGRATION)
===================================================== */

class APIClient {
    static async fetchPuzzles() {
        // Simulate API call
        return new Promise(resolve => {
            setTimeout(() => {
                resolve([/* puzzles data */]);
            }, 500);
        });
    }

    static async fetchQuizzes() {
        // Simulate API call
        return new Promise(resolve => {
            setTimeout(() => {
                resolve([/* quizzes data */]);
            }, 500);
        });
    }

    static async submitPuzzleAnswer(puzzleId, answer) {
        // Simulate API call
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({ isCorrect: true, explanation: '' });
            }, 500);
        });
    }

    static async submitQuiz(quizId, answers) {
        // Simulate API call
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({ score: 85, message: 'Quiz submitted successfully' });
            }, 500);
        });
    }
}

/* =====================================================
   EXPORT FOR USE IN OTHER MODULES
===================================================== */

// Make utilities available globally
window.LearnHub = {
    progress: {
        get: getProgress,
        save: saveProgress,
        update: updateProgress,
        getStatistics,
        calculateStreak
    },
    utilities: {
        formatDate,
        formatTime,
        showToast,
        searchContent,
        sortContent
    },
    performance: performanceMonitor,
    theme: themeManager,
    validation: FormValidator,
    logger: InteractionLogger,
    api: APIClient
};

console.log('LearnHub initialized successfully!');