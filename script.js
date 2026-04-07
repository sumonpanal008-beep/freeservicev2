// ===== GLOBAL STATE =====
const appState = {
    currentUser: null,
    isDarkMode: true,
    currentTool: null,
    isAdmin: false,
    adminAttempts: 0,
    adminLocked: false,
    tools: [
        // TEXT TOOLS
        { id: 'word-counter', name: 'Word Counter Pro', icon: '📝', desc: 'Advanced word, character counting', category: 'text', premium: false },
        { id: 'text-diff', name: 'Text Diff Checker', icon: '📋', desc: 'Compare texts and see differences', category: 'text', premium: false },
        { id: 'case-converter', name: 'Case Converter', icon: '🔤', desc: 'Convert text case easily', category: 'text', premium: false },
        { id: 'regex-tester', name: 'Regex Tester', icon: '⚙️', desc: 'Test regex patterns in real-time', category: 'code', premium: true },
        // CODE TOOLS
        { id: 'code-minifier', name: 'Code Minifier', icon: '✂️', desc: 'Minify JavaScript, CSS, HTML', category: 'code', premium: true },
        { id: 'json-formatter', name: 'JSON Formatter', icon: '📊', desc: 'Format and validate JSON', category: 'code', premium: false },
        { id: 'yaml-formatter', name: 'YAML Formatter', icon: '⚡', desc: 'Format YAML files', category: 'code', premium: true },
        { id: 'xml-formatter', name: 'XML Formatter', icon: '📄', desc: 'Format XML documents', category: 'code', premium: true },
        // CONVERTERS
        { id: 'unit-converter', name: 'Unit Converter', icon: '📐', desc: 'Convert units of measurement', category: 'convert', premium: false },
        { id: 'color-picker', name: 'Color Picker Pro', icon: '🎨', desc: 'Pick and convert colors', category: 'convert', premium: false },
        { id: 'url-encoder', name: 'URL Encoder/Decoder', icon: '🔗', desc: 'Encode and decode URLs', category: 'convert', premium: false },
        { id: 'base64', name: 'Base64 Encoder', icon: '🔐', desc: 'Encode/decode Base64', category: 'convert', premium: false },
        // API TOOLS
        { id: 'api-tester', name: 'API Request Tester', icon: '🚀', desc: 'Test API endpoints', category: 'api', premium: true },
        { id: 'json-to-code', name: 'JSON to Code', icon: '💻', desc: 'Generate code from JSON', category: 'api', premium: true },
        { id: 'mock-api', name: 'Mock API Server', icon: '🌐', desc: 'Create mock APIs', category: 'api', premium: true },
        // SECURITY
        { id: 'password-gen', name: 'Password Generator', icon: '🔐', desc: 'Generate secure passwords', category: 'security', premium: false },
        { id: 'hash-generator', name: 'Hash Generator', icon: '🔒', desc: 'Generate MD5, SHA hashes', category: 'security', premium: true },
        // UTILITIES
        { id: 'timestamp', name: 'Timestamp Converter', icon: '⏰', desc: 'Convert Unix timestamps', category: 'convert', premium: false },
        { id: 'qr-generator', name: 'QR Code Generator', icon: '📱', desc: 'Generate QR codes', category: 'code', premium: true },
        { id: 'markdown-preview', name: 'Markdown Preview', icon: '📝', desc: 'Preview Markdown', category: 'text', premium: false },
        { id: 'svg-converter', name: 'SVG to Image', icon: '🎨', desc: 'Convert SVG formats', category: 'convert', premium: true },
    ]
};

// ===== ADMIN CONFIGURATION (এটা পরিবর্তন করে নিজের গোপন কোড সেট করো) =====
const ADMIN_CONFIG = {
    // গোপন এক্সেস কোড (যেকোনো সংখ্যা/অক্ষর হতে পারে)
    SECRET_CODE: 'ADMIN@2026#PRO',
    
    // মাস্টার পাসওয়ার্ড (লগইন করার সময়)
    MASTER_PASSWORD: 'sumon@2026pro',
    
    // ইমারজেন্সি ব্যাকআপ কোড (হারালে কাজ করবে)
    BACKUP_CODE: 'BACKUP@DEV@2026',
    
    // ম্যাক্সিমাম ভুল চেষ্টা
    MAX_ATTEMPTS: 3,
    
    // লক টাইম (মিনিট)
    LOCK_TIME: 15,
    
    // গোপন এক্সেস URL (এটা কেউ জানবে না)
    HIDDEN_ACCESS_URL: '/dev-admin-panel-secret-access'
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupHiddenAdminAccess();
});

function initializeApp() {
    renderToolsGrid();
    setupThemeToggle();
    setupFilterButtons();
    loadUserData();
    checkAdminStatus();
    console.log('✅ App initialized successfully');
}

