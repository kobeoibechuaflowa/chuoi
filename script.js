// ==================== MUSIC SCANNER ====================
class MusicScanner {
    constructor() {
        this.musicFiles = [];
        this.loadMusicList();
    }
    
    loadMusicList() {
        this.musicFiles = [
            { name: '🎵 Trả cho anh', file: 'music/nhac1.mp3' },
            { name: '🎵 Nhạc Tri Ân 2', file: 'music/thanks2.mp3' },
            { name: '🎵 Nhạc Nhẹ Nhàng', file: 'music/gentle.mp3' },
            { name: '🎵 Nhạc Vui Tươi', file: 'music/happy.mp3' }
        ];
        
        const saved = localStorage.getItem('custom_music_list');
        if (saved) {
            try {
                const custom = JSON.parse(saved);
                this.musicFiles = [...this.musicFiles, ...custom];
            } catch(e) {}
        }
    }
    
    getMusicList() {
        return this.musicFiles;
    }
}

// ==================== DATA MANAGER ====================
class DataManager {
    constructor() {
        this.storageKey = 'thankyou_chains_v7';
        this.chains = this.loadData();
    }
    
    loadData() {
        const saved = localStorage.getItem(this.storageKey);
        return saved ? JSON.parse(saved) : {};
    }
    
    saveData() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.chains));
    }
    
    saveChain(username, data) {
        const cleanUsername = username.replace('@', '').toLowerCase();
        this.chains[cleanUsername] = {
            ...data,
            username: `@${cleanUsername}`,
            createdAt: new Date().toISOString()
        };
        this.saveData();
        return this.chains[cleanUsername];
    }
    
    getChain(username) {
        const cleanUsername = username.replace('@', '').toLowerCase();
        return this.chains[cleanUsername] || null;
    }
    
    deleteChain(username) {
        const cleanUsername = username.replace('@', '').toLowerCase();
        delete this.chains[cleanUsername];
        this.saveData();
    }
    
    getAllChains() {
        return Object.values(this.chains).sort((a, b) => 
            new Date(b.createdAt) - new Date(a.createdAt)
        );
    }
    
    getChainCount() {
        return Object.keys(this.chains).length;
    }
    
    generateQuickData(username) {
        const cleanUsername = username.replace('@', '');
        const today = new Date().toISOString().split('T')[0];
        return {
            recipientName: cleanUsername,
            message: `Cảm ơn @${cleanUsername} đã luôn đồng hành! Chúc bạn thành công! 🎉`,
            startDate: today,
            chainDays: 30,
            imageUrl: '',
            musicPath: ''
        };
    }
}

// ==================== COLOR MANAGER ====================
class ColorManager {
    static getColorByDays(days) {
        if (!days || days <= 0) days = 1;
        const intensity = Math.min(days / 100, 1);
        
        return {
            primary: `rgb(254, ${Math.floor(44 + (211) * intensity)}, ${Math.floor(85 - 50 * intensity)})`,
            secondary: `rgb(255, ${Math.floor(107 + (148) * intensity)}, ${Math.floor(53 + 100 * intensity)})`
        };
    }
    
    static applyThemeByDays(days) {
        const colors = this.getColorByDays(days);
        document.documentElement.style.setProperty('--primary', colors.primary);
        document.documentElement.style.setProperty('--gradient', `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)`);
        
        document.querySelectorAll('.btn-primary, .mode-toggle, .music-btn, .btn-submit, .btn-quick, .use-btn').forEach(btn => {
            if (btn) btn.style.background = `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`;
        });
    }
}

