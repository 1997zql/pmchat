// ===== 全局状态 =====
let isLoggedIn = false;
let currentUser = null;
let searchHistory = [];

// ===== 页面加载 =====
document.addEventListener('DOMContentLoaded', function() {
    // Tab切换
    initTabs();
    // 导航高亮
    initNavHighlight();
    // 搜索功能
    initSearch();
    // 键盘快捷键
    initKeyboardShortcuts();
    // 加载动画
    showPageLoadingAnimation();
    // 初始化懒加载
    initLazyLoad();
    // 平滑滚动
    initSmoothScroll();
});

// ===== 页面加载动画 =====
function showPageLoadingAnimation() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.3s ease';
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
}

// ===== Tab切换 =====
function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const tabName = btn.textContent.trim();
            showToast('切换到: ' + tabName, 'info');
        });
    });
}

// ===== 导航高亮 =====
function initNavHighlight() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('href') === currentPage) {
            item.classList.add('active');
        }
    });
}

// ===== 搜索功能 =====
function initSearch() {
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
        // 回车搜索
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const query = searchInput.value.trim();
                if (query) {
                    // 添加到搜索历史
                    addToSearchHistory(query);
                    showToast('搜索: ' + query, 'info');
                    // 实际项目中跳转到搜索结果页
                    // location.href = 'search.html?q=' + encodeURIComponent(query);
                }
            }
        });

        // 实时搜索建议
        searchInput.addEventListener('input', debounce((e) => {
            const query = e.target.value.trim();
            if (query.length >= 2) {
                showSearchSuggestions(query);
            }
        }, 300));
    }
}

// ===== 搜索历史 =====
function addToSearchHistory(query) {
    if (!searchHistory.includes(query)) {
        searchHistory.unshift(query);
        if (searchHistory.length > 10) {
            searchHistory.pop();
        }
        localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
    }
}

function getSearchHistory() {
    try {
        return JSON.parse(localStorage.getItem('searchHistory')) || [];
    } catch (e) {
        return [];
    }
}

// ===== 显示搜索建议 =====
function showSearchSuggestions(query) {
    const suggestions = [
        'AI产品经理',
        'B端产品设计',
        '用户增长策略',
        'PRD写作技巧',
        'Axure教程'
    ].filter(s => s.includes(query));

    // 实际项目中显示建议列表
    console.log('搜索建议:', suggestions);
}

// ===== 防抖函数 =====
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ===== 模态框 =====
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // 聚焦第一个输入框
        setTimeout(() => {
            const firstInput = modal.querySelector('input');
            if (firstInput) firstInput.focus();
        }, 100);
    }
}

function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function switchModal(hideId, showId) {
    hideModal(hideId);
    setTimeout(() => showModal(showId), 200);
}

// 点击背景关闭
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// ===== Toast提示 =====
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    if (toast && toastMessage) {
        // 清除之前的定时器
        if (toast.timeout) {
            clearTimeout(toast.timeout);
        }
        
        // 设置类型
        toast.className = 'toast ' + type;
        
        // 设置图标
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        toast.querySelector('i').className = 'fas ' + icons[type];
        
        toastMessage.textContent = message;
        toast.style.display = 'flex';
        
        // 3秒后自动隐藏
        toast.timeout = setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    }
}

// ===== 点赞功能 =====
function toggleLike(btn) {
    const icon = btn.querySelector('i');
    const text = btn.textContent.trim();
    let count = parseInt(text) || 0;
    
    if (icon.classList.contains('far')) {
        icon.classList.remove('far');
        icon.classList.add('fas');
        btn.classList.add('liked');
        count++;
        btn.innerHTML = '<i class="fas fa-thumbs-up"></i> ' + count;
        showToast('点赞成功！', 'success');
    } else {
        icon.classList.remove('fas');
        icon.classList.add('far');
        btn.classList.remove('liked');
        count--;
        btn.innerHTML = '<i class="far fa-thumbs-up"></i> ' + count;
        showToast('已取消点赞', 'info');
    }
}

