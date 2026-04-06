// ========================================
// PRINTER MANAGEMENT SYSTEM - COMPLETE APP
// ========================================

// ==================== GLOBAL STATE ====================
const AppState = {
    currentUser: JSON.parse(localStorage.getItem('currentUser')) || null,
    printers: [],
    users: [],
    printJobs: [],
    maintenanceLogs: [],
    settings: {},
    selectedPrinterId: 'all',
    stats: {}
};

const API_BASE = (function () {
    if (window.API_BASE) return window.API_BASE;
    const backendPort = window.BACKEND_PORT || '4001';
    const { protocol, hostname, port } = window.location;
    if (port && port !== backendPort) {
        return `${protocol}//${hostname}:${backendPort}/api`;
    }
    return '/api';
})();

function getToken() {
    return localStorage.getItem('token');
}

function setToken(token) {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
}

function setCurrentUser(user) {
    if (user) {
        AppState.currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
    } else {
        AppState.currentUser = null;
        localStorage.removeItem('currentUser');
    }
}

function getAuthHeaders() {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
}

async function apiFetch(path, options = {}) {
    const url = `${API_BASE}${path}`;
    console.log('[apiFetch] Calling:', url, 'Method:', options.method || 'GET');
    
    const headers = {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
        ...options.headers
    };
    console.log('[apiFetch] Headers:', JSON.stringify(headers));

    const response = await fetch(url, {
        ...options,
        headers
    });

    console.log('[apiFetch] Response status:', response.status, 'for', url);
    
    const contentType = response.headers.get('content-type');
    const data = contentType && contentType.includes('application/json') ? await response.json() : null;

    if (!response.ok) {
        const message = data?.message || response.statusText || 'API request failed';
        console.error('[apiFetch] Error:', message, 'Status:', response.status, 'for', url);
        const error = new Error(message);
        error.status = response.status;
        error.data = data;
        throw error;
    }

    return data;
}

function buildQueryString(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            qs.append(key, value);
        }
    });
    const str = qs.toString();
    return str ? `?${str}` : '';
}

async function fetchCurrentUser() {
    try {
        const data = await apiFetch('/auth/me');
        const user = data.user || data;
        setCurrentUser(user);
        return user;
    } catch (err) {
        console.error('Failed to fetch current user', err);
        throw err;
    }
}

async function refreshStats() {
    try {
        const data = await apiFetch('/stats');
        AppState.stats = data;
        updateDashboardStats();
        return data;
    } catch (err) {
        console.error('Failed to load stats:', err);
        showNotification('Unable to load dashboard stats', 'error');
    }
}

async function refreshPrinters(filters = {}) {
    try {
        const data = await apiFetch(`/printers${buildQueryString(filters)}`);
        AppState.printers = Array.isArray(data) ? data : [];
        loadPrinters();
        return AppState.printers;
    } catch (err) {
        console.error('Failed to load printers:', err);
        showNotification('Unable to load printers', 'error');
    }
}

async function refreshUsers(filters = {}) {
    try {
        const data = await apiFetch(`/users${buildQueryString(filters)}`);
        AppState.users = Array.isArray(data) ? data : [];
        loadUsers();
        return AppState.users;
    } catch (err) {
        console.error('Failed to load users:', err);
        showNotification('Unable to load users', 'error');
    }
}

async function refreshPrintQueue(filters = {}) {
    try {
        const data = await apiFetch(`/print-jobs${buildQueryString(filters)}`);
        AppState.printJobs = Array.isArray(data) ? data : [];
        loadPrintQueue();
        updateQueueSummary();
        renderPrinterTabs();
        return AppState.printJobs;
    } catch (err) {
        console.error('Failed to load print queue:', err);
        showNotification('Unable to load print queue', 'error');
    }
}

async function refreshMaintenanceLogs(filters = {}) {
    try {
        const data = await apiFetch(`/maintenance-logs${buildQueryString(filters)}`);
        AppState.maintenanceLogs = Array.isArray(data) ? data : [];
        loadMaintenanceLogs();
        return AppState.maintenanceLogs;
    } catch (err) {
        console.error('Failed to load maintenance logs:', err);
        showNotification('Unable to load maintenance logs', 'error');
    }
}

// ==================== UTILITY FUNCTIONS ====================