// ===== হিডেন এডমিন এক্সেস সেটআপ =====
function setupHiddenAdminAccess() {
    // Keyboard Shortcut - গোপন এক্সেস কোড
    let keySequence = '';
    document.addEventListener('keydown', function(e) {
        // Ctrl + Shift + A দিয়ে শুরু করো
        if (e.ctrlKey && e.shiftKey && e.key === 'A') {
            showHiddenAdminPrompt();
            keySequence = '';
            return;
        }
        
        // অথবা গোপন কীওয়ার্ড টাইপ করো (শুধু অক্ষর সংগ্রহ করো)
        if (e.key.match(/[a-zA-Z0-9@#]/)) {
            keySequence += e.key;
            
            // যদি সিক্রেট কোড ম্যাচ হয়
            if (keySequence.includes(ADMIN_CONFIG.SECRET_CODE)) {
                showHiddenAdminPrompt();
                keySequence = '';
            }
            
            // দীর্ঘ হলে রিসেট করো
            if (keySequence.length > 50) {
                keySequence = '';
            }
        }
    });
}

// ===== হিডেন এডমিন প্রম্পট =====
function showHiddenAdminPrompt() {
    if (appState.adminLocked) {
        const lockEndTime = localStorage.getItem('adminLockTime');
        const currentTime = Date.now();
        const remainingTime = Math.ceil((parseInt(lockEndTime) - currentTime) / 60000);
        
        showNotification(`❌ Admin panel locked for ${remainingTime} minutes due to failed attempts`, 'error');
        return;
    }
    
    // গোপন প্রম্পট
    const modal = document.createElement('div');
    modal.className = 'modal show';
    modal.id = 'adminAccessModal';
    modal.style.zIndex = '3000';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px;">
            <div class="modal-header">
                <h2 style="background: linear-gradient(135deg, #ff6b6b, #ffd700); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">🔐 Restricted Area</h2>
                <button class="close-btn" onclick="closeAdminModal()">&times;</button>
            </div>
            <p style="color: #aaa; margin-bottom: 1.5rem;">This is a restricted administrative area. Unauthorized access attempts are logged.</p>
            
            <div class="input-group">
                <label>Access Code:</label>
                <input type="password" id="adminAccessCode" placeholder="Enter access code" autocomplete="off">
            </div>
            
            <button class="btn btn-primary" onclick="verifyAdminAccess()" style="width: 100%; margin: 1rem 0;">Verify Access</button>
            
            <p style="text-align: center; color: #666; font-size: 0.9rem;">
                Attempt: <span id="attemptCounter">${appState.adminAttempts}</span>/${ADMIN_CONFIG.MAX_ATTEMPTS}
            </p>
        </div>
    `;
    
    document.body.appendChild(modal);
    setTimeout(() => document.getElementById('adminAccessCode').focus(), 100);
    
    console.warn('⚠️ Admin access attempt detected');
}

function closeAdminModal() {
    const modal = document.getElementById('adminAccessModal');
    if (modal) modal.remove();
}

// ===== এডমিন এক্সেস ভেরিফিকেশন =====
function verifyAdminAccess() {
    const accessCode = document.getElementById('adminAccessCode').value;
    
    if (!accessCode) {
        showNotification('Please enter access code', 'warning');
        return;
    }
    
    // তিনটি কোডের মধ্যে যেকোনো একটা কাজ করবে
    const validCodes = [
        ADMIN_CONFIG.SECRET_CODE,
        ADMIN_CONFIG.MASTER_PASSWORD,
        ADMIN_CONFIG.BACKUP_CODE
    ];
    
    if (validCodes.includes(accessCode)) {
        // সফল এক্সেস
        appState.isAdmin = true;
        appState.adminAttempts = 0;
        localStorage.removeItem('adminLockTime');
        localStorage.setItem('adminToken', JSON.stringify({
            token: generateAdminToken(),
            timestamp: Date.now(),
            ip: 'local'
        }));
        
        closeAdminModal();
        showNotification('✅ Admin access granted', 'success');
        console.log('🔓 Admin authenticated successfully');
        
        // ১ সেকেন্ড পরে এডমিন পেজ খুলবে
        setTimeout(() => {
            window.location.href = 'admin.html';
        }, 1000);
        
        return;
    }
    
    // ভুল কোড
    appState.adminAttempts++;
    document.getElementById('attemptCounter').textContent = appState.adminAttempts;
    showNotification(`❌ Invalid access code (${appState.adminAttempts}/${ADMIN_CONFIG.MAX_ATTEMPTS})`, 'error');
    
    // ম্যাক্সিমাম চেষ্টা অতিক্রম হলে লক করো
    if (appState.adminAttempts >= ADMIN_CONFIG.MAX_ATTEMPTS) {
        lockAdminAccess();
        closeAdminModal();
        return;
    }
    
    document.getElementById('adminAccessCode').value = '';
    document.getElementById('adminAccessCode').focus();
    
    console.warn(`⚠️ Failed admin access attempt (${appState.adminAttempts}/${ADMIN_CONFIG.MAX_ATTEMPTS})`);
}

// ===== এডমিন লক =====
function lockAdminAccess() {
    appState.adminLocked = true;
    const lockEndTime = Date.now() + (ADMIN_CONFIG.LOCK_TIME * 60000);
    localStorage.setItem('adminLockTime', lockEndTime.toString());
    
    showNotification(`🔒 Admin panel locked for ${ADMIN_CONFIG.LOCK_TIME} minutes`, 'danger');
    console.error('🔒 Admin panel locked due to failed attempts');
    
    // টাইমার আনলক করবে
    setTimeout(() => {
        appState.adminLocked = false;
        appState.adminAttempts = 0;
        localStorage.removeItem('adminLockTime');
        showNotification('🔓 Admin panel unlocked', 'success');
    }, ADMIN_CONFIG.LOCK_TIME * 60000);
}

// ===== এডমিন টোকেন জেনারেট =====
function generateAdminToken() {
    return 'admin_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// ===== এডমিন স্ট্যাটাস চেক =====
function checkAdminStatus() {
    const adminToken = localStorage.getItem('adminToken');
    if (adminToken) {
        try {
            const tokenData = JSON.parse(adminToken);
            const tokenAge = Date.now() - tokenData.timestamp;
            // টোকেন ২৪ ঘণ্টা বৈধ
            if (tokenAge < 24 * 60 * 60 * 1000) {
                appState.isAdmin = true;
                console.log('✅ Admin session active');
            } else {
                localStorage.removeItem('adminToken');
            }
        } catch (e) {
            localStorage.removeItem('adminToken');
        }
    }
    
    // চেক করো লক টাইম আছে কিনা
    const lockTime = localStorage.getItem('adminLockTime');
    if (lockTime) {
        const remainingTime = parseInt(lockTime) - Date.now();
        if (remainingTime > 0) {
            appState.adminLocked = true;
            console.warn('⚠️ Admin panel is locked');
        } else {
            localStorage.removeItem('adminLockTime');
        }
    }
}

// ===== THEME TOGGLE =====
function setupThemeToggle() {
    const toggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme') || 'dark';
    
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        toggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
    
    toggle.addEventListener('click', function() {
        document.body.classList.toggle('light-mode');
        const isLight = document.body.classList.contains('light-mode');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
        toggle.innerHTML = isLight ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        showNotification('Theme updated', 'info');
    });
}

// ===== RENDER TOOLS GRID =====
function renderToolsGrid(filter = 'all') {
    const grid = document.getElementById('toolsGrid');
    grid.innerHTML = '';
    
    const filtered = filter === 'all' ? appState.tools : appState.tools.filter(t => t.category === filter);
    
    filtered.forEach(tool => {
        const card = createToolCard(tool);
        grid.appendChild(card);
    });
}

function createToolCard(tool) {
    const card = document.createElement('div');
    card.className = `tool-card ${tool.premium ? 'premium' : ''}`;
    card.innerHTML = `
        <div class="tool-header">
            <div class="tool-icon">${tool.icon}</div>
            ${tool.premium ? '<div class="tool-badge">Premium</div>' : ''}
        </div>
        <div>
            <div class="tool-name">${tool.name}</div>
            <div class="tool-desc">${tool.desc}</div>
        </div>
        <div class="tool-footer">
            <span class="tool-category">${tool.category.toUpperCase()}</span>
            <span class="tool-arrow">→</span>
        </div>
    `;
    card.onclick = () => openTool(tool.id);
    return card;
}

// ===== SETUP FILTERS =====
function setupFilterButtons() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const filter = this.getAttribute('data-filter');
            renderToolsGrid(filter);
        });
    });
}

// ===== OPEN TOOL =====
function openTool(toolId) {
    const tool = appState.tools.find(t => t.id === toolId);
    if (!tool) {
        showNotification('Tool not found', 'error');
        return;
    }
    
    appState.currentTool = tool;
    const modal = document.getElementById('toolModal');
    const content = document.getElementById('toolContent');
    
    content.innerHTML = getToolContent(toolId);
    modal.classList.add('show');
    
    console.log(`✅ Tool opened: ${tool.name}`);
}

function closeToolModal() {
    document.getElementById('toolModal').classList.remove('show');
}

// ===== TOOL CONTENT GENERATORS =====
function getToolContent(toolId) {
    const toolHandlers = {
        'word-counter': generateWordCounterContent,
        'text-diff': generateTextDiffContent,
        'case-converter': generateCaseConverterContent,
        'json-formatter': generateJsonFormatterContent,
        'color-picker': generateColorPickerContent,
        'unit-converter': generateUnitConverterContent,
        'url-encoder': generateUrlEncoderContent,
        'base64': generateBase64Content,
        'password-gen': generatePasswordGenContent,
        'timestamp': generateTimestampContent,
        'regex-tester': generateRegexTesterContent,
        'code-minifier': generateCodeMinifierContent,
        'hash-generator': generateHashGeneratorContent,
        'qr-generator': generateQRGeneratorContent,
        'markdown-preview': generateMarkdownPreviewContent,
    };
    
    const handler = toolHandlers[toolId];
    return handler ? handler() : '<p style="color: #aaa;">Tool content coming soon...</p>';
}

// ===== সব টুলস ফাংশন (আগের মতই) =====
function generateWordCounterContent() {
    return `
        <div class="tool-page">
            <h2>📝 Word Counter Pro</h2>
            <div class="input-group">
                <label>Enter your text:</label>
                <textarea id="wordInput" placeholder="Paste your text here..." oninput="updateWordCount()"></textarea>
            </div>
            <div class="input-group">
                <label>Results:</label>
                <div class="output-box">
                    <div style="margin-bottom: 1rem;">
                        Words: <strong id="wordCount">0</strong><br>
                        Characters (with spaces): <strong id="charCountWS">0</strong><br>
                        Characters (no spaces): <strong id="charCount">0</strong><br>
                        Sentences: <strong id="sentenceCount">0</strong><br>
                        Paragraphs: <strong id="paragraphCount">0</strong><br>
                        Reading time: <strong id="readingTime">0</strong> min
                    </div>
                </div>
            </div>
        </div>
    `;
}

function updateWordCount() {
    try {
        const text = document.getElementById('wordInput').value;
        const words = text.trim().split(/\s+/).filter(w => w).length;
        const charWS = text.length;
        const charNS = text.replace(/\s/g, '').length;
        const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length;
        const paragraphs = text.split(/\n\n+/).filter(p => p.trim()).length;
        const readingTime = Math.ceil(words / 200);
        
        document.getElementById('wordCount').textContent = words;
        document.getElementById('charCountWS').textContent = charWS;
        document.getElementById('charCount').textContent = charNS;
        document.getElementById('sentenceCount').textContent = text.trim() ? sentences : 0;
        document.getElementById('paragraphCount').textContent = paragraphs;
        document.getElementById('readingTime').textContent = readingTime;
    } catch (e) {
        console.error('Word count error:', e);
        showNotification('Error counting words', 'error');
    }
}

function generateTextDiffContent() {
    return `
        <div class="tool-page">
            <h2>📋 Text Diff Checker</h2>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div class="input-group">
                    <label>Text 1</label>
                    <textarea id="text1" placeholder="Enter first text..." oninput="compareTexts()"></textarea>
                </div>
                <div class="input-group">
                    <label>Text 2</label>
                    <textarea id="text2" placeholder="Enter second text..." oninput="compareTexts()"></textarea>
                </div>
            </div>
            <div class="input-group">
                <label>Differences:</label>
                <div class="output-box" id="diffOutput" style="min-height: 150px;"></div>
            </div>
        </div>
    `;
}

function compareTexts() {
    try {
        const text1 = document.getElementById('text1').value;
        const text2 = document.getElementById('text2').value;
        
        if (!text1 || !text2) {
            document.getElementById('diffOutput').innerHTML = '<span style="color: #aaa;">Enter both texts to compare</span>';
            return;
        }
        
        const similarity = calculateSimilarity(text1, text2);
        const differences = findDifferences(text1, text2);
        
        let output = `<strong>Similarity: ${similarity}%</strong><br>`;
        output += `Changes: ${differences}`;
        
        document.getElementById('diffOutput').innerHTML = output;
    } catch (e) {
        console.error('Diff error:', e);
        showNotification('Error comparing texts', 'error');
    }
}

function calculateSimilarity(s1, s2) {
    const longer = s1.length > s2.length ? s1 : s2;
    const shorter = s1.length > s2.length ? s2 : s1;
    if (longer.length === 0) return 100;
    const editDistance = getEditDistance(longer, shorter);
    return Math.round(((longer.length - editDistance) / longer.length) * 100);
}

function getEditDistance(s1, s2) {
    const costs = [];
    for (let i = 0; i <= s1.length; i++) {
        let lastValue = i;
        for (let j = 0; j <= s2.length; j++) {
            if (i === 0) {
                costs[j] = j;
            } else if (j > 0) {
                let newValue = costs[j - 1];
                if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
                    newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
                }
                costs[j - 1] = lastValue;
                lastValue = newValue;
            }
        }
        if (i > 0) costs[s2.length] = lastValue;
    }
    return costs[s2.length];
}

function findDifferences(s1, s2) {
    const len1 = s1.length;
    const len2 = s2.length;
    let changes = 0;
    
    for (let i = 0; i < Math.max(len1, len2); i++) {
        if (s1[i] !== s2[i]) changes++;
    }
    
    return changes;
}

function generateCaseConverterContent() {
    return `
        <div class="tool-page">
            <h2>🔤 Case Converter</h2>
            <div class="input-group">
                <label>Enter text:</label>
                <textarea id="caseInput" placeholder="Type your text..." oninput="convertCase()"></textarea>
            </div>
            <div class="input-group">
                <label>UPPERCASE</label>
                <div class="output-box" id="uppercase"></div>
                <button class="copy-btn" onclick="copyText('uppercase')">Copy</button>
            </div>
            <div class="input-group">
                <label>lowercase</label>
                <div class="output-box" id="lowercase"></div>
                <button class="copy-btn" onclick="copyText('lowercase')">Copy</button>
            </div>
            <div class="input-group">
                <label>Title Case</label>
                <div class="output-box" id="titlecase"></div>
                <button class="copy-btn" onclick="copyText('titlecase')">Copy</button>
            </div>
            <div class="input-group">
                <label>camelCase</label>
                <div class="output-box" id="camelcase"></div>
                <button class="copy-btn" onclick="copyText('camelcase')">Copy</button>
            </div>
            <div class="input-group">
                <label>snake_case</label>
                <div class="output-box" id="snakecase"></div>
                <button class="copy-btn" onclick="copyText('snakecase')">Copy</button>
            </div>
        </div>
    `;
}

function convertCase() {
    try {
        const text = document.getElementById('caseInput').value;
        
        if (!text) {
            document.getElementById('uppercase').textContent = '';
            document.getElementById('lowercase').textContent = '';
            document.getElementById('titlecase').textContent = '';
            document.getElementById('camelcase').textContent = '';
            document.getElementById('snakecase').textContent = '';
            return;
        }
        
        document.getElementById('uppercase').textContent = text.toUpperCase();
        document.getElementById('lowercase').textContent = text.toLowerCase();
        document.getElementById('titlecase').textContent = text.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
        document.getElementById('camelcase').textContent = text.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => index === 0 ? word.toLowerCase() : word.toUpperCase()).replace(/\s+/g, '');
        document.getElementById('snakecase').textContent = text.toLowerCase().replace(/\s+/g, '_');
    } catch (e) {
        console.error('Case conversion error:', e);
        showNotification('Error converting case', 'error');
    }
}

function generateJsonFormatterContent() {
    return `
        <div class="tool-page">
            <h2>📊 JSON Formatter & Validator</h2>
            <div class="input-group">
                <label>Enter JSON:</label>
                <textarea id="jsonInput" placeholder="Paste your JSON here..."></textarea>
            </div>
            <button class="btn btn-primary" onclick="formatJSON()" style="width: 100%; margin: 1rem 0;">Format & Validate</button>
            <div class="input-group">
                <label>Formatted Output:</label>
                <div class="output-box" id="jsonOutput" style="min-height: 200px; white-space: pre-wrap; font-family: monospace; overflow-x: auto;"></div>
                <button class="copy-btn" onclick="copyText('jsonOutput')">Copy</button>
            </div>
        </div>
    `;
}

function formatJSON() {
    try {
        const input = document.getElementById('jsonInput').value;
        if (!input.trim()) {
            showNotification('Please enter JSON', 'warning');
            return;
        }
        
        const parsed = JSON.parse(input);
        const formatted = JSON.stringify(parsed, null, 2);
        document.getElementById('jsonOutput').textContent = formatted;
        showNotification('✅ JSON is valid!', 'success');
    } catch (e) {
        document.getElementById('jsonOutput').textContent = '❌ Invalid JSON: ' + e.message;
        showNotification('❌ Invalid JSON', 'error');
    }
}

function generateColorPickerContent() {
    return `
        <div class="tool-page">
            <h2>🎨 Color Picker Pro</h2>
            <div class="input-group">
                <label>Pick a Color:</label>
                <input type="color" id="colorPicker" value="#00d4ff" oninput="updateColor()">
            </div>
            <div class="input-group">
                <label>Hex Code:</label>
                <div class="output-box" id="hexColor">#00d4ff</div>
                <button class="copy-btn" onclick="copyText('hexColor')">Copy</button>
            </div>
            <div class="input-group">
                <label>RGB:</label>
                <div class="output-box" id="rgbColor">rgb(0, 212, 255)</div>
                <button class="copy-btn" onclick="copyText('rgbColor')">Copy</button>
            </div>
            <div class="input-group">
                <label>HSL:</label>
                <div class="output-box" id="hslColor">hsl(185, 100%, 50%)</div>
                <button class="copy-btn" onclick="copyText('hslColor')">Copy</button>
            </div>
            <div style="width: 100%; height: 150px; border-radius: 12px; margin-top: 1rem; border: 2px solid var(--primary);" id="colorPreview"></div>
        </div>
    `;
}

function updateColor() {
    try {
        const hex = document.getElementById('colorPicker').value;
        const rgb = hexToRgb(hex);
        const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
        
        document.getElementById('hexColor').textContent = hex.toUpperCase();
        document.getElementById('rgbColor').textContent = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
        document.getElementById('hslColor').textContent = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
        document.getElementById('colorPreview').style.background = hex;
    } catch (e) {
        console.error('Color picker error:', e);
        showNotification('Error updating color', 'error');
    }
}

function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
}

function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    
    if (max === min) {
        h = s = 0;
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        
        switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
            case g: h = ((b - r) / d + 2) / 6; break;
            case b: h = ((r - g) / d + 4) / 6; break;
        }
    }
    
    return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100)
    };
}

const unitData = {
    length: {
        units: ['mm', 'cm', 'm', 'km', 'inch', 'foot', 'yard', 'mile'],
        toMeter: { mm: 0.001, cm: 0.01, m: 1, km: 1000, inch: 0.0254, foot: 0.3048, yard: 0.9144, mile: 1609.34 }
    },
    weight: {
        units: ['mg', 'g', 'kg', 'oz', 'lb'],
        toKg: { mg: 0.000001, g: 0.001, kg: 1, oz: 0.0283495, lb: 0.453592 }
    },
    temperature: {
        units: ['°C', '°F', 'K']
    },
    volume: {
        units: ['ml', 'l', 'cup', 'pint', 'gallon'],
        toLiter: { ml: 0.001, l: 1, cup: 0.236588, pint: 0.473176, gallon: 3.78541 }
    }
};

function generateUnitConverterContent() {
    return `
        <div class="tool-page">
            <h2>📐 Unit Converter</h2>
            <div class="input-group">
                <label>Conversion Type:</label>
                <select id="unitType" onchange="updateUnitOptions()">
                    <option value="length">Length</option>
                    <option value="weight">Weight</option>
                    <option value="temperature">Temperature</option>
                    <option value="volume">Volume</option>
                </select>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div class="input-group">
                    <label>From:</label>
                    <input type="number" id="fromValue" placeholder="Enter value" oninput="performConversion()">
                    <select id="fromUnit" onchange="performConversion()" style="margin-top: 0.5rem;"></select>
                </div>
                <div class="input-group">
                    <label>To:</label>
                    <select id="toUnit" onchange="performConversion()"></select>
                </div>
            </div>
            <div class="input-group">
                <label>Result:</label>
                <div class="output-box" id="conversionResult">0</div>
            </div>
        </div>
    `;
}

function updateUnitOptions() {
    const type = document.getElementById('unitType').value;
    const units = unitData[type].units;
    
    const from = document.getElementById('fromUnit');
    const to = document.getElementById('toUnit');
    
    from.innerHTML = units.map(u => `<option>${u}</option>`).join('');
    to.innerHTML = units.map(u => `<option>${u}</option>`).join('');
    
    if (units.length > 1) to.value = units[1];
    performConversion();
}

function performConversion() {
    try {
        const type = document.getElementById('unitType').value;
        const fromValue = parseFloat(document.getElementById('fromValue').value);
        const fromUnit = document.getElementById('fromUnit').value;
        const toUnit = document.getElementById('toUnit').value;
        
        if (isNaN(fromValue) || fromValue === '') {
            document.getElementById('conversionResult').textContent = '0';
            return;
        }
        
        let result;
        
        if (type === 'temperature') {
            result = convertTemperature(fromValue, fromUnit, toUnit);
        } else {
            const baseKey = type === 'length' ? 'toMeter' : type === 'weight' ? 'toKg' : 'toLiter';
            const toBase = unitData[type][baseKey];
            const baseValue = fromValue * toBase[fromUnit];
            result = baseValue / toBase[toUnit];
        }
        
        document.getElementById('conversionResult').textContent = result.toFixed(6).replace(/\.?0+$/, '');
    } catch (e) {
        console.error('Conversion error:', e);
        showNotification('Conversion error', 'error');
    }
}

function convertTemperature(value, from, to) {
    let celsius;
    
    if (from === '°C') celsius = value;
    else if (from === '°F') celsius = (value - 32) * 5/9;
    else if (from === 'K') celsius = value - 273.15;
    
    if (to === '°C') return celsius;
    else if (to === '°F') return celsius * 9/5 + 32;
    else if (to === 'K') return celsius + 273.15;
}

function generateUrlEncoderContent() {
    return `
        <div class="tool-page">
            <h2>🔗 URL Encoder/Decoder</h2>
            <div class="input-group">
                <label>Enter text or URL:</label>
                <textarea id="urlText" placeholder="Paste your text..."></textarea>
            </div>
            <button class="btn btn-primary" onclick="encodeURL()" style="width: 100%; margin: 1rem 0;">Encode</button>
            <button class="btn btn-secondary" onclick="decodeURL()" style="width: 100%; margin: 1rem 0;">Decode</button>
            <div class="input-group">
                <label>Output:</label>
                <div class="output-box" id="urlOutput">Result will appear here</div>
                <button class="copy-btn" onclick="copyText('urlOutput')">Copy</button>
            </div>
        </div>
    `;
}

function encodeURL() {
    try {
        const text = document.getElementById('urlText').value;
        if (!text) {
            showNotification('Please enter text', 'warning');
            return;
        }
        document.getElementById('urlOutput').textContent = encodeURIComponent(text);
        showNotification('✅ Encoded successfully', 'success');
    } catch (e) {
        console.error('Encode error:', e);
        showNotification('Error encoding', 'error');
    }
}

function decodeURL() {
    try {
        const text = document.getElementById('urlText').value;
        if (!text) {
            showNotification('Please enter text', 'warning');
            return;
        }
        document.getElementById('urlOutput').textContent = decodeURIComponent(text);
        showNotification('✅ Decoded successfully', 'success');
    } catch (e) {
        console.error('Decode error:', e);
        showNotification('❌ Invalid encoded text', 'error');
    }
}

function generateBase64Content() {
    return `
        <div class="tool-page">
            <h2>🔐 Base64 Encoder/Decoder</h2>
            <div class="input-group">
                <label>Enter text:</label>
                <textarea id="base64Input" placeholder="Paste your text..."></textarea>
            </div>
            <button class="btn btn-primary" onclick="encodeBase64()" style="width: 100%; margin: 1rem 0;">Encode to Base64</button>
            <button class="btn btn-secondary" onclick="decodeBase64()" style="width: 100%; margin: 1rem 0;">Decode from Base64</button>
            <div class="input-group">
                <label>Output:</label>
                <div class="output-box" id="base64Output">Result will appear here</div>
                <button class="copy-btn" onclick="copyText('base64Output')">Copy</button>
            </div>
        </div>
    `;
}

function encodeBase64() {
    try {
        const text = document.getElementById('base64Input').value;
        if (!text) {
            showNotification('Please enter text', 'warning');
            return;
        }
        const encoded = btoa(unescape(encodeURIComponent(text)));
        document.getElementById('base64Output').textContent = encoded;
        showNotification('✅ Encoded to Base64', 'success');
    } catch (e) {
        console.error('Base64 encode error:', e);
        showNotification('Error encoding', 'error');
    }
}

function decodeBase64() {
    try {
        const text = document.getElementById('base64Input').value;
        if (!text) {
            showNotification('Please enter text', 'warning');
            return;
        }
        const decoded = decodeURIComponent(escape(atob(text)));
        document.getElementById('base64Output').textContent = decoded;
        showNotification('✅ Decoded from Base64', 'success');
    } catch (e) {
        console.error('Base64 decode error:', e);
        showNotification('❌ Invalid Base64 text', 'error');
    }
}

function generatePasswordGenContent() {
    return `
        <div class="tool-page">
            <h2>🔐 Password Generator Pro</h2>
            <div class="input-group">
                <label>Password Length: <span id="lengthDisplay">16</span></label>
                <input type="range" id="passLength" value="16" min="4" max="128" oninput="updatePasswordDisplay()">
            </div>
            <div class="input-group">
                <label>
                    <input type="checkbox" id="includeUppercase" checked> Include Uppercase (A-Z)
                </label>
                <label>
                    <input type="checkbox" id="includeNumbers" checked> Include Numbers (0-9)
                </label>
                <label>
                    <input type="checkbox" id="includeSymbols" checked> Include Symbols (!@#$%...)
                </label>
                <label>
                    <input type="checkbox" id="excludeAmbiguous"> Exclude Ambiguous (i, l, 1, L, o, 0, O, etc)
                </label>
            </div>
            <button class="btn btn-primary" onclick="generatePassword()" style="width: 100%; margin: 1rem 0;">Generate Password</button>
            <div class="input-group">
                <label>Generated Password:</label>
                <div class="output-box" id="generatedPass" style="word-break: break-all;">Click Generate</div>
                <button class="copy-btn" onclick="copyText('generatedPass')">Copy</button>
            </div>
            <div style="margin-top: 1rem; padding: 1rem; background: rgba(0, 212, 255, 0.1); border-radius: 8px; color: #aaa;">
                <strong>Password Strength: <span id="passStrength">-</span></strong>
            </div>
        </div>
    `;
}

function updatePasswordDisplay() {
    document.getElementById('lengthDisplay').textContent = document.getElementById('passLength').value;
}

function generatePassword() {
    try {
        const length = parseInt(document.getElementById('passLength').value);
        const uppercase = document.getElementById('includeUppercase').checked;
        const numbers = document.getElementById('includeNumbers').checked;
        const symbols = document.getElementById('includeSymbols').checked;
        const excludeAmbiguous = document.getElementById('excludeAmbiguous').checked;
        
        if (!uppercase && !numbers && !symbols) {
            showNotification('Select at least one character type', 'warning');
            return;
        }
        
        let chars = 'abcdefghijklmnopqrstuvwxyz';
        if (uppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        if (numbers) chars += '0123456789';
        if (symbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';
        
        if (excludeAmbiguous) {
            chars = chars.replace(/[ilLoO0]/g, '');
        }
        
        let password = '';
        for (let i = 0; i < length; i++) {
            password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        
        document.getElementById('generatedPass').textContent = password;
        const strength = calculatePasswordStrength(password);
        document.getElementById('passStrength').textContent = strength;
        showNotification('✅ Password generated', 'success');
    } catch (e) {
        console.error('Password generation error:', e);
        showNotification('Error generating password', 'error');
    }
}

function calculatePasswordStrength(password) {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (password.length >= 16) strength += 25;
    if (/[a-z]/.test(password)) strength += 10;
    if (/[A-Z]/.test(password)) strength += 10;
    if (/[0-9]/.test(password)) strength += 10;
    if (/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) strength += 10;
    
    if (strength >= 80) return '💪 Very Strong';
    if (strength >= 60) return '👍 Strong';
    if (strength >= 40) return '⚠️ Medium';
    return '❌ Weak';
}

function generateTimestampContent() {
    return `
        <div class="tool-page">
            <h2>⏰ Timestamp Converter</h2>
            <div class="input-group">
                <label>Enter Unix Timestamp (seconds):</label>
                <input type="number" id="timestampInput" placeholder="e.g., 1704067200" oninput="convertTimestamp()">
            </div>
            <div class="input-group">
                <label>Date & Time:</label>
                <div class="output-box" id="dateOutput">Enter a timestamp</div>
            </div>
            <button class="btn btn-primary" onclick="getCurrentTimestamp()" style="width: 100%; margin: 1rem 0;">Get Current Timestamp</button>
            <div class="input-group">
                <label>Current Timestamp:</label>
                <div class="output-box" id="currentTimestamp"></div>
                <button class="copy-btn" onclick="copyText('currentTimestamp')">Copy</button>
            </div>
        </div>
    `;
}

function convertTimestamp() {
    try {
        const input = document.getElementById('timestampInput').value;
        if (!input) {
            document.getElementById('dateOutput').textContent = 'Enter a timestamp';
            return;
        }
        
        const timestamp = parseInt(input);
        
        if (isNaN(timestamp)) {
            document.getElementById('dateOutput').textContent = '❌ Invalid timestamp';
            return;
        }
        
        if (timestamp < 0) {
            document.getElementById('dateOutput').textContent = '❌ Timestamp cannot be negative';
            return;
        }
        
        const date = new Date(timestamp * 1000);
        document.getElementById('dateOutput').textContent = date.toString();
    } catch (e) {
        console.error('Timestamp error:', e);
        document.getElementById('dateOutput').textContent = '❌ Error converting timestamp';
    }
}

function getCurrentTimestamp() {
    const timestamp = Math.floor(Date.now() / 1000);
    document.getElementById('currentTimestamp').textContent = timestamp;
    showNotification('✅ Current timestamp copied', 'success');
}

function generateRegexTesterContent() {
    return `
        <div class="tool-page">
            <h2>⚙️ Regex Tester</h2>
            <div class="input-group">
                <label>Regular Expression:</label>
                <input type="text" id="regexPattern" placeholder="Enter regex pattern (e.g., ^[a-z]+$)">
            </div>
            <div class="input-group">
                <label>Flags (g, i, m):</label>
                <input type="text" id="regexFlags" placeholder="Leave blank for no flags" maxlength="3">
            </div>
            <div class="input-group">
                <label>Test String:</label>
                <textarea id="regexTestString" placeholder="Enter string to test..." oninput="testRegex()"></textarea>
            </div>
            <div class="input-group">
                <label>Matches:</label>
                <div class="output-box" id="regexMatches" style="min-height: 100px;">Enter pattern and string</div>
            </div>
        </div>
    `;
}

function testRegex() {
    try {
        const pattern = document.getElementById('regexPattern').value;
        const flags = document.getElementById('regexFlags').value;
        const testString = document.getElementById('regexTestString').value;
        
        if (!pattern || !testString) {
            document.getElementById('regexMatches').textContent = 'Enter pattern and string';
            return;
        }
        
        const regex = new RegExp(pattern, flags);
        const matches = testString.match(regex);
        
        if (matches) {
            document.getElementById('regexMatches').textContent = JSON.stringify(matches, null, 2);
        } else {
            document.getElementById('regexMatches').textContent = 'No matches found';
        }
    } catch (e) {
        document.getElementById('regexMatches').textContent = '❌ Invalid regex: ' + e.message;
    }
}

function generateCodeMinifierContent() {
    return `
        <div class="tool-page">
            <h2>✂️ Code Minifier</h2>
            <div class="input-group">
                <label>Code Type:</label>
                <select id="codeType">
                    <option value="js">JavaScript</option>
                    <option value="css">CSS</option>
                    <option value="html">HTML</option>
                </select>
            </div>
            <div class="input-group">
                <label>Enter Code:</label>
                <textarea id="codeInput" placeholder="Paste your code..."></textarea>
            </div>
            <button class="btn btn-primary" onclick="minifyCode()" style="width: 100%; margin: 1rem 0;">Minify Code</button>
            <div class="input-group">
                <label>Minified Output:</label>
                <div class="output-box" id="minifiedOutput" style="min-height: 150px; white-space: pre-wrap; word-break: break-all;"></div>
                <button class="copy-btn" onclick="copyText('minifiedOutput')">Copy</button>
            </div>
        </div>
    `;
}

function minifyCode() {
    try {
        const code = document.getElementById('codeInput').value;
        const type = document.getElementById('codeType').value;
        
        if (!code) {
            showNotification('Please enter code', 'warning');
            return;
        }
        
        let minified;
        
        if (type === 'js') {
            minified = code.replace(/\/\*[\s\S]*?\*\//g, '')
                .replace(/\/\/.*/g, '')
                .replace(/\s+/g, ' ')
                .replace(/\s*([{}();,:])\s*/g, '$1');
        } else if (type === 'css') {
            minified = code.replace(/\/\*[\s\S]*?\*\//g, '')
                .replace(/\s+/g, ' ')
                .replace(/\s*([{}:;,>+~])\s*/g, '$1');
        } else {
            minified = code.replace(/<!--[\s\S]*?-->/g, '')
                .replace(/>\s+</g, '><')
                .replace(/\s+/g, ' ')
                .trim();
        }
        
        document.getElementById('minifiedOutput').textContent = minified;
        showNotification('✅ Code minified', 'success');
    } catch (e) {
        console.error('Minify error:', e);
        showNotification('Error minifying code', 'error');
    }
}

function generateHashGeneratorContent() {
    return `
        <div class="tool-page">
            <h2>🔒 Hash Generator</h2>
            <div class="input-group">
                <label>Enter Text:</label>
                <textarea id="hashInput" placeholder="Enter text to hash..."></textarea>
            </div>
            <p style="color: #aaa; font-size: 0.9rem; margin-bottom: 1rem;">
                ⚠️ Note: These are basic hash demonstrations. For production use, use a proper hashing library.
            </p>
            <div class="input-group">
                <label>Simple Hash (Not real MD5):</label>
                <div class="output-box" id="md5Output" style="word-break: break-all;"></div>
                <button class="copy-btn" onclick="copyText('md5Output')">Copy</button>
            </div>
        </div>
    `;
}

function generateQRGeneratorContent() {
    return `
        <div class="tool-page">
            <h2>📱 QR Code Generator</h2>
            <div class="input-group">
                <label>Enter Text or URL:</label>
                <textarea id="qrInput" placeholder="Enter text or URL..." oninput="generateQRCode()"></textarea>
            </div>
            <div style="text-align: center; margin-top: 2rem;">
                <p style="color: #aaa;">QR Code feature requires external library</p>
            </div>
            <button class="btn btn-primary" onclick="generateQRCode()" style="width: 100%; margin-top: 1rem;">Generate QR Code</button>
        </div>
    `;
}

function generateQRCode() {
    showNotification('QR Code feature requires external library (will implement with qrcode.js)', 'info');
}

function generateMarkdownPreviewContent() {
    return `
        <div class="tool-page">
            <h2>📝 Markdown Preview</h2>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div class="input-group">
                    <label>Markdown Input:</label>
                    <textarea id="markdownInput" placeholder="Enter Markdown..." oninput="previewMarkdown()"></textarea>
                </div>
                <div class="input-group">
                    <label>Preview:</label>
                    <div class="output-box" id="markdownPreview" style="min-height: 300px; overflow-y: auto;"></div>
                </div>
            </div>
        </div>
    `;
}

function previewMarkdown() {
    const markdown = document.getElementById('markdownInput').value;
    let html = markdown
        .replace(/^### (.*?)$/gm, '<h3>$1</h3>')
        .replace(/^## (.*?)$/gm, '<h2>$1</h2>')
        .replace(/^# (.*?)$/gm, '<h1>$1</h1>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code style="background: rgba(0,0,0,0.2); padding: 0.2rem 0.4rem; border-radius: 3px;">$1</code>')
        .replace(/\n/g, '<br>');
    
    document.getElementById('markdownPreview').innerHTML = html;
}

// ===== UTILITY FUNCTIONS =====
function copyText(elementId) {
    try {
        const element = document.getElementById(elementId);
        const text = element.textContent;
        
        if (!text || text.startsWith('❌') || text.startsWith('⚠️')) {
            showNotification('Nothing to copy', 'warning');
            return;
        }
        
        navigator.clipboard.writeText(text).then(() => {
            showNotification('✅ Copied to clipboard', 'success');
        }).catch(() => {
            showNotification('Failed to copy', 'error');
        });
    } catch (e) {
        console.error('Copy error:', e);
        showNotification('Error copying', 'error');
    }
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function loadUserData() {
    const userData = localStorage.getItem('user');
    if (userData) {
        appState.currentUser = JSON.parse(userData);
    }
}

function exploreTools() {
    document.getElementById('tools').scrollIntoView({ behavior: 'smooth' });
}

function scrollToHome() {
    document.getElementById('home').scrollIntoView({ behavior: 'smooth' });
}

function scrollToTools() {
    document.getElementById('tools').scrollIntoView({ behavior: 'smooth' });
}

function showPricing() {
    showNotification('Pricing section coming soon', 'info');
}

// Initialize app when page loads
console.log('✅ DevTools Pro loaded successfully');