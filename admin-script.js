// ===== ADMIN AUTHENTICATION CHECK =====
function checkAdminAuth() {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
        showNotification('⚠️ Unauthorized access. Redirecting...', 'error');
        console.error('❌ Unauthorized admin access attempt');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        return false;
    }
    
    try {
        const tokenData = JSON.parse(adminToken);
        const tokenAge = Date.now() - tokenData.timestamp;
        // টোকেন ২৪ ঘণ্টা বৈধ
        if (tokenAge > 24 * 60 * 60 * 1000) {
            localStorage.removeItem('adminToken');
            showNotification('Session expired. Please login again', 'warning');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            return false;
        }
    } catch (e) {
        localStorage.removeItem('adminToken');
        window.location.href = 'index.html';
        return false;
    }
    
    console.log('✅ Admin authentication verified');
    return true;
}

// ===== ADMIN STATE =====
const adminState = {
    currentPanel: 'dashboard',
    tools: JSON.parse(localStorage.getItem('adminTools')) || getDefaultTools(),
    users: [
        { id: 1, email: 'user1@example.com', plan: 'Pro', joinDate: '2024-01-15' },
        { id: 2, email: 'user2@example.com', plan: 'Free', joinDate: '2024-02-20' },
        { id: 3, email: 'user3@example.com', plan: 'Enterprise', joinDate: '2024-03-10' },
    ],
    analytics: {
        totalUsers: 15234,
        activeTools: 48,
        premiumUsers: 3847,
        toolsUsedToday: 12500,
        apiCalls: 250000,
    }
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    if (!checkAdminAuth()) return;
    
    initializeAdmin();
});

function initializeAdmin() {
    loadDashboard();
    setupMenuItems();
    loadToolsTable();
    loadUsersTable();
    loadAnalytics();
    console.log('✅ Admin dashboard initialized');
}

function setupMenuItems() {
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const panel = this.getAttribute('data-panel');
            showPanel(panel);
        });
    });
}

// ===== PANEL NAVIGATION =====
function showPanel(panelName) {
    // Hide all panels
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    
    // Remove active from menu items
    document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
    
    // Show selected panel
    document.getElementById(`panel-${panelName}`).classList.add('active');
    
    // Mark menu item as active
    document.querySelector(`[data-panel="${panelName}"]`).classList.add('active');
    
    // Load panel data
    if (panelName === 'dashboard') loadDashboard();
    if (panelName === 'tools') loadToolsTable();
    if (panelName === 'users') loadUsersTable();
    if (panelName === 'analytics') loadAnalytics();
    if (panelName === 'logs') loadLogs();
    
    adminState.currentPanel = panelName;
    console.log(`Switched to panel: ${panelName}`);
}

// ===== DASHBOARD =====
function loadDashboard() {
    document.getElementById('totalUsers').textContent = adminState.analytics.totalUsers.toLocaleString();
    document.getElementById('activeTools').textContent = adminState.analytics.activeTools;
    document.getElementById('premiumUsers').textContent = adminState.analytics.premiumUsers.toLocaleString();
}

// ===== TOOLS MANAGEMENT =====
function getDefaultTools() {
    return [
        { id: 'word-counter', name: 'Word Counter', category: 'text', premium: false, status: 'active' },
        { id: 'json-formatter', name: 'JSON Formatter', category: 'code', premium: false, status: 'active' },
        { id: 'regex-tester', name: 'Regex Tester', category: 'code', premium: true, status: 'active' },
        { id: 'color-picker', name: 'Color Picker', category: 'convert', premium: false, status: 'active' },
        { id: 'api-tester', name: 'API Tester', category: 'api', premium: true, status: 'disabled' },
    ];
}