// ===== 收藏功能 =====
function toggleCollect(btn) {
    const icon = btn.querySelector('i');
    if (icon.classList.contains('far')) {
        icon.classList.remove('far');
        icon.classList.add('fas');
        btn.classList.add('collected');
        showToast('已收藏', 'success');
    } else {
        icon.classList.remove('fas');
        icon.classList.add('far');
        btn.classList.remove('collected');
        showToast('已取消收藏', 'info');
    }
}

// ===== 关注功能 =====
function toggleFollow(btn) {
    if (btn.classList.contains('followed')) {
        btn.classList.remove('followed');
        btn.textContent = '关注';
        btn.style.background = 'transparent';
        btn.style.color = 'var(--primary)';
        showToast('已取消关注', 'info');
    } else {
        btn.classList.add('followed');
        btn.textContent = '已关注';
        btn.style.background = 'var(--primary)';
        btn.style.color = 'white';
        showToast('关注成功', 'success');
    }
}

// ===== 登录处理 =====
function handleLogin(e) {
    e.preventDefault();
    showToast('登录成功！', 'success');
    setTimeout(() => {
        hideModal('loginModal');
        updateAuthUI(true);
    }, 1000);
}

// ===== 注册处理 =====
function handleRegister(e) {
    e.preventDefault();
    showToast('注册成功！', 'success');
    setTimeout(() => {
        hideModal('registerModal');
        showModal('loginModal');
    }, 1000);
}

// ===== 更新登录状态UI =====
function updateAuthUI(loggedIn) {
    isLoggedIn = loggedIn;
    const authCard = document.getElementById('authCard');
    const userCard = document.getElementById('userCard');
    
    if (loggedIn) {
        if (authCard) authCard.style.display = 'none';
        if (userCard) userCard.style.display = 'block';
    } else {
        if (authCard) authCard.style.display = 'block';
        if (userCard) userCard.style.display = 'none';
    }
}

// ===== 闲聊消息 =====
function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const messagesContainer = document.getElementById('chatMessages');
    
    if (!input || !messagesContainer) return;
    
    const message = input.value.trim();
    if (!message) return;
    
    // 创建新消息
    const newMessage = document.createElement('div');
    newMessage.className = 'chat-message';
    newMessage.innerHTML = `
        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Me" alt="" class="chat-avatar">
        <div class="chat-content">
            <span class="chat-name">我</span>
            <p>${escapeHtml(message)}</p>
            <span class="chat-time">${getCurrentTime()}</span>
        </div>
    `;
    
    messagesContainer.appendChild(newMessage);
    input.value = '';
    
    // 滚动到底部
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // 模拟回复
    setTimeout(() => {
        const replies = [
            { name: '王雨晴', seed: 'Bob', text: '说得对！' },
            { name: '李明轩', seed: 'Alice', text: '赞一个👍' },
            { name: '张晓东', seed: 'Carol', text: '这个观点很有意思' }
        ];
        const reply = replies[Math.floor(Math.random() * replies.length)];
        
        const replyMessage = document.createElement('div');
        replyMessage.className = 'chat-message';
        replyMessage.innerHTML = `
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.seed}" alt="" class="chat-avatar">
            <div class="chat-content">
                <span class="chat-name">${reply.name}</span>
                <p>${reply.text}</p>
                <span class="chat-time">${getCurrentTime()}</span>
            </div>
        `;
        messagesContainer.appendChild(replyMessage);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 1500);
}

// 回车发送闲聊
document.addEventListener('DOMContentLoaded', () => {
    const chatInput = document.getElementById('chatInput');
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendChatMessage();
            }
        });
    }
});

