// Utility Functions for BPHTB Application

/**
 * Format number as Indonesian Rupiah currency
 */
function formatCurrency(amount) {
    return 'Rp ' + new Intl.NumberFormat('id-ID').format(amount);
}

/**
 * Format date to Indonesian format
 */
function formatDate(date) {
    if (!(date instanceof Date)) {
        date = new Date(date);
    }
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    }).format(date);
}

/**
 * Format date for input fields (YYYY-MM-DD)
 */
function formatDateInput(date) {
    if (!(date instanceof Date)) {
        date = new Date(date);
    }
    return date.toISOString().split('T')[0];
}

/**
 * Generate unique ID
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Generate payment code (Virtual Account)
 */
function generatePaymentCode() {
    const prefix = '8808'; // Bank BJB prefix
    const timestamp = Date.now().toString().slice(-10);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return prefix + timestamp + random;
}

/**
 * Generate NOP (Nomor Objek Pajak)
 */
function generateNOP() {
    const area = '32.01'; // Kabupaten Bogor
    const block = Math.floor(Math.random() * 900 + 100);
    const number = Math.floor(Math.random() * 900 + 100);
    const unit = Math.floor(Math.random() * 900 + 100);
    const check = Math.floor(Math.random() * 10);
    return `${area}.${block}.${number}.${unit}-${check}`;
}

/**
 * Validate NOP format
 */
function validateNOP(nop) {
    const pattern = /^\d{2}\.\d{2}\.\d{3}\.\d{3}\.\d{3}-\d{1}$/;
    return pattern.test(nop);
}

/**
 * Generate NIK (Nomor Induk Kependudukan)
 */
function generateNIK() {
    const province = '32'; // Jawa Barat
    const city = '01'; // Bogor
    const date = Math.floor(Math.random() * 311201) + 10101;
    const sequence = Math.floor(Math.random() * 9000) + 1000;
    return province + city + date.toString().padStart(6, '0') + sequence;
}

/**
 * Validate NIK format (16 digits)
 */
function validateNIK(nik) {
    return /^\d{16}$/.test(nik);
}



/**
 * Get Tarif BPHTB based on transaction type from master data
 */
function getTarifRate(transactionType) {
    const defaultTarif = {
        'JUAL_BELI': { rate: 5 },
        'TUKAR_MENUKAR': { rate: 5 },
        'HIBAH': { rate: 5 },
        'HIBAH_WASIAT': { rate: 5 },
        'WARIS': { rate: 0 },  // BEBAS PAJAK
        'PEMASUKAN_PERSEROAN': { rate: 5 },
        'PEMISAHAN_HAK': { rate: 5 },
        'LELANG': { rate: 5 },
        'PUTUSAN_HAKIM': { rate: 5 },
        'PEMBERIAN_HGB': { rate: 5 }
    };

    const savedTarif = JSON.parse(localStorage.getItem('bphtb_tarif') || 'null');
    const tarif = savedTarif || defaultTarif;

    // Return rate in decimal (5% = 0.05)
    return (tarif[transactionType]?.rate || 5) / 100;
}

/**
 * Calculate BPHTB with dynamic tarif based on transaction type
 */
function calculateBPHTB(nilaiTransaksi, npoptkp = 60000000, transactionTypeOrTarif = 'JUAL_BELI') {
    // If number provided, use it as tarif (backward compatible)
    // If string provided, get tarif from master data
    const tarif = typeof transactionTypeOrTarif === 'number'
        ? transactionTypeOrTarif
        : getTarifRate(transactionTypeOrTarif);

    const dasar = Math.max(0, nilaiTransaksi - npoptkp);
    return Math.round(dasar * tarif);
}

/**
 * Calculate Due Date (7 days from now)
 */
function calculateDueDate(fromDate = new Date(), days = 7) {
    const date = new Date(fromDate);
    date.setDate(date.getDate() + days);
    return date;
}

/**
 * Show notification
 */
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

/**
 * Get current user from session
 */