// Show notifications
function showNotification(message, type = 'info', duration = 3000) {
    // Try both possible containers
    let container = document.getElementById('toastContainer') || document.querySelector('.toast-container');
    if (!container) {
        container = document.body;
    }
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type} toast toast-${type}`;
    notification.innerHTML = `
        <span class="notification-icon">${getIconForType(type)}</span>
        <span class="notification-message">${message}</span>
        <button class="notification-close" onclick="this.parentElement.remove()">✕</button>
    `;
    
    container.appendChild(notification);
    setTimeout(() => {
        if (notification.parentElement) notification.remove();
    }, duration);
}

function getIconForType(type) {
    const icons = {
        'success': '✅',
        'error': '❌',
        'warning': '⚠️',
        'info': 'ℹ️'
    };
    return icons[type] || 'ℹ️';
}

// Format date
function formatDate(date, format = 'short') {
    const d = new Date(date);
    if (format === 'short') {
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } else if (format === 'long') {
        return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    } else if (format === 'time') {
        return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleDateString('en-US');
}

// Format relative time
function formatRelativeTime(date) {
    const now = new Date();
    const d = new Date(date);
    const diffMs = now - d;
    const diffMins = Math.round(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return formatDate(date, 'short');
}

// Debounce function
function debounce(func, delay) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), delay);
    };
}

// Generate unique ID
function generateId() {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

// ==================== NAVIGATION ====================

function navigateTo(page) {
    // Use relative path for navigation within frontend pages
    window.location.href = page;
}

function updateActiveNavigation() {
    const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
    document.querySelectorAll('.sidebar-menu li').forEach(li => {
        li.classList.remove('active');
        const href = li.getAttribute('data-page') || li.getAttribute('onclick')?.match(/'([^']+)'/)?.[1];
        if (href && href === currentPage) {
            li.classList.add('active');
        }
    });
}

// ==================== AUTHENTICATION ====================

async function checkAuth() {
    const token = getToken();
    const currentPage = window.location.pathname.split('/').pop();
    
    console.log('[checkAuth] Running...');
    console.log('[checkAuth] Token found:', token ? 'YES' : 'NO');
    console.log('[checkAuth] Current page:', currentPage);
    console.log('[checkAuth] AppState.currentUser:', AppState.currentUser);
    console.log('[checkAuth] localStorage currentUser:', localStorage.getItem('currentUser'));

    if (!token) {
        console.log('[checkAuth] No token found, redirecting to login');
        if (currentPage !== 'login.html' && currentPage !== '') {
            window.location.href = '/pages/login.html';
            return false;
        }
        return false;
    }

    if (!AppState.currentUser) {
        const stored = localStorage.getItem('currentUser');
        if (stored) {
            AppState.currentUser = JSON.parse(stored);
        }
    }

    // If token exists but API call fails, check if we have a stored user
    // If we have a stored user in localStorage, consider them authenticated
    const storedUser = localStorage.getItem('currentUser');
    if (!AppState.currentUser && storedUser) {
        AppState.currentUser = JSON.parse(storedUser);
    }

    // Only redirect if there's NO token AND NO stored user
    if (!token && !AppState.currentUser && currentPage !== 'login.html' && currentPage !== '') {
        window.location.href = '/pages/login.html';
        return false;
    }

    // If we have a token but no user and API failed, still allow access if we have stored user
    if (!AppState.currentUser) {
        if (storedUser) {
            AppState.currentUser = JSON.parse(storedUser);
        } else {
            // Try to fetch from API as last resort
            try {
                await fetchCurrentUser();
            } catch (err) {
                console.warn('Auth check failed, but allowing access with stored token:', err);
            }
        }
    }

    // Final check: if still no user and not on login page, redirect
    if (!AppState.currentUser && currentPage !== 'login.html' && currentPage !== '') {
        setToken(null);
        window.location.href = '/pages/login.html';
        return false;
    }

    return true;
}

// ==================== ROLE-BASED ACCESS CONTROL ====================

function applyRoleBasedAccess() {
    const user = AppState.currentUser;
    if (!user) return;
    
    const userRole = user.role ? user.role.toLowerCase() : 'staff';
    console.log('[RoleAccess] Applying access for role:', userRole);
    
    // Hide elements with data-role attribute that don't match user's role
    document.querySelectorAll('[data-role]').forEach(el => {
        const allowedRoles = el.getAttribute('data-role').split(',').map(r => r.trim().toLowerCase());
        if (!allowedRoles.includes(userRole)) {
            el.style.display = 'none';
            console.log('[RoleAccess] Hiding element:', el.tagName, 'allowed roles:', allowedRoles);
        } else {
            el.style.display = '';
        }
    });
    
    // Hide admin-only elements for non-admins
    document.querySelectorAll('.admin-only').forEach(el => {
        if (userRole !== 'admin') {
            el.style.display = 'none';
        } else {
            el.style.display = '';
        }
    });
    
    // Hide tech-only elements for non-tech and non-admin
    document.querySelectorAll('.tech-only').forEach(el => {
        if (userRole !== 'admin' && userRole !== 'technician') {
            el.style.display = 'none';
        } else {
            el.style.display = '';
        }
    });
    
    // Update page title with role
    const pageTitle = document.querySelector('.page-header h2');
    if (pageTitle) {
        const roleLabels = { admin: 'Administrator', technician: 'Technician', staff: 'Staff' };
        pageTitle.textContent = `${roleLabels[userRole] || 'User'} Dashboard`;
    }
}

// Check if user has permission to access the current page
function checkPageAccess() {
    const user = AppState.currentUser;
    if (!user) return false;
    
    const userRole = user.role ? user.role.toLowerCase() : 'staff';
    const currentPage = window.location.pathname.split('/').pop();
    
    // Pages that require admin role
    const adminPages = ['settings.html', 'users.html'];
    if (adminPages.includes(currentPage) && userRole !== 'admin') {
        console.log('[PageAccess] Access denied to', currentPage, 'for role:', userRole);
        showNotification('Access denied. Administrator privileges required.', 'error');
        setTimeout(() => navigateTo('dashboard.html'), 1500);
        return false;
    }
    
    return true;
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        setToken(null);
        setCurrentUser(null);
        showNotification('Logged out successfully', 'success');
        setTimeout(() => window.location.href = '/pages/login.html', 1000);
    }
}

// ==================== DATA FETCHING ====================

async function loadFromLocalStorage() {
    try {
        AppState.settings = JSON.parse(localStorage.getItem('settings')) || {};

        if (!AppState.currentUser) {
            const stored = localStorage.getItem('currentUser');
            if (stored) {
                AppState.currentUser = JSON.parse(stored);
            }
        }
    } catch (e) {
        console.error('Error loading from localStorage:', e);
    }

    const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';

    if (getToken()) {
        try {
            await fetchCurrentUser();

            switch (currentPage) {
                case 'dashboard.html':
                    await refreshStats();
                    break;
                case 'printers.html':
                    await refreshPrinters();
                    break;
                case 'users.html':
                    await refreshUsers();
                    break;
                case 'print-queue.html':
                    await refreshPrintQueue();
                    break;
                case 'maintenance-logs.html':
                    await refreshMaintenanceLogs();
                    break;
            }
        } catch (err) {
            console.warn('Unable to sync with backend, using sample data:', err);
            // Fall back to sample data when backend is unavailable
            loadFromLocalStorageFallback();
        }
    } else {
        // No token - load sample data for offline/demo mode
        loadFromLocalStorageFallback();
    }
}

// Fallback to load sample data when API is unavailable
function loadFromLocalStorageFallback() {
    try {
        // Load from localStorage first
        AppState.printers = JSON.parse(localStorage.getItem('printers')) || [];
        AppState.users = JSON.parse(localStorage.getItem('users')) || [];
        AppState.printJobs = JSON.parse(localStorage.getItem('printJobs')) || [];
        AppState.maintenanceLogs = JSON.parse(localStorage.getItem('maintenanceLogs')) || [];

        // If still empty, load sample data
        if (AppState.printers.length === 0) {
            loadSamplePrinters();
            loadSampleUsers();
            loadSamplePrintJobs();
            loadSampleMaintenanceLogs();
        }
    } catch (e) {
        console.error('Error loading fallback data:', e);
        // Last resort - load sample data directly
        loadSamplePrinters();
        loadSampleUsers();
        loadSamplePrintJobs();
        loadSampleMaintenanceLogs();
    }
}

function saveToLocalStorage() {
    localStorage.setItem('printers', JSON.stringify(AppState.printers));
    localStorage.setItem('users', JSON.stringify(AppState.users));
    localStorage.setItem('printJobs', JSON.stringify(AppState.printJobs));
    localStorage.setItem('maintenanceLogs', JSON.stringify(AppState.maintenanceLogs));
    localStorage.setItem('settings', JSON.stringify(AppState.settings));
}

// Sample data loaders
function loadSamplePrinters() {
    AppState.printers = [
        { id: 'PR001', name: 'HP LaserJet Pro', model: 'M428fdw', status: 'online', ip: '192.168.1.100', location: 'Front Desk', toner: 85, paper: 70, pages: 12345, queue: 3 },
        { id: 'PR002', name: 'Epson WorkForce', model: 'WF-7720', status: 'warning', ip: '192.168.1.101', location: 'Back Office', ink: 15, paper: 90, pages: 8765, queue: 0 },
        { id: 'PR003', name: 'Canon imageCLASS', model: 'MF743Cdw', status: 'online', ip: '192.168.1.102', location: 'Print Station', toner: 60, paper: 45, pages: 25432, queue: 2 },
        { id: 'PR004', name: 'Brother HL-L2350DW', model: 'HL2350', status: 'error', ip: '192.168.1.103', location: 'Front Desk', toner: 5, paper: 20, pages: 5678, queue: 1 }
    ];
    saveToLocalStorage();
}

function loadSampleUsers() {
    AppState.users = [
        { id: 1, name: 'John Admin', username: 'john.admin', email: 'john.admin@print.local', role: 'admin', status: 'active', lastLogin: new Date().toISOString() },
        { id: 2, name: 'Mike Technician', username: 'mike.tech', email: 'mike.tech@print.local', role: 'technician', status: 'active', lastLogin: new Date(Date.now() - 24*60*60*1000).toISOString() },
        { id: 3, name: 'Sarah Staff', username: 'sarah.staff', email: 'sarah.staff@print.local', role: 'staff', status: 'active', lastLogin: new Date().toISOString() },
        { id: 4, name: 'Tom Inactive', username: 'tom.inactive', email: 'tom.inactive@print.local', role: 'staff', status: 'inactive', lastLogin: new Date(Date.now() - 72*60*60*1000).toISOString() }
    ];
    saveToLocalStorage();
}

function loadSamplePrintJobs() {
    AppState.printJobs = [
        { id: 'JOB001', document: 'Report_Q1.pdf', user: 'Sarah Staff', printer: 'HP LaserJet Pro', pages: 15, status: 'printing', progress: 60, priority: 'normal', time: new Date().toISOString() },
        { id: 'JOB002', document: 'Poster_Final.png', user: 'Mike Technician', printer: 'Epson WorkForce', pages: 1, status: 'queued', progress: 0, priority: 'high', time: new Date().toISOString() },
        { id: 'JOB003', document: 'Contract_draft.docx', user: 'John Admin', printer: 'Canon imageCLASS', pages: 8, status: 'completed', progress: 100, priority: 'normal', time: new Date().toISOString() },
        { id: 'JOB004', document: 'Budget_2026.xlsx', user: 'Sarah Staff', printer: 'HP LaserJet Pro', pages: 22, status: 'paused', progress: 30, priority: 'low', time: new Date().toISOString() }
    ];
    saveToLocalStorage();
}

function loadSampleMaintenanceLogs() {
    AppState.maintenanceLogs = [
        { id: 'MNT001', printer: 'HP LaserJet Pro', printerId: 'PR001', date: '2026-03-15', type: 'Cleaning', description: 'Regular cleaning and maintenance', performedBy: 'Mike Technician', status: 'completed', cost: 0, notes: 'All systems normal' },
        { id: 'MNT002', printer: 'Epson WorkForce', printerId: 'PR002', date: '2026-03-20', type: 'Replacement', description: 'Ink cartridge replacement', performedBy: 'External Tech', status: 'scheduled', cost: 89.99, notes: 'Scheduled for next week' },
        { id: 'MNT003', printer: 'Brother HL-L2350DW', printerId: 'PR004', date: '2026-03-10', type: 'Repair', description: 'Firmware update and toner replacement', performedBy: 'John Admin', status: 'completed', cost: 45.00, notes: 'Updated to v2.3.4' }
    ];
    saveToLocalStorage();
}

// ==================== MODAL MANAGEMENT ====================

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Setup modal event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Close modal on Escape key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            document.querySelectorAll('.modal').forEach(modal => {
                if (modal.style.display === 'flex') {
                    modal.style.display = 'none';
                    document.body.style.overflow = 'auto';
                }
            });
        }
    });

    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
});

// ==================== DASHBOARD PAGE ====================

function updateDashboardStats() {
    const totalPrinters = document.getElementById('totalPrinters');
    const activeJobs = document.getElementById('activeJobs');
    const totalIssues = document.getElementById('totalIssues');
    const totalUsers = document.getElementById('totalUsers');
    const recentActivity = document.getElementById('recentActivity');

    // Prefer API stats when available
    if (AppState.stats && Object.keys(AppState.stats).length) {
        if (totalPrinters) totalPrinters.textContent = AppState.stats.printerCount ?? 0;
        if (activeJobs) activeJobs.textContent = AppState.stats.activeJobs ?? 0;
        if (totalIssues) totalIssues.textContent = AppState.stats.issues ?? 0;
        if (totalUsers) totalUsers.textContent = AppState.stats.userCount ?? 0;

        if (recentActivity) {
            const recent = AppState.stats.recentActivity || [];
            recentActivity.innerHTML = recent.map(job => `
                <tr>
                    <td>${job.userName || job.user || ''}</td>
                    <td>${job.document || ''}</td>
                    <td>${job.printerName || job.printer || ''}</td>
                    <td><span class="status-badge status-${job.status}">${job.status}</span></td>
                    <td>${formatRelativeTime(job.created_at || job.time)}</td>
                </tr>
            `).join('') || '<tr><td colspan="5" class="no-data">No recent activity</td></tr>';
        }
        return;
    }

    // Fallback when API stats are not available
    if (totalPrinters) totalPrinters.textContent = AppState.printers.length;
    if (activeJobs) activeJobs.textContent = AppState.printJobs.filter(j => j.status === 'printing' || j.status === 'queued').length;
    if (totalIssues) totalIssues.textContent = AppState.printers.filter(p => p.status === 'error' || p.status === 'warning' || p.status === 'offline').length;
    if (totalUsers) totalUsers.textContent = AppState.users.filter(u => u.status === 'active').length;

    if (recentActivity) {
        const recent = AppState.printJobs.slice(0, 5);
        recentActivity.innerHTML = recent.map(job => `
            <tr>
                <td>${job.user}</td>
                <td>${job.document}</td>
                <td>${job.printer}</td>
                <td><span class="status-badge status-${job.status}">${job.status}</span></td>
                <td>${formatRelativeTime(job.time)}</td>
            </tr>
        `).join('') || '<tr><td colspan="5" class="no-data">No recent activity</td></tr>';
    }
}

function displayCurrentDate() {
    const el = document.getElementById('currentDate');
    if (el) {
        const now = new Date();
        el.textContent = now.toLocaleDateString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
    }
}

function testAllPrinters() {
    showNotification('Test page sent to all printers', 'success');
}

// ==================== PRINTER MANAGEMENT ====================

function loadPrinters(filteredPrinters = null) {
    const printersGrid = document.querySelector('.printer-grid');
    if (!printersGrid) return;

    const printers = filteredPrinters || AppState.printers;

    printersGrid.innerHTML = printers.length === 0
        ? '<div class="no-data"><span class="empty-icon">🖨️</span><h4>No printers found</h4></div>'
        : printers.map(printer => `
        <div class="printer-card">
            <div class="printer-header">
                <div>
                    <h3>${printer.name}</h3>
                    <p class="printer-model">${printer.model}</p>
                </div>
                <span class="status-indicator status-${printer.status}"></span>
            </div>
            <div class="printer-details">
                <p><span>📍</span> ${printer.location}</p>
                <p><span>🌐</span> ${printer.ip}</p>
                <div class="printer-levels">
                    ${printer.toner ? `<div class="level-item">
                        <span>🖨️ Toner</span>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${printer.toner}%; background-color: ${getLevelColor(printer.toner)}"></div>
                        </div>
                        <span>${printer.toner}%</span>
                    </div>` : ''}
                    ${printer.paper ? `<div class="level-item">
                        <span>📄 Paper</span>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${printer.paper}%; background-color: ${getLevelColor(printer.paper)}"></div>
                        </div>
                        <span>${printer.paper}%</span>
                    </div>` : ''}
                </div>
            </div>
            <div class="printer-actions">
                <button class="action-btn" onclick="viewPrinterDetails('${printer.id}')" title="Details">ℹ️</button>
                <button class="action-btn" onclick="editPrinter('${printer.id}')" title="Edit">✏️</button>
                <button class="action-btn" onclick="testPrinter('${printer.id}')" title="Test">🖨️</button>
                <button class="action-btn" onclick="deletePrinter('${printer.id}')" title="Delete">🗑️</button>
            </div>
        </div>
    `).join('');
}

function getLevelColor(level) {
    if (level > 50) return '#4CAF50';
    if (level > 20) return '#FF9800';
    return '#F44336';
}

function filterPrinters() {
    const statusFilter = document.getElementById('status-filter')?.value || 'all';
    const typeFilter = document.getElementById('type-filter')?.value || 'all';
    const searchTerm = document.getElementById('search-printers')?.value.toLowerCase() || '';

    const filtered = AppState.printers.filter(printer => {
        if (statusFilter !== 'all' && printer.status !== statusFilter) return false;
        if (searchTerm && !printer.name.toLowerCase().includes(searchTerm) && !printer.ip.includes(searchTerm)) return false;
        return true;
    });

    loadPrinters(filtered);
}

const debouncedFilterPrinters = debounce(filterPrinters, 300);

function viewPrinterDetails(printerId) {
    const printer = AppState.printers.find(p => p.id === Number(printerId));
    if (printer) {
        showNotification(`Showing details for ${printer.name}`, 'info');
    }
}

async function editPrinter(printerId) {
    const printer = AppState.printers.find(p => p.id === Number(printerId));
    if (!printer) return;

    const name = prompt('Printer Name:', printer.name);
    if (!name) return;

    const model = prompt('Printer Model:', printer.model);
    const ip = prompt('IP Address:', printer.ip);
    const location = prompt('Location:', printer.location);
    const status = prompt('Status (online/offline/error/warning):', printer.status);

    const updatedPrinter = {
        name: name || printer.name,
        model: model || printer.model,
        ip: ip || printer.ip,
        location: location || printer.location,
        status: status || printer.status,
        toner: printer.toner,
        paper: printer.paper
    };

    try {
        await apiFetch(`/printers/${Number(printerId)}`, {
            method: 'PUT',
            body: JSON.stringify(updatedPrinter)
        });
        await refreshPrinters();
        showNotification(`Printer "${updatedPrinter.name}" updated successfully`, 'success');
    } catch (err) {
        showNotification(`Failed to update printer: ${err.message}`, 'error');
    }
}

function testPrinter(printerId) {
    const printer = AppState.printers.find(p => p.id === Number(printerId));
    if (printer) {
        showNotification(`Test page sent to ${printer.name}`, 'success');
    }
}

async function deletePrinter(printerId) {
    console.log('[DEBUG deletePrinter] Attempting to delete printer with ID:', printerId, 'Type:', typeof printerId);
    const printer = AppState.printers.find(p => p.id === Number(printerId));
    console.log('[DEBUG deletePrinter] Found printer:', printer);
    if (printer && confirm(`Delete printer "${printer.name}"?`)) {
        try {
            console.log('[DEBUG deletePrinter] Calling DELETE API for /printers/' + printerId);
            const token = getToken();
            console.log('[DEBUG deletePrinter] Token available:', token ? 'YES' : 'NO');
            await apiFetch(`/printers/${Number(printerId)}`, { method: 'DELETE' });
            await refreshPrinters();
            showNotification(`${printer.name} deleted successfully`, 'success');
        } catch (err) {
            console.error('[DEBUG deletePrinter] Error:', err);
            showNotification(`Failed to delete printer: ${err.message}`, 'error');
        }
    }
}

async function addNewPrinter() {
    console.log('[DEBUG addNewPrinter] Starting add printer flow');
    const name = prompt('Printer Name:');
    if (!name) return;
    
    const model = prompt('Printer Model:');
    if (!model) return;
    
    const ip = prompt('IP Address:');
    if (!ip) return;
    
    const location = prompt('Location:');

    const newPrinter = {
        name,
        model,
        status: 'online',
        ip,
        location: location || 'Unknown',
        toner: 100,
        paper: 100
    };
    console.log('[DEBUG addNewPrinter] New printer data:', newPrinter);

    try {
        console.log('[DEBUG addNewPrinter] Calling POST API /printers');
        const token = getToken();
        console.log('[DEBUG addNewPrinter] Token available:', token ? 'YES' : 'NO');
        await apiFetch('/printers', {
            method: 'POST',
            body: JSON.stringify(newPrinter)
        });
        await refreshPrinters();
        showNotification(`Printer "${name}" added successfully`, 'success');
    } catch (err) {
        console.error('[DEBUG addNewPrinter] Error:', err);
        showNotification(`Failed to add printer: ${err.message}`, 'error');
    }
}

// ==================== USER MANAGEMENT ====================

function loadUsers(filteredUsers = null) {
    const tableBody = document.querySelector('.users-table tbody') || document.getElementById('usersTableBody');
    if (!tableBody) return;

    const users = filteredUsers || AppState.users;

    tableBody.innerHTML = users.length === 0
        ? `<tr><td colspan="6" class="no-data"><div class="empty-state"><span class="empty-icon">👥</span><h4>No users found</h4></div></td></tr>`
        : users.map(user => `
        <tr>
            <td>
                <div class="user-info-cell">
                    <div class="user-avatar">${getRoleAvatar(user.role)}</div>
                    <div>
                        <div class="user-name">${user.name}</div>
                        <div class="user-username">${user.username}</div>
                    </div>
                </div>
            </td>
            <td><span class="role-badge role-${user.role}">${user.role.charAt(0).toUpperCase() + user.role.slice(1)}</span></td>
            <td>${user.email}</td>
            <td><span class="status-badge status-${user.status}">${user.status.charAt(0).toUpperCase() + user.status.slice(1)}</span></td>
            <td>${formatRelativeTime(user.lastLogin)}</td>
            <td>
                <button class="action-btn btn-edit" onclick="editUser(${user.id})" title="Edit">✏️</button>
                <button class="action-btn btn-password" onclick="resetPassword(${user.id})" title="Reset password">🔑</button>
                <button class="action-btn btn-${user.status === 'active' ? 'disable' : 'enable'}" onclick="toggleUserStatus(${user.id})" title="${user.status === 'active' ? 'Disable' : 'Enable'}">
                    ${user.status === 'active' ? '🔒' : '🔓'}
                </button>
                <button class="action-btn btn-delete" onclick="deleteUser(${user.id})" title="Delete">🗑️</button>
            </td>
        </tr>
    `).join('');
}

function getRoleAvatar(role) {
    const avatars = { admin: '👤', technician: '🔧', staff: '👩‍💼' };
    return avatars[role] || '👤';
}

function filterUsers() {
    const roleFilter = document.getElementById('role-filter')?.value || 'all';
    const statusFilter = document.getElementById('status-filter')?.value || 'all';
    const searchTerm = document.getElementById('search-users')?.value.toLowerCase() || '';

    const filtered = AppState.users.filter(user => {
        if (roleFilter !== 'all' && user.role !== roleFilter) return false;
        if (statusFilter !== 'all' && user.status !== statusFilter) return false;
        if (searchTerm && !user.name.toLowerCase().includes(searchTerm) && !user.email.toLowerCase().includes(searchTerm)) return false;
        return true;
    });

    loadUsers(filtered);
}

const debouncedFilterUsers = debounce(filterUsers, 300);

async function validateAndSaveUser() {
    const name = document.getElementById('fullname')?.value.trim();
    const username = document.getElementById('new-username')?.value.trim();
    const email = document.getElementById('email')?.value.trim();
    const role = document.getElementById('role')?.value;
    const password = 'Print@2026';

    if (!name || !username || !email || !role) {
        showNotification('Please fill in all required fields', 'error');
        return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Please enter a valid email address', 'error');
        return false;
    }

    const newUser = {
        name,
        username,
        email,
        role,
        password
    };

    try {
        await apiFetch('/users', {
            method: 'POST',
            body: JSON.stringify(newUser)
        });
        
        await refreshUsers();
        closeModal('addUserModal');
        document.getElementById('addUserForm')?.reset();
        showNotification('User created successfully!', 'success');
        return true;
    } catch (err) {
        showNotification(`Failed to create user: ${err.message}`, 'error');
        return false;
    }
}

async function editUser(userId) {
    const user = AppState.users.find(u => u.id === userId);
    if (!user) return;

    document.getElementById('editUserId').value = userId;
    document.getElementById('editFullname').value = user.name || '';
    document.getElementById('editUsername').value = user.username || '';
    document.getElementById('editEmail').value = user.email || '';
    document.getElementById('editRole').value = user.role || '';
    document.getElementById('editStatus').value = user.status || 'active';
    
    openModal('editUserModal');
}

async function updateUser() {
    const userId = document.getElementById('editUserId').value;
    const name = document.getElementById('editFullname').value.trim();
    const email = document.getElementById('editEmail').value.trim();
    const role = document.getElementById('editRole').value;
    const status = document.getElementById('editStatus').value;

    if (!name || !email || !role) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }

    const updates = { name, email, role, status };

    try {
        await apiFetch(`/users/${userId}`, {
            method: 'PUT',
            body: JSON.stringify(updates)
        });
        
        await refreshUsers();
        closeModal('editUserModal');
        showNotification('User updated successfully!', 'success');
    } catch (err) {
        showNotification(`Failed to update user: ${err.message}`, 'error');
    }
}

async function resetPassword(userId) {
    const user = AppState.users.find(u => u.id === userId);
    if (!user) return;

    if (confirm(`Reset password for ${user.name}?`)) {
        try {
            const newPassword = 'PrintReset@' + Math.floor(Math.random() * 10000);
            await apiFetch(`/users/${userId}/reset-password`, {
                method: 'PUT',
                body: JSON.stringify({ password: newPassword })
            });
            showNotification(`Password reset for ${user.name}. New password: ${newPassword}`, 'success');
        } catch (err) {
            showNotification(`Failed to reset password: ${err.message}`, 'error');
        }
    }
}

async function toggleUserStatus(userId) {
    const user = AppState.users.find(u => u.id === userId);
    if (!user) return;

    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    if (confirm(`Are you sure you want to ${newStatus === 'active' ? 'enable' : 'disable'} ${user.name}?`)) {
        try {
            await apiFetch(`/users/${userId}`, {
                method: 'PUT',
                body: JSON.stringify({ status: newStatus })
            });
            
            await refreshUsers();
            showNotification(`${user.name} has been ${newStatus}`, 'success');
        } catch (err) {
            showNotification(`Failed to update user status: ${err.message}`, 'error');
        }
    }
}

async function deleteUser(userId) {
    const user = AppState.users.find(u => u.id === userId);
    if (!user) return;

    if (confirm(`Delete user "${user.name}"?`)) {
        try {
            await apiFetch(`/users/${userId}`, { method: 'DELETE' });
            await refreshUsers();
            showNotification(`${user.name} deleted successfully`, 'success');
        } catch (err) {
            showNotification(`Failed to delete user: ${err.message}`, 'error');
        }
    }
}

function openAddUserModal() {
    openModal('addUserModal');
}

function closeAddUserModal() {
    closeModal('addUserModal');
    document.getElementById('addUserForm')?.reset();
}

// ==================== PRINT QUEUE MANAGEMENT ====================

function loadPrintQueue() {
    const queueTable = document.getElementById('queueTableBody');
    if (!queueTable) return;

    queueTable.innerHTML = AppState.printJobs.length === 0
        ? '<tr><td colspan="9" class="no-data">No print jobs</td></tr>'
        : AppState.printJobs.map(job => `
        <tr class="job-row status-${job.status}">
            <td>${job.id}</td>
            <td>${job.document}</td>
            <td>${job.user}</td>
            <td>${job.printer}</td>
            <td>${job.pages}</td>
            <td><span class="status-badge status-${job.status}">${job.status}</span></td>
            <td>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${job.progress}%"></div>
                </div>
                <span>${job.progress}%</span>
            </td>
            <td><span class="priority-badge priority-${job.priority}">${job.priority}</span></td>
            <td>
                ${job.status === 'queued' ? `<button class="action-btn" onclick="pauseJob('${job.id}')">⏸️</button>` : ''}
                ${job.status === 'paused' ? `<button class="action-btn" onclick="resumeJob('${job.id}')">▶️</button>` : ''}
                ${job.status === 'printing' ? `<button class="action-btn" onclick="cancelJob('${job.id}')">⏹️</button>` : ''}
                ${job.status === 'completed' ? `<button class="action-btn" onclick="reprintJob('${job.id}')">🔄</button>` : ''}
                <button class="action-btn" onclick="deleteJob('${job.id}')">🗑️</button>
            </td>
        </tr>
    `).join('');
}

function updateQueueSummary() {
    const summary = document.getElementById('queueSummary');
    if (!summary) return;

    const printing = AppState.printJobs.filter(j => j.status === 'printing').length;
    const queued = AppState.printJobs.filter(j => j.status === 'queued').length;
    const completed = AppState.printJobs.filter(j => j.status === 'completed').length;

    summary.innerHTML = `
        <div class="summary-card">
            <h4>Printing</h4>
            <p>${printing}</p>
        </div>
        <div class="summary-card">
            <h4>Queued</h4>
            <p>${queued}</p>
        </div>
        <div class="summary-card">
            <h4>Completed</h4>
            <p>${completed}</p>
        </div>
    `;
}

async function pauseJob(jobId) {
    try {
        await apiFetch(`/print-jobs/${jobId}`, {
            method: 'PUT',
            body: JSON.stringify({ status: 'paused' })
        });
        await refreshPrintQueue();
        showNotification('Job paused', 'warning');
    } catch (err) {
        showNotification(`Failed to pause job: ${err.message}`, 'error');
    }
}

async function resumeJob(jobId) {
    try {
        await apiFetch(`/print-jobs/${jobId}`, {
            method: 'PUT',
            body: JSON.stringify({ status: 'printing' })
        });
        await refreshPrintQueue();
        showNotification('Job resumed', 'success');
    } catch (err) {
        showNotification(`Failed to resume job: ${err.message}`, 'error');
    }
}

async function cancelJob(jobId) {
    if (!confirm('Cancel this print job?')) return;
    
    try {
        await apiFetch(`/print-jobs/${jobId}`, {
            method: 'PUT',
            body: JSON.stringify({ status: 'cancelled' })
        });
        await refreshPrintQueue();
        showNotification('Job cancelled', 'error');
    } catch (err) {
        showNotification(`Failed to cancel job: ${err.message}`, 'error');
    }
}

async function deleteJob(jobId) {
    if (!confirm('Delete this print job?')) return;
    
    try {
        await apiFetch(`/print-jobs/${jobId}`, { method: 'DELETE' });
        await refreshPrintQueue();
        showNotification('Job deleted', 'success');
    } catch (err) {
        showNotification(`Failed to delete job: ${err.message}`, 'error');
    }
}

async function reprintJob(jobId) {
    const job = AppState.printJobs.find(j => j.id === jobId);
    if (!job) return;

    const newJob = {
        document: job.document,
        printer_id: job.printer_id,
        pages: job.pages,
        priority: job.priority || 'normal'
    };

    try {
        await apiFetch('/print-jobs', {
            method: 'POST',
            body: JSON.stringify(newJob)
        });
        await refreshPrintQueue();
        showNotification('Job queued for reprinting', 'success');
    } catch (err) {
        showNotification(`Failed to reprint job: ${err.message}`, 'error');
    }
}

function renderPrinterTabs() {
    const container = document.getElementById('printerTabs');
    if (!container) return;

    const printers = AppState.printers;
    container.innerHTML = `
        <button class="printer-tab active" onclick="filterQueueByPrinter('all')">All Printers</button>
        ${printers.map(p => `
            <button class="printer-tab" onclick="filterQueueByPrinter('${p.id}')">${p.name}</button>
        `).join('')}
    `;
}

function filterQueueByPrinter(printerId) {
    document.querySelectorAll('.printer-tab').forEach(tab => tab.classList.remove('active'));
    event?.target?.classList.add('active');
    
    let filtered = AppState.printJobs;
    if (printerId !== 'all') {
        const printer = AppState.printers.find(p => p.id === printerId);
        if (printer) {
            filtered = AppState.printJobs.filter(j => j.printer === printer.name);
        }
    }

    loadPrintQueue();
}

// ==================== MAINTENANCE LOGS ====================

function loadMaintenanceLogs(filteredLogs = null) {
    const tableBody = document.getElementById('logsTableBody');
    if (!tableBody) return;

    const logs = filteredLogs || AppState.maintenanceLogs;

    tableBody.innerHTML = logs.length === 0
        ? '<tr><td colspan="7" class="no-data">No maintenance logs</td></tr>'
        : logs.map(log => `
        <tr>
            <td>${formatDate(log.date)}</td>
            <td>${log.printer}</td>
            <td>${log.performedBy || 'N/A'}</td>
            <td>${log.type}</td>
            <td>${log.description}</td>
            <td>$${log.cost || 0}</td>
            <td>
                <button class="action-btn" onclick="editMaintenanceLog('${log.id}')">✏️</button>
                <button class="action-btn" onclick="deleteMaintenanceLog('${log.id}')">🗑️</button>
            </td>
        </tr>
    `).join('');

    updateMaintenanceSummary();
}

function updateMaintenanceSummary() {
    const totalLogs = document.getElementById('totalLogs');
    const monthLogs = document.getElementById('monthLogs');
    const pendingIssues = document.getElementById('pendingIssues');

    if (totalLogs) totalLogs.textContent = AppState.maintenanceLogs.length;

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const monthCount = AppState.maintenanceLogs.filter(log => {
        const date = new Date(log.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    }).length;

    if (monthLogs) monthLogs.textContent = monthCount;

    const pending = AppState.maintenanceLogs.filter(log => log.status === 'scheduled' || log.status === 'pending').length;
    if (pendingIssues) pendingIssues.textContent = pending;
}

function filterMaintenanceLogs() {
    const printerFilter = document.getElementById('filterPrinter')?.value || '';
    const technicianFilter = document.getElementById('filterTechnician')?.value || '';
    const typeFilter = document.getElementById('filterType')?.value || '';
    const dateFilter = document.getElementById('filterDate')?.value || '';

    const filtered = AppState.maintenanceLogs.filter(log => {
        if (printerFilter && log.printer !== printerFilter) return false;
        if (technicianFilter && log.performedBy !== technicianFilter) return false;
        if (typeFilter && log.type !== typeFilter) return false;
        if (dateFilter && log.date !== dateFilter) return false;
        return true;
    });

    loadMaintenanceLogs(filtered);
}

async function editMaintenanceLog(logId) {
    const log = AppState.maintenanceLogs.find(l => l.id === logId);
    if (!log) return;

    showNotification(`Editing maintenance log for printer ID: ${log.printer_id}`, 'info');
}

async function deleteMaintenanceLog(logId) {
    if (!confirm('Delete this maintenance log?')) return;

    try {
        await apiFetch(`/maintenance-logs/${logId}`, { method: 'DELETE' });
        await refreshMaintenanceLogs();
        showNotification('Maintenance log deleted', 'success');
    } catch (err) {
        showNotification(`Failed to delete log: ${err.message}`, 'error');
    }
}

async function addMaintenanceLog() {
    const printerIdStr = prompt('Printer ID:');
    if (!printerIdStr) return;

    const type = prompt('Type (Cleaning/Repair/Replacement):');
    if (!type) return;

    const performedBy = prompt('Performed By:');
    const description = prompt('Description:');
    const costStr = prompt('Cost ($):');
    const cost = parseFloat(costStr) || 0;

    const newLog = {
        printer_id: parseInt(printerIdStr),
        date: new Date().toISOString().split('T')[0],
        type,
        description: description || '',
        performed_by: performedBy || 'Unknown',
        status: 'completed',
        cost,
        notes: ''
    };

    try {
        await apiFetch('/maintenance-logs', {
            method: 'POST',
            body: JSON.stringify(newLog)
        });
        await refreshMaintenanceLogs();
        showNotification('Maintenance log created', 'success');
    } catch (err) {
        showNotification(`Failed to create maintenance log: ${err.message}`, 'error');
    }
}

function populateMaintenanceFilters() {
    // Populate printer filter
    const printerFilter = document.getElementById('filterPrinter');
    if (printerFilter) {
        const printers = [...new Set(AppState.maintenanceLogs.map(l => l.printer))];
        printerFilter.innerHTML = '<option value="">All Printers</option>' +
            printers.map(p => `<option value="${p}">${p}</option>`).join('');
    }

    // Populate technician filter
    const technicianFilter = document.getElementById('filterTechnician');
    if (technicianFilter) {
        const technicians = [...new Set(AppState.maintenanceLogs.map(l => l.performedBy).filter(Boolean))];
        technicianFilter.innerHTML = '<option value="">All Technicians</option>' +
            technicians.map(t => `<option value="${t}">${t}</option>`).join('');
    }
}

function exportMaintenanceLogsCSV() {
    const headers = ['Date', 'Printer', 'Technician', 'Type', 'Description', 'Cost'];
    const rows = AppState.maintenanceLogs.map(log => [
        formatDate(log.date),
        log.printer,
        log.performedBy || 'N/A',
        log.type,
        log.description,
        `$${log.cost || 0}`
    ]);

    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'maintenance-logs.csv';
    a.click();
    window.URL.revokeObjectURL(url);
    showNotification('Maintenance logs exported', 'success');
}

// ==================== REPORTS PAGE ====================

function generateReport() {
    const reportType = document.getElementById('reportType')?.value || 'printer-usage';
    const dateRange = parseInt(document.getElementById('dateRange')?.value || '7');
    const container = document.getElementById('reportContainer');

    if (!container) return;

    let reportHtml = '';

    if (reportType === 'printer-usage') {
        reportHtml = `
            <h3>Printer Usage Report</h3>
            <p>Last ${dateRange} days</p>
            <table style="width: 100%;">
                <tr><th>Printer</th><th>Pages Printed</th><th>Jobs</th><th>Avg Job Size</th></tr>
                ${AppState.printers.slice(0, 3).map(p => `
                    <tr>
                        <td>${p.name}</td>
                        <td>${p.pages || 0}</td>
                        <td>${p.queue || 0}</td>
                        <td>${p.pages && p.queue ? Math.round(p.pages / (p.queue || 1)) : 0}</td>
                    </tr>
                `).join('')}
            </table>
        `;
    } else if (reportType === 'maintenance') {
        reportHtml = `
            <h3>Maintenance History Report</h3>
            <p>Total Maintenance Items: ${AppState.maintenanceLogs.length}</p>
            <p>Total Cost: $${AppState.maintenanceLogs.reduce((sum, log) => sum + (log.cost || 0), 0).toFixed(2)}</p>
        `;
    } else if (reportType === 'user-activity') {
        reportHtml = `
            <h3>User Activity Report</h3>
            <p>Active Users: ${AppState.users.filter(u => u.status === 'active').length}</p>
            <p>Total Print Jobs: ${AppState.printJobs.length}</p>
        `;
    } else if (reportType === 'cost') {
        const totalMaintenance = AppState.maintenanceLogs.reduce((sum, log) => sum + (log.cost || 0), 0);
        reportHtml = `
            <h3>Cost Analysis Report</h3>
            <p>Total Maintenance Cost: $${totalMaintenance.toFixed(2)}</p>
            <p>Avg Cost per Job: $${(totalMaintenance / (AppState.printJobs.length || 1)).toFixed(2)}</p>
        `;
    }

    container.innerHTML = reportHtml;
    showNotification('Report generated', 'success');
}

function applyReportFilters() {
    generateReport();
}

function exportReport() {
    showNotification('Report exported successfully', 'success');
}

// ==================== SETTINGS PAGE ====================

function switchTab(tabName) {
    // Hide all sections
    document.querySelectorAll('.settings-section').forEach(section => {
        section.style.display = 'none';
    });

    // Remove active class from all tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected section
    const section = document.getElementById(`${tabName}-section`);
    if (section) {
        section.style.display = 'block';
    }

    // Add active class to clicked tab
    event?.target?.classList.add('active');

    localStorage.setItem('activeSettingsTab', tabName);
}

function restoreActiveTab() {
    const activeTab = localStorage.getItem('activeSettingsTab') || 'general';
    const btn = document.querySelector(`[data-tab="${activeTab}"]`);
    if (btn) btn.click();
}

function saveAllSettings() {
    const settings = {
        systemName: document.getElementById('system-name')?.value || 'Printer Management System',
        language: document.getElementById('language')?.value || 'en-US',
        timezone: document.getElementById('timezone')?.value || 'EST',
        dateFormat: document.getElementById('date-format')?.value || 'MM/DD/YYYY',
        sessionTimeout: parseInt(document.getElementById('session-timeout')?.value || '30'),
        maxLoginAttempts: parseInt(document.getElementById('max-login-attempts')?.value || '5')
    };

    AppState.settings = settings;
    saveToLocalStorage();
    showNotification('Settings saved successfully!', 'success');
}

function resetToDefaults() {
    if (confirm('Reset all settings to defaults?')) {
        AppState.settings = {};
        localStorage.removeItem('settings');
        window.location.reload();
    }
}

function loadSettings() {
    if (AppState.settings.systemName) {
        const el = document.getElementById('system-name');
        if (el) el.value = AppState.settings.systemName;
    }
    if (AppState.settings.language) {
        const el = document.getElementById('language');
        if (el) el.value = AppState.settings.language;
    }
}

// ==================== PAGE INITIALIZATION ====================

async function initializePage() {
    const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';

    // Check authentication for all pages except login
    if (currentPage !== 'login.html' && currentPage !== '') {
        const authenticated = await checkAuth();
        if (!authenticated) return;
        
        // Check page-level access control
        if (!checkPageAccess()) return;
    }

    // Load data
    await loadFromLocalStorage();

    // Apply role-based access control
    applyRoleBasedAccess();

    // Update user info in navbar
    const userNameEl = document.getElementById('userName');
    if (userNameEl && AppState.currentUser) {
        userNameEl.textContent = AppState.currentUser.name || 'Admin';
    }

    // Update logout button
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.onclick = logout;
    }

    // Update navigation
    updateActiveNavigation();

    // Page-specific initialization
    switch (currentPage) {
        case 'dashboard.html':
            displayCurrentDate();
            updateDashboardStats();
            break;

        case 'printers.html':
            await refreshPrinters();
            const statusFilter = document.getElementById('status-filter');
            const searchPrinters = document.getElementById('search-printers');
            const addBtn = document.getElementById('addPrinterBtn');
            if (statusFilter) statusFilter.addEventListener('change', filterPrinters);
            if (searchPrinters) searchPrinters.addEventListener('input', debouncedFilterPrinters);
            if (addBtn) addBtn.addEventListener('click', addNewPrinter);
            break;

        case 'users.html':
            await refreshUsers();
            const roleFilterEl = document.getElementById('role-filter');
            const statusFilterEl = document.getElementById('status-filter');
            const searchUsersEl = document.getElementById('search-users');
            if (roleFilterEl) roleFilterEl.addEventListener('change', filterUsers);
            if (statusFilterEl) statusFilterEl.addEventListener('change', filterUsers);
            if (searchUsersEl) searchUsersEl.addEventListener('input', debouncedFilterUsers);
            break;

        case 'print-queue.html':
            await refreshPrintQueue();
            updateQueueSummary();
            renderPrinterTabs();
            break;

        case 'maintenance-logs.html':
            await refreshMaintenanceLogs();
            populateMaintenanceFilters();
            const applyFiltersBtn = document.getElementById('applyFiltersBtn');
            const resetFiltersBtn = document.getElementById('resetFiltersBtn');
            const addLogBtn = document.getElementById('addLogBtn');
            const exportCsvBtn = document.getElementById('exportCsvBtn');
            if (applyFiltersBtn) applyFiltersBtn.addEventListener('click', filterMaintenanceLogs);
            if (resetFiltersBtn) resetFiltersBtn.addEventListener('click', () => loadMaintenanceLogs());
            if (addLogBtn) addLogBtn.addEventListener('click', addMaintenanceLog);
            if (exportCsvBtn) exportCsvBtn.addEventListener('click', exportMaintenanceLogsCSV);
            break;

        case 'reports.html':
            generateReport();
            break;

        case 'settings.html':
            loadSettings();
            restoreActiveTab();
            break;
    }
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', initializePage);

// Setup sidebar navigation
document.addEventListener('DOMContentLoaded', function() {
    // Handle sidebar navigation for data-page attributes
    document.querySelectorAll('[data-page]').forEach(item => {
        item.addEventListener('click', function() {
            navigateTo(this.getAttribute('data-page'));
        });
    });
});
