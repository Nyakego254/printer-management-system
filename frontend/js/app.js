// frontend/js/app.js - Main application logic

// ==================== GLOBAL STATE ====================
const AppState = {
    currentUser: JSON.parse(sessionStorage.getItem('currentUser')) || null,
    printers: [],
    users: [],
    printJobs: [],
    maintenanceLogs: []
};

// ==================== UTILITY FUNCTIONS ====================

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span class="notification-icon">${type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️'}</span>
        <span class="notification-message">${message}</span>
        <button class="notification-close" onclick="this.parentElement.remove()">✕</button>
    `;
    document.body.appendChild(notification);
    setTimeout(() => {
        if (notification.parentElement) notification.remove();
    }, 5000);
}

// Format date
function formatDate(date) {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// Debounce function
function debounce(func, delay) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), delay);
    };
}

// ==================== NAVIGATION ====================
function navigateTo(page) {
    window.location.href = page;
}

// ==================== AUTHENTICATION ====================

// Login function
function login(event) {
    event.preventDefault();

    const username = document.getElementById('username')?.value.trim();
    const password = document.getElementById('password')?.value.trim();

    if (!username || !password) {
        showNotification('Please enter both username and password', 'error');
        return false;
    }

    // Use the users array from AppState (or fallback to hardcoded demo users)
    const validUsers = [
        { username: 'admin', password: 'admin123', name: 'Admin John', role: 'Administrator' },
        { username: 'tech', password: 'tech123', name: 'Mike Technician', role: 'Technician' },
        { username: 'staff', password: 'staff123', name: 'Sarah Staff', role: 'Staff' }
    ];

    const user = validUsers.find(u => u.username === username && u.password === password);
    if (user) {
        // Store user in sessionStorage
        sessionStorage.setItem('currentUser', JSON.stringify({
            name: user.name,
            role: user.role,
            username: user.username
        }));
        AppState.currentUser = JSON.parse(sessionStorage.getItem('currentUser'));

        showNotification(`Welcome ${user.name}!`, 'success');
        setTimeout(() => navigateTo('dashboard.html'), 1000);
    } else {
        showNotification('Invalid username or password', 'error');
    }
    return false;
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.removeItem('currentUser');
        AppState.currentUser = null;
        showNotification('Logged out', 'info');
        setTimeout(() => navigateTo('login.html'), 1000);
    }
}

// Check authentication (redirect to login if not authenticated)
function checkAuth() {
    if (!AppState.currentUser) {
        const currentPage = window.location.pathname.split('/').pop();
        if (currentPage !== 'login.html') {
            window.location.href = 'login.html';
            return false;
        }
    }
    return true;
}

// Toggle password visibility
function togglePasswordVisibility(inputId, toggleId) {
    const passwordInput = document.getElementById(inputId);
    const toggleIcon = document.getElementById(toggleId);
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.textContent = '👁️‍🗨️';
    } else {
        passwordInput.type = 'password';
        toggleIcon.textContent = '👁️';
    }
}

// ==================== DATA PERSISTENCE ====================

// Load all data from localStorage
function loadFromLocalStorage() {
    try {
        AppState.printers = JSON.parse(localStorage.getItem('printers')) || [];
        AppState.users = JSON.parse(localStorage.getItem('users')) || [];
        AppState.printJobs = JSON.parse(localStorage.getItem('printJobs')) || [];
        AppState.maintenanceLogs = JSON.parse(localStorage.getItem('maintenanceLogs')) || [];
    } catch (e) {
        console.error('Error loading from localStorage:', e);
    }

    // If empty, load sample data
    if (AppState.printers.length === 0) loadSamplePrinters();
    if (AppState.users.length === 0) loadSampleUsers();
    if (AppState.printJobs.length === 0) loadSamplePrintJobs();
    if (AppState.maintenanceLogs.length === 0) loadSampleMaintenanceLogs();
}

// Save all data to localStorage
function saveToLocalStorage() {
    localStorage.setItem('printers', JSON.stringify(AppState.printers));
    localStorage.setItem('users', JSON.stringify(AppState.users));
    localStorage.setItem('printJobs', JSON.stringify(AppState.printJobs));
    localStorage.setItem('maintenanceLogs', JSON.stringify(AppState.maintenanceLogs));
}

// Sample data (same as originally in AppState)
function loadSamplePrinters() {
    AppState.printers = [
        { id: 1, name: 'HP LaserJet Pro', model: 'M428fdw', status: 'active', ip: '192.168.1.101', location: 'Front Desk', inkLevel: 85, paperLevel: 70 },
        { id: 2, name: 'Epson WorkForce', model: 'WF-7720', status: 'warning', ip: '192.168.1.102', location: 'Back Office', inkLevel: 15, paperLevel: 90 },
        { id: 3, name: 'Canon imageCLASS', model: 'MF743Cdw', status: 'active', ip: '192.168.1.103', location: 'Print Station', inkLevel: 60, paperLevel: 45 },
        { id: 4, name: 'Brother HL-L2350DW', model: 'HL2350', status: 'error', ip: '192.168.1.104', location: 'Front Desk', inkLevel: 5, paperLevel: 20 }
    ];
    saveToLocalStorage();
}

function loadSampleUsers() {
    AppState.users = [
        { id: 1, name: 'John Admin', username: '@john.admin', email: 'john.admin@print.local', role: 'admin', status: 'active', lastLogin: 'Today, 09:30 AM', avatar: '👤' },
        { id: 2, name: 'Mike Technician', username: '@mike.tech', email: 'mike.tech@print.local', role: 'technician', status: 'active', lastLogin: 'Yesterday, 04:15 PM', avatar: '🔧' },
        { id: 3, name: 'Sarah Staff', username: '@sarah.staff', email: 'sarah.staff@print.local', role: 'staff', status: 'active', lastLogin: 'Today, 10:15 AM', avatar: '👩‍💼' },
        { id: 4, name: 'Tom Inactive', username: '@tom.inactive', email: 'tom.inactive@print.local', role: 'staff', status: 'inactive', lastLogin: '3 days ago', avatar: '👤' }
    ];
    saveToLocalStorage();
}

function loadSamplePrintJobs() {
    AppState.printJobs = [
        { id: 1, printer: 'HP LaserJet Pro', user: 'Sarah Staff', document: 'Report_Q1.pdf', pages: 15, status: 'printing', progress: 60, priority: 'normal' },
        { id: 2, printer: 'Epson WorkForce', user: 'Mike Technician', document: 'Poster_Final.png', pages: 1, status: 'queued', progress: 0, priority: 'high' },
        { id: 3, printer: 'Canon imageCLASS', user: 'John Admin', document: 'Contract_draft.docx', pages: 8, status: 'completed', progress: 100, priority: 'normal' },
        { id: 4, printer: 'HP LaserJet Pro', user: 'Sarah Staff', document: 'Budget_2026.xlsx', pages: 22, status: 'paused', progress: 30, priority: 'low' }
    ];
    saveToLocalStorage();
}

function loadSampleMaintenanceLogs() {
    AppState.maintenanceLogs = [
        { id: 1, printer: 'HP LaserJet Pro', date: '2026-03-15', type: 'Cleaning', performedBy: 'Mike Technician', status: 'completed', notes: 'Regular cleaning' },
        { id: 2, printer: 'Epson WorkForce', date: '2026-03-20', type: 'Printhead Replacement', performedBy: 'External Tech', status: 'scheduled', notes: 'Scheduled replacement' },
        { id: 3, printer: 'Brother HL-L2350DW', date: '2026-03-10', type: 'Firmware Update', performedBy: 'John Admin', status: 'completed', notes: 'Updated to v2.3.4' }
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

// Close modal with Escape key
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
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
};

// ==================== USER MANAGEMENT ====================

function loadUsers(filteredUsers = null) {
    const tableBody = document.querySelector('.users-table tbody');
    if (!tableBody) return;

    const users = filteredUsers || AppState.users;

    if (users.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="no-data">
                    <div class="empty-state">
                        <span class="empty-icon">👥</span>
                        <h4>No users found</h4>
                        <p>Try adjusting your filters or add a new user</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = users.map(user => `
        <tr>
            <td>
                <div class="user-info-cell">
                    <div class="user-avatar">${user.avatar}</div>
                    <div>
                        <div class="user-name">${user.name}</div>
                        <div class="user-username">${user.username}</div>
                    </div>
                </div>
            </td>
            <td><span class="role-badge role-${user.role}">${user.role.charAt(0).toUpperCase() + user.role.slice(1)}</span></td>
            <td>${user.email}</td>
            <td><span class="status-badge status-${user.status === 'active' ? 'success' : 'danger'}">${user.status.charAt(0).toUpperCase() + user.status.slice(1)}</span></td>
            <td>${user.lastLogin}</td>
            <td>
                <button class="action-btn btn-edit" onclick="editUser(${user.id})" title="Edit user">✏️</button>
                <button class="action-btn btn-reset-pwd" onclick="resetPassword(${user.id})" title="Reset password">🔑</button>
                <button class="action-btn btn-${user.status === 'active' ? 'disable' : 'enable'}" onclick="toggleUserStatus(${user.id})" title="${user.status === 'active' ? 'Disable' : 'Enable'} user">
                    ${user.status === 'active' ? '🔒' : '🔓'}
                </button>
            </td>
        </tr>
    `).join('');
}

function filterUsers() {
    const roleFilter = document.getElementById('role-filter')?.value || 'all';
    const statusFilter = document.getElementById('status-filter')?.value || 'all';
    const searchTerm = document.getElementById('search-users')?.value.toLowerCase() || '';

    const filtered = AppState.users.filter(user => {
        if (roleFilter !== 'all' && user.role !== roleFilter) return false;
        if (statusFilter !== 'all' && user.status !== statusFilter) return false;
        if (searchTerm) {
            return user.name.toLowerCase().includes(searchTerm) ||
                   user.username.toLowerCase().includes(searchTerm) ||
                   user.email.toLowerCase().includes(searchTerm);
        }
        return true;
    });

    loadUsers(filtered);
}

const debouncedFilterUsers = debounce(filterUsers, 300);

function validateAndSaveUser() {
    const fullname = document.getElementById('fullname')?.value.trim();
    const username = document.getElementById('new-username')?.value.trim();
    const email = document.getElementById('email')?.value.trim();
    const role = document.getElementById('role')?.value;

    // Validation
    if (!fullname) {
        showNotification('Please enter full name', 'error');
        document.getElementById('fullname').focus();
        return false;
    }
    if (!username) {
        showNotification('Please enter username', 'error');
        document.getElementById('new-username').focus();
        return false;
    }
    if (!email) {
        showNotification('Please enter email', 'error');
        document.getElementById('email').focus();
        return false;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        showNotification('Please enter a valid email address', 'error');
        document.getElementById('email').focus();
        return false;
    }
    if (!role) {
        showNotification('Please select a role', 'error');
        document.getElementById('role').focus();
        return false;
    }
    if (AppState.users.some(u => u.username === '@' + username)) {
        showNotification('Username already exists', 'error');
        return false;
    }

    const newUser = {
        id: AppState.users.length + 1,
        name: fullname,
        username: '@' + username,
        email: email,
        role: role,
        status: 'active',
        lastLogin: 'Never',
        avatar: getAvatarForRole(role)
    };

    AppState.users.push(newUser);
    saveToLocalStorage();
    loadUsers();
    closeModal('addUserModal');
    showNotification('User created successfully!', 'success');
    document.getElementById('addUserForm')?.reset();
    return true;
}

function getAvatarForRole(role) {
    const avatars = { admin: '👤', technician: '🔧', staff: '👩‍💼' };
    return avatars[role] || '👤';
}

function editUser(userId) {
    const user = AppState.users.find(u => u.id === userId);
    if (!user) return;
    showNotification(`Editing user: ${user.name}`, 'info');
    // Implementation for edit modal would go here
}

function resetPassword(userId) {
    const user = AppState.users.find(u => u.id === userId);
    if (!user) return;
    document.getElementById('reset-user-name').textContent = user.name;
    openModal('resetPwdModal');
}

function toggleUserStatus(userId) {
    const user = AppState.users.find(u => u.id === userId);
    if (!user) return;
    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    const action = newStatus === 'active' ? 'enabled' : 'disabled';
    if (confirm(`Are you sure you want to ${newStatus === 'active' ? 'enable' : 'disable'} ${user.name}?`)) {
        user.status = newStatus;
        saveToLocalStorage();
        loadUsers();
        showNotification(`${user.name} has been ${action}`, 'success');
    }
}

function copyPassword(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.select();
    input.setSelectionRange(0, 99999);
    navigator.clipboard.writeText(input.value).then(() => {
        showNotification('Password copied to clipboard!', 'success');
    }).catch(() => {
        document.execCommand('copy');
        showNotification('Password copied to clipboard!', 'success');
    });
}

// ==================== PRINTER MANAGEMENT ====================

function loadPrinters() {
    const printersGrid = document.querySelector('.printer-grid');
    if (!printersGrid) return;

    printersGrid.innerHTML = AppState.printers.map(printer => `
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
                    <div class="level-item">
                        <span>🖨️ Toner</span>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${printer.inkLevel}%; background-color: ${getLevelColor(printer.inkLevel)}"></div>
                        </div>
                        <span>${printer.inkLevel}%</span>
                    </div>
                    <div class="level-item">
                        <span>📄 Paper</span>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${printer.paperLevel}%; background-color: ${getLevelColor(printer.paperLevel)}"></div>
                        </div>
                        <span>${printer.paperLevel}%</span>
                    </div>
                </div>
            </div>
            <div class="printer-actions">
                <button class="action-btn" onclick="printerDetails(${printer.id})" title="Details">ℹ️</button>
                <button class="action-btn" onclick="printerMaintenance(${printer.id})" title="Maintenance">🔧</button>
                <button class="action-btn" onclick="testPrint(${printer.id})" title="Test Print">🖨️</button>
                <button class="action-btn" onclick="restartPrinter(${printer.id})" title="Restart">🔄</button>
            </div>
        </div>
    `).join('');
}

function getLevelColor(level) {
    if (level > 50) return '#4CAF50';
    if (level > 20) return '#FF9800';
    return '#F44336';
}

function printerDetails(printerId) {
    const printer = AppState.printers.find(p => p.id === printerId);
    showNotification(`Showing details for ${printer.name}`, 'info');
}

function printerMaintenance(printerId) {
    const printer = AppState.printers.find(p => p.id === printerId);
    showNotification(`Maintenance scheduled for ${printer.name}`, 'success');
}

function testPrint(printerId) {
    const printer = AppState.printers.find(p => p.id === printerId);
    showNotification(`Test page sent to ${printer.name}`, 'info');
}

function restartPrinter(printerId) {
    const printer = AppState.printers.find(p => p.id === printerId);
    if (confirm(`Restart ${printer.name}?`)) {
        showNotification(`Restarting ${printer.name}...`, 'warning');
    }
}

// ==================== PRINT QUEUE MANAGEMENT ====================

function loadPrintQueue() {
    const queueList = document.querySelector('.queue-list');
    if (!queueList) return;

    queueList.innerHTML = AppState.printJobs.map(job => `
        <div class="queue-item ${job.status}">
            <div class="job-info">
                <div class="job-header">
                    <span class="job-document">${job.document}</span>
                    <span class="priority-badge priority-${job.priority}">${job.priority}</span>
                </div>
                <div class="job-details">
                    <span>🖨️ ${job.printer}</span>
                    <span>👤 ${job.user}</span>
                    <span>📄 ${job.pages} pages</span>
                </div>
                <div class="job-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${job.progress}%"></div>
                    </div>
                    <span class="progress-text">${job.progress}%</span>
                </div>
            </div>
            <div class="job-actions">
                ${job.status === 'queued' ? '<button class="action-btn" onclick="pauseJob(1)">⏸️</button>' : ''}
                ${job.status === 'paused' ? '<button class="action-btn" onclick="resumeJob(1)">▶️</button>' : ''}
                ${job.status === 'printing' ? '<button class="action-btn" onclick="cancelJob(1)">⏹️</button>' : ''}
                ${job.status === 'completed' ? '<button class="action-btn" onclick="reprintJob(1)">🔄</button>' : ''}
            </div>
        </div>
    `).join('');
}

function pauseJob(jobId) {
    showNotification('Job paused', 'warning');
}

function resumeJob(jobId) {
    showNotification('Job resumed', 'success');
}

function cancelJob(jobId) {
    if (confirm('Cancel this print job?')) {
        showNotification('Job cancelled', 'error');
    }
}

function reprintJob(jobId) {
    showNotification('Reprinting...', 'info');
}

// ==================== SETTINGS PAGE TABS ====================

function openTab(evt, tabName) {
    const tabContents = document.getElementsByClassName('tab-content');
    for (let i = 0; i < tabContents.length; i++) {
        tabContents[i].style.display = 'none';
    }
    const tabLinks = document.getElementsByClassName('tab-link');
    for (let i = 0; i < tabLinks.length; i++) {
        tabLinks[i].className = tabLinks[i].className.replace(' active', '');
    }
    document.getElementById(tabName).style.display = 'block';
    evt.currentTarget.className += ' active';
    localStorage.setItem('activeSettingsTab', tabName);
}

function restoreActiveTab() {
    const activeTab = localStorage.getItem('activeSettingsTab') || 'General';
    const defaultTab = document.querySelector(`[onclick*="${activeTab}"]`);
    if (defaultTab) defaultTab.click();
}

function saveSettings() {
    showNotification('Settings saved successfully!', 'success');
}

// ==================== DASHBOARD STATS ====================

function updateDashboardStats() {
    document.querySelectorAll('.stat-card').forEach(card => {
        const statType = card.querySelector('h3')?.textContent;
        const statValue = card.querySelector('.stat-number');
        if (statType && statValue) {
            switch(statType) {
                case 'Total Printers':
                    statValue.textContent = AppState.printers.length;
                    break;
                case 'Active Jobs':
                    statValue.textContent = AppState.printJobs.filter(j => j.status === 'printing' || j.status === 'queued').length;
                    break;
                case 'Issues':
                    statValue.textContent = AppState.printers.filter(p => p.status === 'error' || p.status === 'warning').length;
                    break;
                case 'Total Users':
                    statValue.textContent = AppState.users.length;
                    break;
            }
        }
    });

    const activityList = document.querySelector('.activity-list');
    if (activityList) {
        const recentJobs = AppState.printJobs.slice(0, 5);
        activityList.innerHTML = recentJobs.map(job => `
            <tr>
                <td>${job.user}</td>
                <td>${job.document}</td>
                <td>${job.printer}</td>
                <td><span class="status-badge status-${job.status}">${job.status}</span></td>
                <td>Just now</td>
            </tr>
        `).join('');
    }
}

// ==================== INITIALIZATION ====================

document.addEventListener('DOMContentLoaded', function() {
    const currentPage = window.location.pathname.split('/').pop();

    // Skip auth check for login page
    if (currentPage !== 'login.html') {
        checkAuth(); // redirects if not logged in
    }

    // Load data from localStorage (or sample data)
    loadFromLocalStorage();

    // Update user name in navbar if logged in
    if (AppState.currentUser) {
        const userNameElement = document.querySelector('.user-name');
        if (userNameElement) {
            userNameElement.textContent = AppState.currentUser.name;
        }
    }

    // Page-specific initialization
    switch(currentPage) {
        case 'dashboard.html':
            updateDashboardStats();
            break;
        case 'printers.html':
            loadPrinters();
            break;
        case 'users.html':
            loadUsers();
            const roleFilter = document.getElementById('role-filter');
            const statusFilter = document.getElementById('status-filter');
            const searchInput = document.getElementById('search-users');
            if (roleFilter) roleFilter.addEventListener('change', filterUsers);
            if (statusFilter) statusFilter.addEventListener('change', filterUsers);
            if (searchInput) searchInput.addEventListener('input', debouncedFilterUsers);
            break;
        case 'print-queue.html':
            loadPrintQueue();
            document.querySelectorAll('.printer-tab').forEach(tab => {
                tab.addEventListener('click', function() {
                    document.querySelectorAll('.printer-tab').forEach(t => t.classList.remove('active'));
                    this.classList.add('active');
                    showNotification(`Showing queue for ${this.textContent}`, 'info');
                });
            });
            break;
        case 'settings.html':
            restoreActiveTab();
            break;
    }
});