// ==================== 3D FLAME EFFECT ====================
class Flame3D {
    constructor() {
        this.canvas = document.getElementById('flameCanvas');
        if (!this.canvas || !this.canvas.getContext) {
            console.warn('Flame canvas not found');
            return;
        }
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.isActive = false;
        this.init();
    }
    
    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }
    
    resize() {
        if (this.canvas) {
            this.canvas.width = window.innerWidth;
            this.canvas.height = 300;
        }
    }
    
    start() {
        if (!this.canvas) return;
        this.isActive = true;
        this.canvas.classList.add('active');
        this.animate();
    }
    
    stop() {
        if (!this.canvas) return;
        this.isActive = false;
        this.canvas.classList.remove('active');
        this.particles = [];
    }
    
    createParticle(x, y) {
        return {
            x: x || Math.random() * (this.canvas?.width || window.innerWidth),
            y: y || (this.canvas?.height || 300) - 20,
            size: 8 + Math.random() * 15,
            speedY: -2 - Math.random() * 4,
            speedX: (Math.random() - 0.5) * 1.5,
            alpha: 0.8 + Math.random() * 0.2,
            life: 1
        };
    }
    
    animate() {
        if (!this.isActive || !this.canvas || !this.ctx) return;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (this.particles.length < 80) {
            for (let i = 0; i < 3; i++) {
                this.particles.push(this.createParticle());
            }
        }
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.speedX;
            p.y += p.speedY;
            p.life -= 0.01;
            p.alpha = p.life * 0.8;
            
            if (p.y < -50 || p.life <= 0 || p.x < -50 || p.x > this.canvas.width + 50) {
                this.particles.splice(i, 1);
                continue;
            }
            
            const gradient = this.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
            gradient.addColorStop(0, `rgba(255, 100, 50, ${p.alpha})`);
            gradient.addColorStop(0.5, `rgba(255, 50, 30, ${p.alpha * 0.8})`);
            gradient.addColorStop(1, `rgba(200, 30, 20, 0)`);
            
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = gradient;
            this.ctx.fill();
            
            this.ctx.shadowBlur = 15;
            this.ctx.shadowColor = 'rgba(255, 50, 30, 0.8)';
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
        }
        
        requestAnimationFrame(() => this.animate());
    }
}