function getCurrentUser() {
    const userStr = sessionStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

/**
 * Set current user in session
 */
function setCurrentUser(user) {
    sessionStorage.setItem('currentUser', JSON.stringify(user));
}

/**
 * Logout user
 */
function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = '../index.html';
}

/**
 * Check authentication
 */
function checkAuth(requiredRole = null) {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = '../index.html';
        return false;
    }
    if (requiredRole && user.role !== requiredRole) {
        alert('Anda tidak memiliki akses ke halaman ini');
        window.location.href = '../index.html';
        return false;
    }
    return true;
}

/**
 * Confirm action
 */
function confirmAction(message) {
    return confirm(message);
}

/**
 * Parse query string
 */
function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

/**
 * Copy to clipboard
 */
function copyToClipboard(text) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
            showNotification('Berhasil disalin ke clipboard');
        });
    } else {
        // Fallback
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showNotification('Berhasil disalin ke clipboard');
    }
}

/**
 * Format file size
 */
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Debounce function
 */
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

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

/**
 * Status and Badge Helpers (SIPAREK Style)
 */
function getStatusBadge(status) {
    const badges = {
        'DRAFT': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200 shadow-sm">Draft</span>',
        'PENDING_FO': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 border border-indigo-200 shadow-sm">Verifikasi FO</span>',
        'PENDING_RECEPTION': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200 shadow-sm">Penerimaan Berkas</span>',
        'PENDING': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200 shadow-sm">Menunggu Verif</span>',
        'IN_VERIFICATION': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200 shadow-sm">Verifikasi</span>',
        'SURVEY_NEEDED': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 border border-orange-200 shadow-sm">Perlu Survey</span>',
        'SURVEY_DONE': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-cyan-100 text-cyan-800 border border-cyan-200 shadow-sm">Survey Selesai</span>',
        'PENDING_KABID': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200 shadow-sm">Proses Kabid</span>',
        'PENDING_KABID_APPROVAL': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200 shadow-sm">Proses Kabid</span>',
        'VERIFIED': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200 shadow-sm">Siap Bayar</span>',
        'PAYMENT_PENDING': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200 shadow-sm">Siap Bayar</span>',
        'COMPLETED': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200 shadow-sm">Selesai</span>',
        'REJECTED': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200 shadow-sm">Ditolak</span>'
    };
    return badges[status] || `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200 shadow-sm">${status}</span>`;
}

function getTransactionTypeText(type) {
    const types = {
        'JUAL_BELI': 'Jual Beli',
        'HIBAH': 'Hibah',
        'WARIS': 'Waris',
        'TUKAR_MENUKAR': 'Tukar Menukar',
        'HIBAH_WASIAT': 'Hibah Wasiat',
        'LELANG': 'Lelang',
        'HADIAH': 'Hadiah',
        'PEMISAHAN_HAK': 'Pemisahan Hak'
    };
    return types[type] || type;
}

function getStatusText(status) {
    const texts = {
        'DRAFT': 'Draft',
        'PENDING_FO': 'Verifikasi Front Office',
        'PENDING_RECEPTION': 'Menunggu Penerimaan Berkas',
        'PENDING': 'Menunggu Verifikasi',
        'IN_VERIFICATION': 'Dalam Verifikasi',
        'SURVEY_NEEDED': 'Perlu Survey Lapangan',
        'SURVEY_DONE': 'Survey Selesai',
        'PENDING_KABID': 'Persetujuan Kabid',
        'PENDING_KABID_APPROVAL': 'Persetujuan Kabid',
        'VERIFIED': 'Terverifikasi (Siap Bayar)',
        'PAYMENT_PENDING': 'Menunggu Pembayaran',
        'COMPLETED': 'Selesai / Valid',
        'REJECTED': 'Ditolak / Perlu Revisi'
    };
    return texts[status] || status;
}

// Add these to global scope if they don't exist
window.getStatusBadge = getStatusBadge;
window.getTransactionTypeText = getTransactionTypeText;
window.getStatusText = getStatusText;