// ===== 工具函数 =====
function getCurrentTime() {
    const now = new Date();
    return now.getHours().toString().padStart(2, '0') + ':' + 
           now.getMinutes().toString().padStart(2, '0');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatNumber(num) {
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
}

function formatDate(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return '刚刚';
    if (minutes < 60) return minutes + '分钟前';
    if (hours < 24) return hours + '小时前';
    if (days < 30) return days + '天前';
    return date.toLocaleDateString();
}

// ===== 分类切换 =====
function filterByCategory(category) {
    const cards = document.querySelectorAll('.post-card, .question-card');
    cards.forEach(card => {
        const badge = card.querySelector('.category-badge');
        if (!category || (badge && badge.textContent.includes(category))) {
            card.style.display = 'block';
            card.style.animation = 'fadeIn 0.3s ease';
        } else {
            card.style.display = 'none';
        }
    });
}

// ===== 内容筛选 =====
function filterByType(type) {
    const cards = document.querySelectorAll('.post-card, .question-card');
    cards.forEach(card => {
        card.style.display = 'block';
        card.style.animation = 'fadeIn 0.3s ease';
    });
}

// ===== 评论功能 =====
function addComment(textarea) {
    const comment = textarea.value.trim();
    if (!comment) {
        showToast('请输入评论内容', 'error');
        return;
    }
    
    showToast('评论发布成功！', 'success');
    textarea.value = '';
}

// ===== 模拟登录（用于演示）====
// 在控制台可以调用 login() 或 logout()
function login() {
    updateAuthUI(true);
    showToast('已模拟登录', 'success');
}

function logout() {
    updateAuthUI(false);
    showToast('已退出登录', 'info');
}

// ===== 加载动画 =====
function showLoading() {
    const loader = document.createElement('div');
    loader.className = 'loading';
    loader.innerHTML = '<div class="spinner"></div>';
    return loader;
}

// ===== 滚动加载更多 =====
let page = 1;
function loadMore(container) {
    showToast('加载更多内容...', 'info');
    // 实际项目中加载下一页数据
    page++;
}

// ===== 移动端菜单 =====
function toggleMobileMenu() {
    const sidebar = document.querySelector('.sidebar-left');
    if (sidebar) {
        sidebar.classList.toggle('mobile-open');
    }
}

// ===== 懒加载 =====
function initLazyLoad() {
    if ('IntersectionObserver' in window) {
        const lazyImages = document.querySelectorAll('img[data-src]');
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        lazyImages.forEach(img => imageObserver.observe(img));
    }
}

// ===== 平滑滚动 =====
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
}

// ===== 键盘快捷键 =====
function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // ESC关闭弹窗
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.active').forEach(modal => {
                modal.classList.remove('active');
            });
            document.body.style.overflow = '';
        }
        
        // Ctrl/Cmd + K 聚焦搜索
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            const searchInput = document.querySelector('.search-box input');
            if (searchInput) searchInput.focus();
        }
        
        // Ctrl/Cmd + N 新建内容
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            location.href = 'create.html';
        }
    });
}

// ===== 滚动动画 =====
function initScrollAnimations() {
    const animateElements = document.querySelectorAll('.animate-on-scroll');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                }
            });
        });
        
        animateElements.forEach(el => observer.observe(el));
    }
}

// ===== 复制文本 =====
function copyToClipboard(text) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('已复制到剪贴板', 'success');
        });
    } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast('已复制到剪贴板', 'success');
    }
}

// ===== 分享功能 =====
function shareContent(title, text, url) {
    if (navigator.share) {
        navigator.share({
            title: title,
            text: text,
            url: url
        }).then(() => {
            showToast('分享成功', 'success');
        }).catch(() => {
            showToast('分享失败', 'error');
        });
    } else {
        copyToClipboard(url);
        showToast('链接已复制，快去分享吧！', 'success');
    }
}

// ===== 本地存储 =====
const Storage = {
    get(key) {
        try {
            return JSON.parse(localStorage.getItem(key));
        } catch (e) {
            return null;
        }
    },
    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },
    remove(key) {
        localStorage.removeItem(key);
    },
    clear() {
        localStorage.clear();
    }
};

// ===== 调试模式 =====
const DEBUG = true;
function debug(...args) {
    if (DEBUG) {
        console.log('[PM社区]', ...args);
    }
}

console.log('%c PM社区 v2.0 %c 加载完成 ', 'background: #6366f1; color: white; padding: 4px 8px; border-radius: 4px 0 0 4px;', 'background: #4f46e5; color: white; padding: 4px 8px; border-radius: 0 4px 4px 0;');
console.log('提示: 在控制台输入 login() 可模拟登录状态，输入 logout() 可退出登录');