// ==================== PARTICLE BACKGROUND ====================
class ParticleBackground {
    constructor() {
        const canvasElement = document.getElementById('particles');
        if (!canvasElement) {
            console.warn('Particles canvas not found');
            return;
        }
        if (!canvasElement.getContext) {
            console.warn('Canvas element does not have getContext');
            return;
        }
        
        this.canvas = canvasElement;
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.init();
    }
    
    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.createParticles();
        this.animate();
    }
    
    resize() {
        if (this.canvas) {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }
    }
    
    createParticles() {
        if (!this.canvas) return;
        for (let i = 0; i < 50; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                radius: 1 + Math.random() * 2,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5,
                alpha: 0.3 + Math.random() * 0.3
            });
        }
    }
    
    animate() {
        if (!this.canvas || !this.ctx) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (let p of this.particles) {
            p.x += p.speedX;
            p.y += p.speedY;
            
            if (p.x < 0) p.x = this.canvas.width;
            if (p.x > this.canvas.width) p.x = 0;
            if (p.y < 0) p.y = this.canvas.height;
            if (p.y > this.canvas.height) p.y = 0;
            
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(254, 44, 85, ${p.alpha})`;
            this.ctx.fill();
        }
        
        requestAnimationFrame(() => this.animate());
    }
}

// ==================== UI MANAGER ====================
class UIManager {
    constructor(manager, scanner, flame) {
        this.manager = manager;
        this.scanner = scanner;
        this.flame = flame;
        this.audio = document.getElementById('bgAudio');
        this.currentMusic = null;
        this.isPlaying = false;
    }
    
    updateStatCount() {
        const count = this.manager.getChainCount();
        const statElement = document.getElementById('statCount');
        if (statElement) statElement.textContent = count;
    }
    
    showThankYouPage(username) {
        if (this.flame) this.flame.start();
        
        const viewMode = document.getElementById('viewMode');
        const loadingState = document.getElementById('loadingState');
        const thankyouContent = document.getElementById('thankyouContent');
        const errorState = document.getElementById('errorState');
        const heroSection = document.getElementById('heroSection');
        
        if (viewMode) viewMode.style.display = 'block';
        const createMode = document.getElementById('createMode');
        if (createMode) createMode.style.display = 'none';
        if (heroSection) heroSection.style.display = 'none';
        if (loadingState) loadingState.style.display = 'flex';
        if (thankyouContent) thankyouContent.style.display = 'none';
        if (errorState) errorState.style.display = 'none';
        
        setTimeout(() => {
            const chain = this.manager.getChain(username);
            
            if (!chain) {
                if (loadingState) loadingState.style.display = 'none';
                if (errorState) errorState.style.display = 'block';
                if (this.flame) this.flame.stop();
                return;
            }
            
            if (loadingState) loadingState.style.display = 'none';
            if (thankyouContent) {
                thankyouContent.style.display = 'block';
                thankyouContent.innerHTML = this.renderThankYouHTML(chain);
            }
            
            const days = parseInt(chain.chainDays) || 1;
            ColorManager.applyThemeByDays(days);
            
            if (chain.musicPath) {
                this.setupMusic(chain.musicPath);
            }
        }, 500);
    }
    
    renderThankYouHTML(chain) {
        const startDate = chain.startDate ? new Date(chain.startDate).toLocaleDateString('vi-VN') : '';
        const days = parseInt(chain.chainDays) || 1;
        
        const colors = ColorManager.getColorByDays(days);
        
        const imageHtml = chain.imageUrl ? `
            <div class="media-section">
                <img src="${this.escapeHtml(chain.imageUrl)}" class="thankyou-image" 
                     onclick="window.showImageModal('${this.escapeHtml(chain.imageUrl)}')"
                     onerror="this.style.display='none'">
            </div>
        ` : '';
        
        return `
            <div class="thankyou-content">
                <div class="hero-section">
                    <div class="avatar-wrapper">
                        ${chain.imageUrl ? 
                            `<img src="${this.escapeHtml(chain.imageUrl)}" onerror="this.parentElement.innerHTML='<div class=\'avatar-placeholder\'><i class=\'fas fa-heart\'></i></div>'">` :
                            `<div class="avatar-placeholder"><i class="fas fa-heart"></i></div>`
                        }
                    </div>
                    <div class="username">${this.escapeHtml(chain.username)}</div>
                    <div class="recipient-name">${this.escapeHtml(chain.recipientName)}</div>
                    ${startDate ? `<div class="date-info">✨ ${startDate} ✨</div>` : ''}
                    <div class="chain-days-badge" style="background: ${colors.primary}">
                        <i class="fas fa-fire"></i> Chuỗi ${days} ngày tri ân
                    </div>
                </div>
                
                <div class="message-section">
                    <div class="message-quote">
                        <i class="fas fa-quote-left"></i>
                        ${this.escapeHtml(chain.message || 'Cảm ơn bạn đã là một phần đặc biệt!')}
                        <i class="fas fa-quote-right"></i>
                    </div>
                </div>
                
                ${imageHtml}
                
                <div style="text-align: center; padding: 30px; opacity: 0.6;">
                    <p>💖 Gửi đến bạn với tất cả tấm lòng tri ân 💖</p>
                </div>
            </div>
        `;
    }
    
    setupMusic(musicPath) {
        this.currentMusic = musicPath;
        const floatingMusic = document.getElementById('floatingMusic');
        if (floatingMusic) floatingMusic.style.display = 'flex';
        
        const toggleBtn = document.getElementById('toggleMusicBtn');
        if (toggleBtn) toggleBtn.onclick = () => this.toggleMusic();
    }
    
    toggleMusic() {
        if (!this.currentMusic) return;
        
        if (this.isPlaying) {
            this.audio.pause();
            this.isPlaying = false;
            const musicBtn = document.querySelector('.music-btn');
            if (musicBtn) musicBtn.innerHTML = '<i class="fas fa-play"></i>';
        } else {
            this.audio.src = this.currentMusic;
            this.audio.load();
            this.audio.play().catch(() => {
                this.showToast('⚠️ Không thể phát nhạc');
            });
            this.isPlaying = true;
            const musicBtn = document.querySelector('.music-btn');
            if (musicBtn) musicBtn.innerHTML = '<i class="fas fa-pause"></i>';
        }
    }
    
    renderMusicLibrary() {
        const container = document.getElementById('musicList');
        if (!container) return;
        
        const musicFiles = this.scanner.getMusicList();
        
        if (musicFiles.length === 0) {
            container.innerHTML = '<div class="loading-small">📁 Thêm file MP3 vào thư mục music/</div>';
            return;
        }
        
        container.innerHTML = musicFiles.map(music => `
            <div class="music-item" onclick="window.selectMusic('${music.file}', '${music.name}')">
                <div class="item-name">
                    <i class="fas fa-music"></i>
                    <span>${this.escapeHtml(music.name)}</span>
                </div>
                <button class="use-btn">Chọn</button>
            </div>
        `).join('');
    }
    
    renderChainsList() {
        const container = document.getElementById('chainsList');
        if (!container) return;
        
        const chains = this.manager.getAllChains();
        const countSpan = document.getElementById('chainCount');
        
        if (countSpan) countSpan.textContent = chains.length;
        this.updateStatCount();
        
        if (chains.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 40px; color: var(--gray);">
                    <i class="fas fa-inbox" style="font-size: 48px; margin-bottom: 15px;"></i>
                    <p>Chưa có chuỗi tri ân nào</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = chains.map(chain => `
            <div class="chain-card">
                <div class="chain-info">
                    <div class="username">${this.escapeHtml(chain.username)}</div>
                    <div class="name">${this.escapeHtml(chain.recipientName)}</div>
                </div>
                <div class="chain-actions">
                    <button class="view-chain" data-username="${chain.username.replace('@', '')}">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="delete-chain" data-username="${chain.username.replace('@', '')}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
        
        document.querySelectorAll('.view-chain').forEach(btn => {
            btn.onclick = () => {
                const username = btn.dataset.username;
                window.location.hash = username;
                const toggleBtn = document.getElementById('toggleModeBtn');
                if (toggleBtn) toggleBtn.click();
            };
        });
        
        document.querySelectorAll('.delete-chain').forEach(btn => {
            btn.onclick = () => {
                if (confirm('Xóa chuỗi tri ân này?')) {
                    const username = btn.dataset.username;
                    this.manager.deleteChain(`@${username}`);
                    this.renderChainsList();
                    this.showToast('Đã xóa!');
                }
            };
        });
    }
    
    showToast(message) {
        let toast = document.getElementById('toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'toast';
            toast.className = 'toast';
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }
    
    escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
}

// ==================== MAIN APP ====================
class ThankYouApp {
    constructor() {
        this.particles = null;
        this.flame = null;
        this.scanner = null;
        this.manager = null;
        this.ui = null;
        
        // Đợi DOM load xong mới khởi tạo
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }
    
    init() {
        // Khởi tạo particle background
        try {
            this.particles = new ParticleBackground();
        } catch(e) { 
            console.warn('Particles init error:', e); 
        }
        
        // Khởi tạo flame 3D
        try {
            this.flame = new Flame3D();
        } catch(e) { 
            console.warn('Flame init error:', e); 
        }
        
        this.scanner = new MusicScanner();
        this.manager = new DataManager();
        this.ui = new UIManager(this.manager, this.scanner, this.flame);
        
        this.checkURLHash();
        this.initEventListeners();
        this.ui.renderMusicLibrary();
        this.ui.updateStatCount();
        
        if (!window.location.hash || window.location.hash === '#') {
            this.showCreateMode();
        }
    }
    
    checkURLHash() {
        const hash = window.location.hash.substring(1);
        if (hash && hash !== 'create') {
            this.showViewMode(hash);
        } else {
            this.showCreateMode();
        }
    }
    
    showViewMode(username) {
        const viewMode = document.getElementById('viewMode');
        const createMode = document.getElementById('createMode');
        const hero = document.getElementById('heroSection');
        const toggleBtn = document.getElementById('toggleModeBtn');
        
        if (viewMode) viewMode.style.display = 'block';
        if (createMode) createMode.style.display = 'none';
        if (hero) hero.style.display = 'none';
        if (toggleBtn) toggleBtn.innerHTML = '<i class="fas fa-plus-circle"></i><span>Tạo Tri Ân</span>';
        
        this.ui.showThankYouPage(username);
    }
    
    showCreateMode() {
        if (this.flame) this.flame.stop();
        
        const viewMode = document.getElementById('viewMode');
        const createMode = document.getElementById('createMode');
        const hero = document.getElementById('heroSection');
        const toggleBtn = document.getElementById('toggleModeBtn');
        const floatingMusic = document.getElementById('floatingMusic');
        
        if (viewMode) viewMode.style.display = 'none';
        if (createMode) createMode.style.display = 'block';
        if (hero) hero.style.display = 'block';
        if (toggleBtn) toggleBtn.innerHTML = '<i class="fas fa-eye"></i><span>Xem Tri Ân</span>';
        if (floatingMusic) floatingMusic.style.display = 'none';
        
        if (this.ui && this.ui.audio) this.ui.audio.pause();
        this.ui.renderChainsList();
        ColorManager.applyThemeByDays(30);
    }
    
    initEventListeners() {
        const toggleBtn = document.getElementById('toggleModeBtn');
        if (toggleBtn) {
            toggleBtn.onclick = () => {
                if (document.getElementById('viewMode').style.display === 'block') {
                    this.showCreateMode();
                    window.location.hash = 'create';
                } else {
                    const hash = window.location.hash.substring(1);
                    if (hash && hash !== 'create') {
                        this.showViewMode(hash);
                    } else {
                        this.ui.showToast('Chưa có dữ liệu!');
                    }
                }
            };
        }
        
        const heroCreateBtn = document.getElementById('heroCreateBtn');
        if (heroCreateBtn) {
            heroCreateBtn.onclick = () => {
                this.showCreateMode();
                window.location.hash = 'create';
            };
        }
        
        const heroViewBtn = document.getElementById('heroViewBtn');
        if (heroViewBtn) {
            heroViewBtn.onclick = () => {
                const hash = window.location.hash.substring(1);
                if (hash && hash !== 'create') {
                    this.showViewMode(hash);
                } else {
                    this.ui.showToast('Hãy tạo tri ân trước!');
                }
            };
        }
        
        const createForm = document.getElementById('createForm');
        if (createForm) {
            createForm.onsubmit = (e) => {
                e.preventDefault();
                this.handleCreateChain();
            };
        }
        
        const quickFillBtn = document.getElementById('quickFillBtn');
        if (quickFillBtn) {
            quickFillBtn.onclick = () => {
                this.handleQuickFill();
            };
        }
        
        const previewBtn = document.getElementById('previewBtn');
        if (previewBtn) {
            previewBtn.onclick = () => {
                this.handlePreview();
            };
        }
        
        const backToCreateBtn = document.getElementById('backToCreateBtn');
        if (backToCreateBtn) {
            backToCreateBtn.onclick = () => {
                this.showCreateMode();
                window.location.hash = 'create';
            };
        }
        
        window.onhashchange = () => this.checkURLHash();
        
        const startDate = document.getElementById('startDate');
        if (startDate) startDate.value = new Date().toISOString().split('T')[0];
        
        const chainDays = document.getElementById('chainDays');
        if (chainDays) {
            chainDays.value = 30;
            chainDays.addEventListener('input', (e) => {
                ColorManager.applyThemeByDays(parseInt(e.target.value) || 1);
            });
        }
    }
    
    handleCreateChain() {
        const username = document.getElementById('tiktokUsername')?.value.trim();
        const recipientName = document.getElementById('recipientName')?.value.trim();
        const startDate = document.getElementById('startDate')?.value;
        const chainDays = document.getElementById('chainDays')?.value;
        const message = document.getElementById('message')?.value.trim();
        const imageUrl = document.getElementById('imageUrl')?.value.trim();
        const musicPath = document.getElementById('musicPath')?.value;
        
        if (!username || !recipientName) {
            this.ui.showToast('Vui lòng nhập username và tên người nhận!');
            return;
        }
        
        const chainData = {
            recipientName,
            startDate,
            chainDays: chainDays || 30,
            message: message || `Cảm ơn ${recipientName}! 💖`,
            imageUrl: imageUrl || null,
            musicPath: musicPath || null
        };
        
        this.manager.saveChain(username, chainData);
        this.ui.renderChainsList();
        
        const shareLink = `${window.location.origin}${window.location.pathname}#${username.replace('@', '')}`;
        this.ui.showToast(`✅ Đã lưu! Link: ${shareLink}`);
        
        const createForm = document.getElementById('createForm');
        if (createForm) createForm.reset();
        const startDateInput = document.getElementById('startDate');
        if (startDateInput) startDateInput.value = new Date().toISOString().split('T')[0];
        const chainDaysInput = document.getElementById('chainDays');
        if (chainDaysInput) chainDaysInput.value = 30;
        const usernameInput = document.getElementById('tiktokUsername');
        if (usernameInput) usernameInput.value = username;
        const musicPathInput = document.getElementById('musicPath');
        if (musicPathInput) musicPathInput.value = '';
        const musicPreview = document.getElementById('selectedMusicPreview');
        if (musicPreview) musicPreview.style.display = 'none';
        
        ColorManager.applyThemeByDays(30);
    }
    
    handleQuickFill() {
        const username = document.getElementById('quickUsername')?.value.trim();
        if (!username) {
            this.ui.showToast('Nhập @username!');
            return;
        }
        
        const quickData = this.manager.generateQuickData(username);
        const usernameInput = document.getElementById('tiktokUsername');
        if (usernameInput) usernameInput.value = username;
        const recipientNameInput = document.getElementById('recipientName');
        if (recipientNameInput) recipientNameInput.value = quickData.recipientName;
        const messageInput = document.getElementById('message');
        if (messageInput) messageInput.value = quickData.message;
        const startDateInput = document.getElementById('startDate');
        if (startDateInput) startDateInput.value = quickData.startDate;
        const chainDaysInput = document.getElementById('chainDays');
        if (chainDaysInput) chainDaysInput.value = quickData.chainDays;
        
        ColorManager.applyThemeByDays(quickData.chainDays);
        this.ui.showToast(`✨ Đã tạo mẫu cho ${username}`);
    }
    
    handlePreview() {
        const username = document.getElementById('tiktokUsername')?.value.trim() || '@username';
        const recipientName = document.getElementById('recipientName')?.value.trim();
        const startDate = document.getElementById('startDate')?.value;
        const chainDays = document.getElementById('chainDays')?.value;
        const message = document.getElementById('message')?.value.trim();
        const imageUrl = document.getElementById('imageUrl')?.value.trim();
        const musicPath = document.getElementById('musicPath')?.value;
        
        if (!recipientName) {
            this.ui.showToast('Nhập tên người nhận!');
            return;
        }
        
        const previewData = {
            username: username.startsWith('@') ? username : `@${username}`,
            recipientName,
            startDate,
            chainDays: chainDays || 30,
            message,
            imageUrl,
            musicPath
        };
        
        this.showPreviewModal(previewData);
    }
    
    showPreviewModal(data) {
        let modal = document.getElementById('previewModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'previewModal';
            modal.style.cssText = `
                position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(0,0,0,0.95); z-index: 2000;
                display: flex; align-items: center; justify-content: center;
                padding: 20px; cursor: pointer;
            `;
            document.body.appendChild(modal);
            modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
        }
        
        ColorManager.applyThemeByDays(parseInt(data.chainDays) || 1);
        const previewHTML = this.ui.renderThankYouHTML(data);
        modal.innerHTML = `
            <div style="max-width: 700px; max-height: 90vh; overflow-y: auto; background: rgba(26,26,26,0.95); border-radius: 30px; cursor: default;">
                <div style="position: sticky; top: 0; text-align: right; padding: 15px;">
                    <button style="background: var(--primary); border: none; padding: 8px 20px; border-radius: 20px; color: white; cursor: pointer;">✖ Đóng</button>
                </div>
                ${previewHTML}
            </div>
        `;
        modal.style.display = 'flex';
        
        const closeBtn = modal.querySelector('button');
        if (closeBtn) closeBtn.onclick = () => modal.style.display = 'none';
    }
}

// Global functions
window.selectMusic = (file, name) => {
    const musicPath = document.getElementById('musicPath');
    if (musicPath) musicPath.value = file;
    const preview = document.getElementById('selectedMusicPreview');
    const musicName = document.getElementById('selectedMusicName');
    if (musicName) musicName.textContent = name;
    if (preview) preview.style.display = 'block';
    if (window.app && window.app.ui) window.app.ui.showToast(`✅ Đã chọn: ${name}`);
};

window.clearSelectedMusic = () => {
    const musicPath = document.getElementById('musicPath');
    if (musicPath) musicPath.value = '';
    const preview = document.getElementById('selectedMusicPreview');
    if (preview) preview.style.display = 'none';
    if (window.app && window.app.ui) window.app.ui.showToast('Đã xóa nhạc');
};

window.showImageModal = (url) => {
    let modal = document.getElementById('imageModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'imageModal';
        modal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.95); z-index: 3000;
            display: flex; align-items: center; justify-content: center;
            cursor: pointer;
        `;
        modal.innerHTML = '<img style="max-width: 90%; max-height: 90%; border-radius: 10px;">';
        document.body.appendChild(modal);
        modal.onclick = () => modal.style.display = 'none';
    }
    const img = modal.querySelector('img');
    if (img) img.src = url;
    modal.style.display = 'flex';
};

// Khởi tạo app
window.app = new ThankYouApp();