function loadToolsTable() {
    const tbody = document.getElementById('toolsTableBody');
    tbody.innerHTML = '';
    
    adminState.tools.forEach(tool => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${tool.name}</td>
            <td>${tool.category}</td>
            <td>${tool.premium ? '✅ Yes' : '❌ No'}</td>
            <td>
                <span style="color: ${tool.status === 'active' ? 'var(--success)' : 'var(--danger)'};">
                    ${tool.status === 'active' ? '🟢 Active' : '🔴 Disabled'}
                </span>
            </td>
            <td>
                <div class="action-btns">
                    <button class="action-btn btn-edit" onclick="editTool('${tool.id}')">Edit</button>
                    <button class="action-btn btn-enable" onclick="toggleTool('${tool.id}')">${tool.status === 'active' ? 'Disable' : 'Enable'}</button>
                    <button class="action-btn btn-delete" onclick="deleteTool('${tool.id}')">Delete</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function showAddToolModal() {
    document.getElementById('addToolModal').classList.add('show');
}

function closeAddToolModal() {
    document.getElementById('addToolModal').classList.remove('show');
    document.getElementById('toolName').value = '';
    document.getElementById('toolDesc').value = '';
}

function addNewTool() {
    const name = document.getElementById('toolName').value;
    const desc = document.getElementById('toolDesc').value;
    const category = document.getElementById('toolCategory').value;
    const premium = document.getElementById('toolPremium').value === 'true';
    
    if (!name || !desc) {
        showNotification('Please fill all fields', 'warning');
        return;
    }
    
    const newTool = {
        id: name.toLowerCase().replace(/\s+/g, '-'),
        name: name,
        category: category,
        premium: premium,
        status: 'active'
    };
    
    adminState.tools.push(newTool);
    localStorage.setItem('adminTools', JSON.stringify(adminState.tools));
    closeAddToolModal();
    loadToolsTable();
    showNotification(`✅ Tool "${name}" added successfully`, 'success');
    console.log('Tool added:', newTool);
}

function editTool(toolId) {
    const tool = adminState.tools.find(t => t.id === toolId);
    if (tool) {
        showNotification(`Edit tool: ${tool.name}`, 'info');
    }
}

function deleteTool(toolId) {
    if (confirm('Are you sure you want to delete this tool?')) {
        adminState.tools = adminState.tools.filter(t => t.id !== toolId);
        localStorage.setItem('adminTools', JSON.stringify(adminState.tools));
        loadToolsTable();
        showNotification('✅ Tool deleted successfully', 'success');
    }
}

function toggleTool(toolId) {
    const tool = adminState.tools.find(t => t.id === toolId);
    if (tool) {
        tool.status = tool.status === 'active' ? 'disabled' : 'active';
        localStorage.setItem('adminTools', JSON.stringify(adminState.tools));
        loadToolsTable();
        showNotification(`✅ Tool status changed to ${tool.status}`, 'success');
    }
}

// ===== USERS MANAGEMENT =====
function loadUsersTable() {
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = '';
    
    adminState.users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.email}</td>
            <td><span style="color: ${user.plan === 'Pro' ? 'var(--primary)' : user.plan === 'Enterprise' ? 'var(--premium)' : '#aaa'};">${user.plan}</span></td>
            <td>${user.joinDate}</td>
            <td>
                <div class="action-btns">
                    <button class="action-btn btn-edit">Edit</button>
                    <button class="action-btn btn-delete">Remove</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// ===== ANALYTICS =====
function loadAnalytics() {
    document.getElementById('toolsUsedToday').textContent = adminState.analytics.toolsUsedToday.toLocaleString();
    document.getElementById('apiCalls').textContent = adminState.analytics.apiCalls.toLocaleString();
    
    const tbody = document.getElementById('activityTableBody');
    tbody.innerHTML = '';
    
    const activities = [
        { user: 'john@example.com', tool: 'JSON Formatter', time: '2 mins ago', status: '✅ Success' },
        { user: 'jane@example.com', tool: 'Password Generator', time: '5 mins ago', status: '✅ Success' },
        { user: 'bob@example.com', tool: 'Color Picker', time: '10 mins ago', status: '✅ Success' },
        { user: 'alice@example.com', tool: 'URL Encoder', time: '15 mins ago', status: '✅ Success' },
    ];
    
    activities.forEach(activity => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${activity.user}</td>
            <td>${activity.tool}</td>
            <td>${activity.time}</td>
            <td>${activity.status}</td>
        `;
        tbody.appendChild(row);
    });
}

// ===== LOGS =====
function loadLogs() {
    const tbody = document.getElementById('logsTableBody');
    tbody.innerHTML = '';
    
    const logs = [
        { timestamp: '2024-01-15 14:30:45', event: 'User Login', user: 'john@example.com', status: 'Success', details: 'From IP: 192.168.1.1' },
        { timestamp: '2024-01-15 14:25:12', event: 'Tool Created', user: 'admin', status: 'Success', details: 'JSON Formatter' },
        { timestamp: '2024-01-15 14:20:00', event: 'User Signup', user: 'jane@example.com', status: 'Success', details: 'Free plan' },
        { timestamp: '2024-01-15 14:15:30', event: 'Tool Disabled', user: 'admin', status: 'Success', details: 'API Tester' },
        { timestamp: '2024-01-15 14:10:15', event: 'Settings Updated', user: 'admin', status: 'Success', details: 'Rate limit changed' },
    ];
    
    logs.forEach(log => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${log.timestamp}</td>
            <td>${log.event}</td>
            <td>${log.user}</td>
            <td><span style="color: var(--success);">${log.status}</span></td>
            <td>${log.details}</td>
        `;
        tbody.appendChild(row);
    });
}

// ===== SETTINGS =====
function saveSettings() {
    const rateLimit = document.getElementById('rateLimit').value;
    const dbCleanup = document.getElementById('dbCleanup').value;
    const notificationEmail = document.getElementById('notificationEmail').value;
    const maintenanceMode = document.getElementById('maintenanceMode').value;
    
    const settings = {
        rateLimit: parseInt(rateLimit),
        dbCleanup: parseInt(dbCleanup),
        notificationEmail: notificationEmail,
        maintenanceMode: maintenanceMode
    };
    
    localStorage.setItem('adminSettings', JSON.stringify(settings));
    showNotification('✅ Settings saved successfully', 'success');
    console.log('Settings saved:', settings);
}

// ===== UTILITY FUNCTIONS =====
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('adminToken');
        showNotification('✅ Logged out successfully', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
}

console.log('✅ Admin panel loaded successfully');