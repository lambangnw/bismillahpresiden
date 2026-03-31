// Storage Management for BPHTB Application

const STORAGE_KEYS = {
    SUBMISSIONS: 'bphtb_submissions',
    USERS: 'bphtb_users',
    PBB_OBJECTS: 'bphtb_pbb_objects',
    PAYMENTS: 'bphtb_payments',
    TAXPAYERS: 'bphtb_taxpayers',
    JENIS_PEROLEHAN: 'bphtb_jenis_perolehan',
    SYSTEM_CONFIG: 'bphtb_system_config'
};

// ==================== SUBMISSIONS ====================

/**
 * Get all submissions
 */
function getAllSubmissions() {
    const data = localStorage.getItem(STORAGE_KEYS.SUBMISSIONS);
    return data ? JSON.parse(data) : [];
}

/**
 * Get submission by ID
 */
function getSubmissionById(id) {
    const submissions = getAllSubmissions();
    return submissions.find(s => s.id === id);
}

/**
 * Save submission
 */
function saveSubmission(submission) {
    const submissions = getAllSubmissions();
    const index = submissions.findIndex(s => s.id === submission.id);

    if (index >= 0) {
        submissions[index] = submission;
    } else {
        submissions.push(submission);
    }

    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(submissions));
    return submission;
}

/**
 * Delete submission
 */
function deleteSubmission(id) {
    const submissions = getAllSubmissions();
    const filtered = submissions.filter(s => s.id !== id);
    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(filtered));
}

/**
 * Get submissions by status
 */
function getSubmissionsByStatus(status) {
    const submissions = getAllSubmissions();
    return submissions.filter(s => s.status === status);
}

/**
 * Get submissions by user (notaris)
 */
function getSubmissionsByUser(userId) {
    const submissions = getAllSubmissions();
    return submissions.filter(s => s.notarisId === userId);
}

/**
 * Update submission status
 */
function updateSubmissionStatus(id, status, notes = '') {
    const submission = getSubmissionById(id);
    if (submission) {
        submission.status = status;
        submission.updatedAt = new Date().toISOString();

        // Add activity log
        if (!submission.activities) {
            submission.activities = [];
        }
        submission.activities.push({
            timestamp: new Date().toISOString(),
            status: status,
            notes: notes
        });

        saveSubmission(submission);
        return submission;
    }
    return null;
}

// ==================== USERS ====================

/**
 * Get all users
 */
function getAllUsers() {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : [];
}

/**
 * Get user by username
 */
function getUserByUsername(username) {
    const users = getAllUsers();
    return users.find(u => u.username === username);
}

/**
 * Authenticate user
 */
function authenticateUser(username, password) {
    const user = getUserByUsername(username);
    if (user && user.password === password) {
        return {
            id: user.id,
            username: user.username,
            name: user.name,
            role: user.role
        };
    }
    return null;
}

// ==================== PBB OBJECTS ====================

/**
 * Get all PBB objects
 */
function getAllPBBObjects() {
    const data = localStorage.getItem(STORAGE_KEYS.PBB_OBJECTS);
    return data ? JSON.parse(data) : [];
}

/**
 * Get PBB object by NOP
 */
function getPBBObjectByNOP(nop) {
    const objects = getAllPBBObjects();
    return objects.find(o => o.nop === nop);
}

/**
 * Save PBB object
 */
function savePBBObject(object) {
    const objects = getAllPBBObjects();
    const index = objects.findIndex(o => o.nop === object.nop);

    if (index >= 0) {
        objects[index] = object;
    } else {
        objects.push(object);
    }

    localStorage.setItem(STORAGE_KEYS.PBB_OBJECTS, JSON.stringify(objects));
    return object;
}

/**
 * Get taxpayer by NIK
 */
function getTaxpayerByNIK(nik) {
    const data = localStorage.getItem(STORAGE_KEYS.TAXPAYERS);
    const taxpayers = data ? JSON.parse(data) : [];
    return taxpayers.find(t => t.nik === nik);
}

// ==================== PAYMENTS ====================

/**
 * Get all payments
 */
function getAllPayments() {
    const data = localStorage.getItem(STORAGE_KEYS.PAYMENTS);
    return data ? JSON.parse(data) : [];
}

/**
 * Save payment
 */
function savePayment(payment) {
    const payments = getAllPayments();
    payments.push(payment);
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
    return payment;
}

/**
 * Get payment by submission ID
 */
function getPaymentBySubmissionId(submissionId) {
    const payments = getAllPayments();
    return payments.find(p => p.submissionId === submissionId);
}

// ==================== STATISTICS ====================

/**
 * Get statistics for Notaris
 */
function getNotarisStats(userId) {
    const submissions = getSubmissionsByUser(userId);
    return {
        draft: submissions.filter(s => s.status === 'DRAFT').length,
        pending: submissions.filter(s => s.status === 'PENDING' || s.status === 'PENDING_RECEPTION' || s.status === 'PENDING_KABID').length,
        verified: submissions.filter(s => s.status === 'VERIFIED' || s.status === 'PAYMENT_PENDING').length,
        rejected: submissions.filter(s => s.status === 'REJECTED').length,
        completed: submissions.filter(s => s.status === 'COMPLETED').length
    };
}

/**
 * Get monthly submission trends for Notaris (Last 6 months)
 */
function getNotarisTrends(userId) {
    const submissions = getSubmissionsByUser(userId);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
    const today = new Date();
    const result = {
        labels: [],
        data: []
    };

    for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthIndex = d.getMonth();
        const year = d.getFullYear();
        result.labels.push(months[monthIndex]);

        // Count submissions for this month/year
        const count = submissions.filter(s => {
            const subDate = new Date(s.createdAt);
            return subDate.getMonth() === monthIndex && subDate.getFullYear() === year;
        }).length;
        result.data.push(count);
    }
    return result;
}

/**
 * Get transaction type distribution for Notaris
 */
function getNotarisTransactionStats(userId) {
    const submissions = getSubmissionsByUser(userId);
    const stats = {};

    if (submissions.length === 0) {
        return {
            labels: ['Jual Beli', 'Hibah', 'Waris'],
            data: [0, 0, 0]
        };
    }

    submissions.forEach(s => {
        const type = s.transactionType || 'LAINNYA';
        stats[type] = (stats[type] || 0) + 1;
    });

    return {
        labels: Object.keys(stats).map(type => type.replace('_', ' ')),
        data: Object.values(stats)
    };
}

/**
 * Get top locations for Notaris
 */
function getNotarisLocations(userId) {
    const submissions = getSubmissionsByUser(userId);
    const locations = {};

    submissions.forEach(s => {
        let loc = 'Lainnya';

        // Try to get address from PBB or Taxpayer
        const pbb = getPBBObjectByNOP(s.nop);
        let address = pbb ? pbb.address : s.taxpayerAddress;

        if (address) {
            // Simple extraction: take the last part (often city/district)
            const parts = address.split(',');
            if (parts.length > 1) {
                loc = parts[parts.length - 1].trim();
            } else {
                // If no comma, maybe it's just the city name or short address
                loc = address.trim();
            }
        }

        locations[loc] = (locations[loc] || 0) + 1;
    });

    // Sort by count descending and take top 5
    const sorted = Object.entries(locations)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    return {
        labels: sorted.map(i => i[0]),
        data: sorted.map(i => i[1])
    };
}

/**
 * Get statistics for Bapenda
 */
function getBapendaStats() {
    const submissions = getAllSubmissions();
    const payments = getAllPayments();

    const totalSubmissions = submissions.length;
    const completedSubmissions = submissions.filter(s => s.status === 'COMPLETED').length;

    const totalRevenue = payments
        .filter(p => p.status === 'PAID')
        .reduce((sum, p) => sum + p.amount, 0);

    const pendingDebt = submissions
        .filter(s => s.status === 'SKPDKB_ISSUED')
        .reduce((sum, s) => sum + (s.skpdkbAmount || 0), 0);

    const targetRevenue = 10000000000;

    // Default to 'JUAL Beli' if missing, then summarize counts based on actual transactionType
    const transactionBreakdown = {
        'JUAL_BELI': 0,
        'HIBAH': 0,
        'WARIS': 0,
        'LAINNYA': 0
    };

    submissions.forEach(s => {
        const type = s.transactionType || 'LAINNYA';
        if (transactionBreakdown[type] !== undefined) {
            transactionBreakdown[type]++;
        } else {
            transactionBreakdown['LAINNYA']++; // Map undefined/unmapped to Lainnya
        }
    });

    return {
        totalSubmissions,
        completedSubmissions,
        totalRevenue,
        pendingDebt,
        targetRevenue,
        transactionBreakdown
    };
}

// ==================== JENIS PEROLEHAN ====================

/**
 * Get all Jenis Perolehan
 */
function getJenisPerolehan() {
    const data = localStorage.getItem(STORAGE_KEYS.JENIS_PEROLEHAN);
    return data ? JSON.parse(data) : [];
}

/**
 * Save Jenis Perolehan
 */
function saveJenisPerolehan(jenisList) {
    localStorage.setItem(STORAGE_KEYS.JENIS_PEROLEHAN, JSON.stringify(jenisList));
}

// ==================== SYSTEM CONFIG ====================

/**
 * Get System Config
 */
function getSystemConfig() {
    const data = localStorage.getItem(STORAGE_KEYS.SYSTEM_CONFIG);
    return data ? JSON.parse(data) : null;
}

/**
 * Save System Config
 */
function saveSystemConfig(config) {
    localStorage.setItem(STORAGE_KEYS.SYSTEM_CONFIG, JSON.stringify(config));
}

// ==================== INITIALIZATION ====================

/**
 * Initialize demo data
 */
// ==================== INITIALIZATION ====================

function initializeDemoData() {
    console.log('Initializing demo data...');

    // 1. Users
    const users = [
        { id: 'usr_notaris_1', username: 'notaris', password: 'notaris123', name: 'Budi Santoso, S.H., M.Kn', role: 'NOTARIS' },
        { id: 'usr_pendaftaran_1', username: 'loket', password: 'loket123', name: 'Siti Aminah, A.Md', role: 'PENDAFTARAN' },
        { id: 'usr_verifikator_1', username: 'verifikator', password: 'verifikator123', name: 'Seto Maheral, SE, M.Si', role: 'VERIFIKATOR' },
        { id: 'usr_surveyor_1', username: 'surveyor', password: 'surveyor123', name: 'Ahmad Fauzi, ST', role: 'SURVEYOR' },
        { id: 'usr_kabid_1', username: 'kabid', password: 'kabid123', name: 'Parlyndungan Sianturi, SE, MH', role: 'KABID' },
        { id: 'usr_kadis_1', username: 'kadis', password: 'kadis123', name: 'Dr. Ir. Susanto, M.Si', role: 'KADIS' },
        { id: 'usr_admin', username: 'admin', password: 'admin', name: 'Administrator IT', role: 'ADMIN' }
    ];

    // 2. PBB Objects
    const pbbObjects = [
        { nop: '32.01.123.456.001-0', address: 'Jl. Raya Pajajaran No. 123', landArea: 100, buildingArea: 45, njop: 450000000, pbbStatus: 'LUNAS', ownerName: 'SITI RAHAYU', ownerNIK: '3201124567890001' },
        { nop: '32.01.234.567.002-1', address: 'Jl. Merdeka No. 45', landArea: 150, buildingArea: 80, njop: 650000000, pbbStatus: 'LUNAS', ownerName: 'AGUS WIJAYA', ownerNIK: '3201125678900002' },
        { nop: '32.01.345.678.003-2', address: 'Jl. Tegar Beriman No. 88', landArea: 200, buildingArea: 120, njop: 850000000, pbbStatus: 'LUNAS', ownerName: 'DIANA PUTRI', ownerNIK: '3201126789000003' },
        { nop: '32.01.999.888.777-0', address: 'Kawasan Industri Sentul Kav. 5A', landArea: 5000, buildingArea: 2000, njop: 15000000000, pbbStatus: 'BELUM_LUNAS', ownerName: 'PT. MAJU JAYA', ownerNIK: '3201998877660001' },
        // Demo PBB Objects with comprehensive data
        {
            nop: '32.01.123.123.123-1',
            ownerName: 'ANDI WIJAYA',
            ownerNIK: '3201123123120001',
            address: 'Jl. Raya Tais No. 45, Kec. Tais, Kab. Seluma',
            village: 'Tais',
            district: 'Tais',
            regency: 'Kabupaten Seluma',
            province: 'Bengkulu',
            coordinates: {
                lat: -4.0640,
                lng: 102.5150
            },
            landArea: 300,
            buildingArea: 150,
            zone: 'Zona Niaga 2',
            zntCode: 'ZN-002',
            njopPerM2Land: 500000,
            njopPerM2Building: 800000,
            njop: 270000000, // (300 * 500k) + (150 * 800k)
            propertyType: 'Ruko',
            buildingCondition: 'Baik',
            yearBuilt: 2015,
            lastUpdated: new Date(2025, 11, 1).toISOString()
        },
        {
            nop: '32.01.456.456.456-2',
            ownerName: 'SITI NURHALIZA',
            ownerNIK: '3201456456450002',
            address: 'Jl. Pasar Tais No. 89, Kec. Tais, Kab. Seluma',
            village: 'Pasar Tais',
            district: 'Tais',
            regency: 'Kabupaten Seluma',
            province: 'Bengkulu',
            coordinates: {
                lat: -4.0652,
                lng: 102.5168
            },
            landArea: 200,
            buildingArea: 120,
            zone: 'Zona Perumahan 1',
            zntCode: 'ZP-001',
            njopPerM2Land: 350000,
            njopPerM2Building: 600000,
            njop: 142000000,
            propertyType: 'Rumah Tinggal',
            buildingCondition: 'Baik',
            yearBuilt: 2018,
            lastUpdated: new Date(2025, 11, 15).toISOString()
        },
        {
            nop: '32.01.789.789.789-3',
            ownerName: 'PT SELUMA JAYA',
            ownerNIK: '0201789789780003',
            address: 'Kawasan Industri Seluma Blok A1, Kec. Air Periukan, Kab. Seluma',
            village: 'Air Periukan',
            district: 'Air Periukan',
            regency: 'Kabupaten Seluma',
            province: 'Bengkulu',
            coordinates: {
                lat: -4.0421,
                lng: 102.4985
            },
            landArea: 2000,
            buildingArea: 1500,
            zone: 'Zona Industri',
            zntCode: 'ZI-001',
            njopPerM2Land: 800000,
            njopPerM2Building: 1200000,
            njop: 3400000000,
            propertyType: 'Pabrik',
            buildingCondition: 'Sangat Baik',
            yearBuilt: 2020,
            lastUpdated: new Date(2026, 0, 10).toISOString()
        },
        {
            nop: '32.01.777.777.777-7',
            ownerName: 'H. MUHAMMAD RIZKI',
            ownerNIK: '3201777777770007',
            address: 'Perumahan Griya Seluma Blok E5, Kec. Sukaraja, Kab. Seluma',
            village: 'Sukaraja',
            district: 'Sukaraja',
            regency: 'Kabupaten Seluma',
            province: 'Bengkulu',
            coordinates: {
                lat: -4.0555,
                lng: 102.5210
            },
            landArea: 500,
            buildingArea: 300,
            zone: 'Zona Perumahan Elite',
            zntCode: 'ZPE-001',
            njopPerM2Land: 600000,
            njopPerM2Building: 1000000,
            njop: 600000000,
            propertyType: 'Rumah Tinggal Mewah',
            buildingCondition: 'Sangat Baik',
            yearBuilt: 2021,
            lastUpdated: new Date(2026, 0, 5).toISOString()
        },
        {
            nop: '32.01.321.321.321-3',
            ownerName: 'YAYASAN PENDIDIKAN NUSANTARA',
            ownerNIK: '0301321321320003',
            address: 'Jl. Pendidikan No. 99, Kec. Lubuk Sandi, Kab. Seluma',
            village: 'Lubuk Sandi',
            district: 'Lubuk Sandi',
            regency: 'Kabupaten Seluma',
            province: 'Bengkulu',
            coordinates: {
                lat: -4.0720,
                lng: 102.5055
            },
            landArea: 1500,
            buildingArea: 800,
            zone: 'Zona Pendidikan',
            zntCode: 'ZPD-001',
            njopPerM2Land: 400000,
            njopPerM2Building: 700000,
            njop: 1160000000,
            propertyType: 'Sekolah',
            buildingCondition: 'Baik',
            yearBuilt: 2016,
            lastUpdated: new Date(2025, 10, 20).toISOString()
        },
        {
            nop: '32.01.654.654.654-4',
            ownerName: 'DR. BAMBANG SUPRIYANTO',
            ownerNIK: '3201654654650004',
            address: 'Kompleks Puri Seluma Blok D12, Kec. Semidang Alas, Kab. Seluma',
            village: 'Semidang Alas',
            district: 'Semidang Alas',
            regency: 'Kabupaten Seluma',
            province: 'Bengkulu',
            coordinates: {
                lat: -4.0488,
                lng: 102.5320
            },
            landArea: 400,
            buildingArea: 250,
            zone: 'Zona Perumahan 2',
            zntCode: 'ZP-002',
            njopPerM2Land: 450000,
            njopPerM2Building: 750000,
            njop: 367500000,
            propertyType: 'Rumah Tinggal',
            buildingCondition: 'Sangat Baik',
            yearBuilt: 2019,
            lastUpdated: new Date(2025, 11, 28).toISOString()
        }
    ];

    // 3. Taxpayers
    const taxpayers = [
        { nik: '3201123456780001', name: 'RAHMAN HAKIM', address: 'Jl. Raya Bogor KM 45', birthDate: '1985-05-15', occupation: 'Wiraswasta' },
        { nik: '3201123456780002', name: 'LESTARI WULANDARI', address: 'Jl. Veteran No. 22', birthDate: '1992-11-08', occupation: 'PNS' },
        { nik: '3201998877660001', name: 'PT. MAJU JAYA', address: 'Kawasan Industri Sentul', birthDate: '1990-01-01', occupation: 'Badan Usaha' }
    ];

    // 4. Submissions (Expanded for Dashboards)
    // Helper dates
    const now = new Date();
    const oneDay = 24 * 60 * 60 * 1000;

    const submissions = [
        // PENDING (Normal)
        {
            id: 'sub_001', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.111.111.111-1', taxpayerName: 'AHMAD SUBAGJO', taxpayerNIK: '3201111111110001',
            taxpayerAddress: 'Jl. Pahlawan No. 45, Bogor Tengah', taxpayerPhone: '081234567001',
            objectAddress: 'Jl. Pahlawan No. 45, Bogor Tengah', landArea: 120, buildingArea: 75,
            transactionType: 'JUAL_BELI', transactionValue: 450000000, bphtbAmount: 20000000, status: 'PENDING',
            createdAt: new Date(now - 1 * oneDay).toISOString(), updatedAt: new Date(now - 1 * oneDay).toISOString()
        },
        {
            id: 'sub_002', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.222.222.222-2', taxpayerName: 'CV. BANGUN PERSADA', taxpayerNIK: '3201222222220002',
            taxpayerAddress: 'Jl. Raya Tajur No. 88, Bogor', taxpayerPhone: '081234567002',
            objectAddress: 'Jl. Raya Tajur No. 88, Bogor', landArea: 250, buildingArea: 150,
            transactionType: 'JUAL_BELI', transactionValue: 800000000, bphtbAmount: 37500000, status: 'PENDING',
            createdAt: new Date(now - 2 * oneDay).toISOString(), updatedAt: new Date(now - 2 * oneDay).toISOString()
        },

        // SURVEY NEEDED (High Value) - Expanded to 4 entries
        {
            id: 'sub_srv_01', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.789.789.789-3', taxpayerName: 'PT SELUMA JAYA', taxpayerNIK: '0201789789780003',
            taxpayerAddress: 'Kawasan Industri Seluma', taxpayerPhone: '021-55008888',
            objectAddress: 'Kawasan Industri Seluma Blok A1', landArea: 2000, buildingArea: 1500,
            transactionType: 'JUAL_BELI', transactionValue: 5000000000, bphtbAmount: 247500000, status: 'SURVEY_NEEDED',
            createdAt: new Date(now - 1 * oneDay).toISOString(), updatedAt: new Date(now - 1 * oneDay).toISOString(),
            activities: [{ timestamp: new Date(now - 1 * oneDay).toISOString(), status: 'SURVEY_NEEDED', notes: 'Nilai > 1M, perlu survey', user: 'System' }]
        },
        {
            id: 'sub_srv_02', notarisId: 'usr_notaris_2', notarisName: 'Ani Wijaya, S.H.', nop: '32.01.777.777.777-7', taxpayerName: 'H. MUHAMMAD RIZKI', taxpayerNIK: '3201777777770007',
            taxpayerAddress: 'Perumahan Griya Seluma', taxpayerPhone: '021-66009999',
            objectAddress: 'Perumahan Griya Seluma Blok E5', landArea: 500, buildingArea: 300,
            transactionType: 'HIBAH', transactionValue: 850000000, bphtbAmount: 41250000, status: 'SURVEY_NEEDED',
            createdAt: new Date(now - 3 * oneDay).toISOString(), updatedAt: new Date(now - 3 * oneDay).toISOString()
        },
        {
            id: 'sub_srv_03', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.123.123.123-1', taxpayerName: 'ANDI WIJAYA', taxpayerNIK: '3201123123120001',
            taxpayerAddress: 'Jl. Raya Tais', taxpayerPhone: '021-77001111',
            objectAddress: 'Jl. Raya Tais No. 45', landArea: 300, buildingArea: 150,
            transactionType: 'WARIS', transactionValue: 400000000, bphtbAmount: 0, status: 'SURVEY_NEEDED',
            createdAt: new Date(now - 4 * oneDay).toISOString(), updatedAt: new Date(now - 4 * oneDay).toISOString()
        },
        {
            id: 'sub_srv_04', notarisId: 'usr_notaris_2', notarisName: 'Ani Wijaya, S.H.', nop: '32.01.456.456.456-2', taxpayerName: 'SITI NURHALIZA', taxpayerNIK: '3201456456450002',
            taxpayerAddress: 'Jl. Pasar Tais', taxpayerPhone: '021-88002222',
            objectAddress: 'Jl. Pasar Tais No. 89', landArea: 200, buildingArea: 120,
            transactionType: 'JUAL_BELI', transactionValue: 600000000, bphtbAmount: 29700000, status: 'SURVEY_NEEDED',
            createdAt: new Date(now - 2 * oneDay).toISOString(), updatedAt: new Date(now - 2 * oneDay).toISOString()
        },

        // VERIFIKATOR PENDING (Blue Row) - Added for testing
        {
            id: 'sub_verif_01', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.234.567.002-1',
            taxpayerName: 'AGUS WIJAYA', taxpayerNIK: '3201125678900002',
            taxpayerAddress: 'Jl. Merdeka No. 45', taxpayerPhone: '081234567002',
            objectAddress: 'Jl. Merdeka No. 45', landArea: 150, buildingArea: 80,
            transactionType: 'JUAL_BELI', transactionValue: 650000000, bphtbAmount: 32500000, status: 'PENDING_KABID_APPROVAL',
            createdAt: new Date(now - 1 * oneDay).toISOString(),
            updatedAt: new Date(now - 1 * oneDay).toISOString(),
            activities: [
                { timestamp: new Date(now - 1 * oneDay).toISOString(), status: 'PENDING_KABID_APPROVAL', notes: 'Dokumen lengkap, diteruskan ke Kabid', user: 'Seto Maheral, SE, M.Si' }
            ]
        },

        // COMPLETED WITH SURVEY DATA - Added for history demo
        {
            id: 'sub_comp_survey_01', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.654.654.654-4',
            taxpayerName: 'DR. BAMBANG SUPRIYANTO', taxpayerNIK: '3201654654650004',
            taxpayerAddress: 'Kompleks Puri Seluma', taxpayerPhone: '081234567654',
            objectAddress: 'Kompleks Puri Seluma Blok D12', landArea: 400, buildingArea: 250,
            transactionType: 'JUAL_BELI', transactionValue: 550000000, bphtbAmount: 26500000, status: 'COMPLETED',
            surveyData: {
                landArea: 420,  // Different from PBB (400)
                buildingArea: 265,  // Different from PBB (250)
                landPrice: 500000,
                buildingPrice: 800000,
                marketValue: 422000000,  // Based on actual measurements
                nilaiTransaksiReal: 422000000,
                bphtbAmount: 20350000,
                surveyorName: 'Ahmad Surveyor',
                surveyedAt: new Date(now - 7 * oneDay).toISOString(),
                date: new Date(now - 7 * oneDay).toISOString(),
                notes: 'Luas tanah lebih besar dari data PBB. Terdapat pekarangan tambahan di belakang. Bangunan juga lebih luas karena ada tambahan gudang.',
                difference: -128000000
            },
            paymentCode: 'BILL-COMP-01',
            createdAt: new Date(now - 10 * oneDay).toISOString(),
            updatedAt: new Date(now - 5 * oneDay).toISOString(),
            activities: [
                { timestamp: new Date(now - 10 * oneDay).toISOString(), status: 'SURVEY_NEEDED', notes: 'Nilai tinggi, perlu survey', user: 'System' },
                { timestamp: new Date(now - 7 * oneDay).toISOString(), status: 'PENDING_KABID_APPROVAL', notes: 'Survey selesai', user: 'Ahmad Surveyor' },
                { timestamp: new Date(now - 6 * oneDay).toISOString(), status: 'VERIFIED', notes: 'Disetujui Kabid', user: 'Kabid Penetapan' },
                { timestamp: new Date(now - 5 * oneDay).toISOString(), status: 'COMPLETED', notes: 'Pembayaran selesai', user: 'System' }
            ]
        },
        {
            id: 'sub_comp_survey_02', notarisId: 'usr_notaris_2', notarisName: 'Ani Wijaya, S.H.', nop: '32.01.321.321.321-3',
            taxpayerName: 'YAYASAN PENDIDIKAN NUSANTARA', taxpayerNIK: '0301321321320003',
            taxpayerAddress: 'Jl. Pendidikan No. 99', taxpayerPhone: '0251-8765321',
            objectAddress: 'Jl. Pendidikan No. 99, Lubuk Sandi', landArea: 1500, buildingArea: 800,
            transactionType: 'JUAL_BELI', transactionValue: 1800000000, bphtbAmount: 87500000, status: 'VERIFIED',
            surveyData: {
                landArea: 1500,  // Same as PBB
                buildingArea: 850,  // Slightly different (PBB: 800)
                landPrice: 450000,
                buildingPrice: 750000,
                marketValue: 1312500000,  // Based on actual measurements
                nilaiTransaksiReal: 1312500000,
                bphtbAmount: 63625000,
                surveyorName: 'Ahmad Surveyor',
                surveyedAt: new Date(now - 3 * oneDay).toISOString(),
                date: new Date(now - 3 * oneDay).toISOString(),
                notes: 'Luas bangunan sedikit lebih besar karena ada tambahan ruang kelas. Area tanah sesuai data PBB. Kondisi bangunan baik.',
                difference: -487500000
            },
            paymentCode: 'BILL-COMP-02',
            createdAt: new Date(now - 5 * oneDay).toISOString(),
            updatedAt: new Date(now - 2 * oneDay).toISOString(),
            activities: [
                { timestamp: new Date(now - 5 * oneDay).toISOString(), status: 'SURVEY_NEEDED', notes: 'Perlu survey', user: 'System' },
                { timestamp: new Date(now - 3 * oneDay).toISOString(), status: 'PENDING_KABID_APPROVAL', notes: 'Survey selesai', user: 'Ahmad Surveyor' },
                { timestamp: new Date(now - 2 * oneDay).toISOString(), status: 'VERIFIED', notes: 'Disetujui', user: 'Kabid Penetapan' }
            ]
        },
        {
            id: 'sub_comp_survey_03', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.456.456.456-2',
            taxpayerName: 'SITI NURHALIZA', taxpayerNIK: '3201456456450002',
            taxpayerAddress: 'Jl. Pasar Tais', taxpayerPhone: '021-88002222',
            objectAddress: 'Jl. Pasar Tais No. 89', landArea: 200, buildingArea: 120,
            transactionType: 'JUAL_BELI', transactionValue: 200000000, bphtbAmount: 9500000, status: 'COMPLETED',
            surveyData: {
                landArea: 185,  // Smaller than PBB (200)
                buildingArea: 120,  // Same as PBB
                landPrice: 380000,
                buildingPrice: 650000,
                marketValue: 148300000,  // Based on actual measurements
                nilaiTransaksiReal: 148300000,
                bphtbAmount: 7165000,
                surveyorName: 'Ahmad Surveyor',
                surveyedAt: new Date(now - 12 * oneDay).toISOString(),
                date: new Date(now - 12 * oneDay).toISOString(),
                notes: 'Luas tanah lebih kecil dari PBB karena sebagian area adalah jalan gang. Luas bangunan sesuai. Lokasi strategis di pasar.',
                difference: -51700000
            },
            paymentCode: 'BILL-COMP-03',
            createdAt: new Date(now - 15 * oneDay).toISOString(),
            updatedAt: new Date(now - 10 * oneDay).toISOString(),
            activities: [
                { timestamp: new Date(now - 15 * oneDay).toISOString(), status: 'SURVEY_NEEDED', notes: 'Perlu survey', user: 'System' },
                { timestamp: new Date(now - 12 * oneDay).toISOString(), status: 'PENDING_KABID_APPROVAL', notes: 'Survey selesai', user: 'Ahmad Surveyor' },
                { timestamp: new Date(now - 11 * oneDay).toISOString(), status: 'VERIFIED', notes: 'Approved', user: 'Kabid Penetapan' },
                { timestamp: new Date(now - 10 * oneDay).toISOString(), status: 'COMPLETED', notes: 'Paid', user: 'System' }
            ]
        },
        {
            id: 'sub_comp_survey_04', notarisId: 'usr_notaris_2', notarisName: 'Ani Wijaya, S.H.', nop: '32.01.789.789.789-3',
            taxpayerName: 'PT SELUMA JAYA', taxpayerNIK: '0201789789780003',
            taxpayerAddress: 'Kawasan Industri Seluma', taxpayerPhone: '021-55008888',
            objectAddress: 'Kawasan Industri Seluma Blok A1', landArea: 2000, buildingArea: 1500,
            transactionType: 'JUAL_BELI', transactionValue: 5000000000, bphtbAmount: 247500000, status: 'PENDING_KABID_APPROVAL',
            surveyData: {
                landArea: 2050,  // Larger (PBB: 2000)
                buildingArea: 1500,  // Same as PBB
                landPrice: 850000,
                buildingPrice: 1200000,
                marketValue: 3542500000,
                nilaiTransaksiReal: 3542500000,
                bphtbAmount: 175625000,
                surveyorName: 'Ahmad Surveyor',
                surveyedAt: new Date(now - 1 * oneDay).toISOString(),
                date: new Date(now - 1 * oneDay).toISOString(),
                notes: 'Luas tanah lebih besar karena include area parkir. Lokasi strategis di zona industri. Kondisi bangunan sangat baik.',
                difference: -1457500000
            },
            createdAt: new Date(now - 3 * oneDay).toISOString(),
            updatedAt: new Date(now - 1 * oneDay).toISOString(),
            activities: [
                { timestamp: new Date(now - 3 * oneDay).toISOString(), status: 'SURVEY_NEEDED', notes: 'Nilai tinggi, perlu survey', user: 'System' },
                { timestamp: new Date(now - 1 * oneDay).toISOString(), status: 'PENDING_KABID_APPROVAL', notes: 'Survey selesai, menunggu approval', user: 'Ahmad Surveyor' }
            ]
        },
        {
            id: 'sub_comp_survey_05', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.777.777.777-7',
            taxpayerName: 'H. MUHAMMAD RIZKI', taxpayerNIK: '3201777777770007',
            taxpayerAddress: 'Perumahan Griya Seluma', taxpayerPhone: '081234567777',
            objectAddress: 'Perumahan Griya Seluma Blok B5', landArea: 500, buildingArea: 300,
            transactionType: 'JUAL_BELI', transactionValue: 850000000, bphtbAmount: 41750000, status: 'VERIFIED',
            surveyData: {
                landArea: 500,  // Same as PBB
                buildingArea: 320,  // Larger (PBB: 300)
                landPrice: 600000,
                buildingPrice: 900000,
                marketValue: 588000000,
                nilaiTransaksiReal: 588000000,
                bphtbAmount: 28900000,
                surveyorName: 'Ahmad Surveyor',
                surveyedAt: new Date(now - 4 * oneDay).toISOString(),
                date: new Date(now - 4 * oneDay).toISOString(),
                notes: 'Bangunan ada renovasi tambahan ruang keluarga 20m². Kondisi rumah mewah terawat sangat baik.',
                difference: -262000000
            },
            createdAt: new Date(now - 6 * oneDay).toISOString(),
            updatedAt: new Date(now - 3 * oneDay).toISOString(),
            activities: [
                { timestamp: new Date(now - 6 * oneDay).toISOString(), status: 'SURVEY_NEEDED', notes: 'Perlu survey', user: 'System' },
                { timestamp: new Date(now - 4 * oneDay).toISOString(), status: 'PENDING_KABID_APPROVAL', notes: 'Survey selesai', user: 'Ahmad Surveyor' },
                { timestamp: new Date(now - 3 * oneDay).toISOString(), status: 'VERIFIED', notes: 'Disetujui Kabid', user: 'Kabid Penetapan' }
            ]
        },
        {
            id: 'sub_comp_survey_06', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.123.123.123-1',
            taxpayerName: 'ANDI WIJAYA', taxpayerNIK: '3201123123120001',
            taxpayerAddress: 'Jl. Raya Tais', taxpayerPhone: '081234567123',
            objectAddress: 'Jl. Raya Tais No. 45', landArea: 300, buildingArea: 150,
            transactionType: 'JUAL_BELI', transactionValue: 400000000, bphtbAmount: 19500000, status: 'COMPLETED',
            surveyData: {
                landArea: 280,  // Smaller (PBB: 300)
                buildingArea: 150,  // Same as PBB
                landPrice: 500000,
                buildingPrice: 800000,
                marketValue: 260000000,
                nilaiTransaksiReal: 260000000,
                bphtbAmount: 12500000,
                surveyorName: 'Ahmad Surveyor',
                surveyedAt: new Date(now - 8 * oneDay).toISOString(),
                date: new Date(now - 8 * oneDay).toISOString(),
                notes: 'Luas tanah lebih kecil karena sebagian tanah bagian belakang termasuk tanah negara. Area bangunan sesuai.',
                difference: -140000000
            },
            paymentCode: 'BILL-COMP-04',
            createdAt: new Date(now - 11 * oneDay).toISOString(),
            updatedAt: new Date(now - 7 * oneDay).toISOString(),
            activities: [
                { timestamp: new Date(now - 11 * oneDay).toISOString(), status: 'SURVEY_NEEDED', notes: 'Perlu survey', user: 'System' },
                { timestamp: new Date(now - 8 * oneDay).toISOString(), status: 'PENDING_KABID_APPROVAL', notes: 'Survey done', user: 'Ahmad Surveyor' },
                { timestamp: new Date(now - 7 * oneDay).toISOString(), status: 'VERIFIED', notes: 'Approved', user: 'Kabid Penetapan' },
                { timestamp: new Date(now - 7 * oneDay).toISOString(), status: 'COMPLETED', notes: 'Paid', user: 'System' }
            ]
        },
        {
            id: 'sub_comp_survey_07', notarisId: 'usr_notaris_2', notarisName: 'Ani Wijaya, S.H.', nop: '32.01.321.321.321-3',
            taxpayerName: 'YAYASAN PENDIDIKAN NUSANTARA', taxpayerNIK: '0301321321320003',
            taxpayerAddress: 'Jl. Pendidikan No. 99', taxpayerPhone: '0251-8765321',
            objectAddress: 'Jl. Pendidikan No. 99, Lubuk Sandi', landArea: 1500, buildingArea: 800,
            transactionType: 'HIBAH', transactionValue: 0, bphtbAmount: 0, status: 'COMPLETED',
            surveyData: {
                landArea: 1500,
                buildingArea: 800,
                landPrice: 450000,
                buildingPrice: 750000,
                marketValue: 1275000000,
                nilaiTransaksiReal: 1275000000,
                bphtbAmount: 0,  // Hibah = exempt
                surveyorName: 'Ahmad Surveyor',
                surveyedAt: new Date(now - 20 * oneDay).toISOString(),
                date: new Date(now - 20 * oneDay).toISOString(),
                notes: 'Luas sesuai data PBB. Hibah untuk yayasan pendidikan, bebas BPHTB sesuai peraturan.',
                difference: 0
            },
            paymentCode: 'HIBAH-001',
            createdAt: new Date(now - 25 * oneDay).toISOString(),
            updatedAt: new Date(now - 18 * oneDay).toISOString(),
            activities: [
                { timestamp: new Date(now - 25 * oneDay).toISOString(), status: 'SURVEY_NEEDED', notes: 'Perlu survey untuk validasi', user: 'System' },
                { timestamp: new Date(now - 20 * oneDay).toISOString(), status: 'PENDING_KABID_APPROVAL', notes: 'Survey done', user: 'Ahmad Surveyor' },
                { timestamp: new Date(now - 19 * oneDay).toISOString(), status: 'VERIFIED', notes: 'Approved', user: 'Kabid Penetapan' },
                { timestamp: new Date(now - 18 * oneDay).toISOString(), status: 'COMPLETED', notes: 'Process complete (exempt)', user: 'System' }
            ]
        },
        {
            id: 'sub_comp_survey_08', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.654.654.654-4',
            taxpayerName: 'DR. BAMBANG SUPRIYANTO', taxpayerNIK: '3201654654650004',
            taxpayerAddress: 'Kompleks Puri Seluma', taxpayerPhone: '081234567654',
            objectAddress: 'Kompleks Puri Seluma Blok D12', landArea: 400, buildingArea: 250,
            transactionType: 'JUAL_BELI', transactionValue: 550000000, bphtbAmount: 26500000, status: 'PENDING_KABID_APPROVAL',
            surveyData: {
                landArea: 400,
                buildingArea: 260,  // Larger
                landPrice: 500000,
                buildingPrice: 800000,
                marketValue: 408000000,
                nilaiTransaksiReal: 408000000,
                bphtbAmount: 19900000,
                surveyorName: 'Ahmad Surveyor',
                surveyedAt: new Date(now - 2 * oneDay).toISOString(),
                date: new Date(now - 2 * oneDay).toISOString(),
                notes: 'Ada tambahan gazebo dan carport yang tercatat sebagai bagian bangunan. Luas tanah sesuai.',
                difference: -142000000
            },
            createdAt: new Date(now - 4 * oneDay).toISOString(),
            updatedAt: new Date(now - 2 * oneDay).toISOString(),
            activities: [
                { timestamp: new Date(now - 4 * oneDay).toISOString(), status: 'SURVEY_NEEDED', notes: 'Perlu survey', user: 'System' },
                { timestamp: new Date(now - 2 * oneDay).toISOString(), status: 'PENDING_KABID_APPROVAL', notes: 'Survey selesai, awaiting approval', user: 'Ahmad Surveyor' }
            ]
        },
        {
            id: 'sub_comp_survey_09', notarisId: 'usr_notaris_2', notarisName: 'Ani Wijaya, S.H.', nop: '32.01.456.456.456-2',
            taxpayerName: 'SITI NURHALIZA', taxpayerNIK: '3201456456450002',
            taxpayerAddress: 'Jl. Pasar Tais', taxpayerPhone: '021-88002222',
            objectAddress: 'Jl. Pasar Tais No. 89', landArea: 200, buildingArea: 120,
            transactionType: 'JUAL_BELI', transactionValue: 200000000, bphtbAmount: 9500000, status: 'VERIFIED',
            surveyData: {
                landArea: 200,  // Same
                buildingArea: 120,  // Same
                landPrice: 380000,
                buildingPrice: 650000,
                marketValue: 154000000,
                nilaiTransaksiReal: 154000000,
                bphtbAmount: 7450000,
                surveyorName: 'Ahmad Surveyor',
                surveyedAt: new Date(now - 5 * oneDay).toISOString(),
                date: new Date(now - 5 * oneDay).toISOString(),
                notes: 'Luas tanah dan bangunan sesuai data PBB. Lokasi strategis di area pasar.',
                difference: -46000000
            },
            createdAt: new Date(now - 8 * oneDay).toISOString(),
            updatedAt: new Date(now - 4 * oneDay).toISOString(),
            activities: [
                { timestamp: new Date(now - 8 * oneDay).toISOString(), status: 'SURVEY_NEEDED', notes: 'Perlu survey', user: 'System' },
                { timestamp: new Date(now - 5 * oneDay).toISOString(), status: 'PENDING_KABID_APPROVAL', notes: 'Survey done', user: 'Ahmad Surveyor' },
                { timestamp: new Date(now - 4 * oneDay).toISOString(), status: 'VERIFIED', notes: 'Approved by Kabid', user: 'Kabid Penetapan' }
            ]
        },
        {
            id: 'sub_comp_survey_10', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.123.123.123-1',
            taxpayerName: 'ANDI WIJAYA', taxpayerNIK: '3201123123120001',
            taxpayerAddress: 'Jl. Raya Tais', taxpayerPhone: '081234567123',
            objectAddress: 'Jl. Raya Tais No. 45', landArea: 300, buildingArea: 150,
            transactionType: 'WARIS', transactionValue: 300000000, bphtbAmount: 0, status: 'COMPLETED',
            surveyData: {
                landArea: 300,
                buildingArea: 150,
                landPrice: 500000,
                buildingPrice: 800000,
                marketValue: 270000000,
                nilaiTransaksiReal: 270000000,
                bphtbAmount: 0,  // Waris = exempt
                surveyorName: 'Ahmad Surveyor',
                surveyedAt: new Date(now - 30 * oneDay).toISOString(),
                date: new Date(now - 30 * oneDay).toISOString(),
                notes: 'Survey untuk warisan. Luas tanah dan bangunan sesuai PBB. Bebas BPHTB.',
                difference: 0
            },
            paymentCode: 'WARIS-001',
            createdAt: new Date(now - 35 * oneDay).toISOString(),
            updatedAt: new Date(now - 28 * oneDay).toISOString(),
            activities: [
                { timestamp: new Date(now - 35 * oneDay).toISOString(), status: 'SURVEY_NEEDED', notes: 'Survey untuk dokumentasi', user: 'System' },
                { timestamp: new Date(now - 30 * oneDay).toISOString(), status: 'PENDING_KABID_APPROVAL', notes: 'Survey done', user: 'Ahmad Surveyor' },
                { timestamp: new Date(now - 29 * oneDay).toISOString(), status: 'VERIFIED', notes: 'Approved', user: 'Kabid Penetapan' },
                { timestamp: new Date(now - 28 * oneDay).toISOString(), status: 'COMPLETED', notes: 'Complete', user: 'System' }
            ]
        },

        // COMPLETED (Survey done, Paid) - Expanded to 5 entries
        {
            id: 'sub_comp_01', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.333.333.333-3', taxpayerName: 'RINI SULASTRI', taxpayerNIK: '3201333333330003',
            taxpayerAddress: 'Jl. Kenangan No. 12, Cibinong', taxpayerPhone: '081234567333',
            objectAddress: 'Jl. Kenangan No. 12, Cibinong', landArea: 200, buildingArea: 100,
            transactionType: 'WARIS', transactionValue: 600000000, bphtbAmount: 0, status: 'COMPLETED',
            paymentCode: 'BILL-333AAA', paidAt: new Date(now - 5 * oneDay).toISOString(),
            createdAt: new Date(now - 8 * oneDay).toISOString(), updatedAt: new Date(now - 5 * oneDay).toISOString(),
            surveyData: { date: new Date(now - 6 * oneDay).toISOString(), surveyor: 'Ahmad Fauzi, ST', marketValue: 600000000, landArea: 200, buildingArea: 100, location: 'Cibinong', conclusion: 'Wajar' }
        },
        {
            id: 'sub_comp_02', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.444.444.444-4', taxpayerName: 'PT. AGUNG PODOMORO', taxpayerNIK: '3201444444440004',
            taxpayerAddress: 'Menara Cakrawala Lt. 25, Jakarta', taxpayerPhone: '021-55444444',
            objectAddress: 'Kawasan Sentul City Blok AA', landArea: 3000, buildingArea: 1200,
            transactionType: 'JUAL_BELI', transactionValue: 2000000000, bphtbAmount: 97500000, status: 'COMPLETED',
            paymentCode: 'BILL-889977', paidAt: new Date(now - 10 * oneDay).toISOString(),
            createdAt: new Date(now - 15 * oneDay).toISOString(), updatedAt: new Date(now - 10 * oneDay).toISOString()
        },
        {
            id: 'sub_comp_03', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.987.987.987-9', taxpayerName: 'SINTA DEWI', taxpayerNIK: '3201987987980009',
            taxpayerAddress: 'Jl. Mawar No. 7, Bogor Utara', taxpayerPhone: '081234567987',
            objectAddress: 'Jl. Mawar No. 7, Bogor Utara', landArea: 150, buildingArea: 90,
            transactionType: 'JUAL_BELI', transactionValue: 750000000, bphtbAmount: 35000000, status: 'COMPLETED',
            paymentCode: 'BILL-987XYZ', paidAt: new Date(now - 7 * oneDay).toISOString(),
            createdAt: new Date(now - 12 * oneDay).toISOString(), updatedAt: new Date(now - 7 * oneDay).toISOString()
        },
        {
            id: 'sub_comp_04', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.147.147.147-1', taxpayerName: 'HERMAWAN KARTAJAYA', taxpayerNIK: '3201147147140001',
            taxpayerAddress: 'Komplek Taman Yasmin, Bogor', taxpayerPhone: '081234567147',
            objectAddress: 'Komplek Taman Yasmin Blok C5', landArea: 180, buildingArea: 110,
            transactionType: 'JUAL_BELI', transactionValue: 950000000, bphtbAmount: 45000000, status: 'COMPLETED',
            paymentCode: 'BILL-147ABC', paidAt: new Date(now - 3 * oneDay).toISOString(),
            createdAt: new Date(now - 6 * oneDay).toISOString(), updatedAt: new Date(now - 3 * oneDay).toISOString()
        },
        {
            id: 'sub_comp_05', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.258.258.258-2', taxpayerName: 'INDRA KUSUMA', taxpayerNIK: '3201258258250002',
            taxpayerAddress: 'Perumahan Griya Asri, Bogor', taxpayerPhone: '081234567258',
            objectAddress: 'Perumahan Griya Asri Blok F8', landArea: 100, buildingArea: 60,
            transactionType: 'JUAL_BELI', transactionValue: 550000000, bphtbAmount: 25000000, status: 'COMPLETED',
            paymentCode: 'BILL-258DEF', paidAt: new Date(now - 14 * oneDay).toISOString(),
            createdAt: new Date(now - 20 * oneDay).toISOString(), updatedAt: new Date(now - 14 * oneDay).toISOString()
        },

        // VERIFIED (Ready to pay) - Expanded to 4 entries
        {
            id: 'sub_ver_01', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.555.555.555-5', taxpayerName: 'DR. SUTOMO HADI', taxpayerNIK: '3201555555550005',
            taxpayerAddress: 'Jl. Ir. Juanda No. 100, Bogor', taxpayerPhone: '081234567555',
            objectAddress: 'Jl. Ir. Juanda No. 100, Bogor', landArea: 300, buildingArea: 200,
            transactionType: 'JUAL_BELI', transactionValue: 1200000000, bphtbAmount: 57500000, status: 'VERIFIED',
            paymentCode: 'BILL-123456',
            createdAt: new Date(now - 5 * oneDay).toISOString(), updatedAt: new Date(now - 2 * oneDay).toISOString()
        },
        {
            id: 'sub_ver_02', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.789.789.789-7', taxpayerName: 'AISYAH RAHMAWATI', taxpayerNIK: '3201789789780007',
            taxpayerAddress: 'Perumahan Bukit Indah, Bogor', taxpayerPhone: '081234567789',
            objectAddress: 'Perumahan Bukit Indah Blok G3', landArea: 130, buildingArea: 85,
            transactionType: 'JUAL_BELI', transactionValue: 680000000, bphtbAmount: 32000000, status: 'VERIFIED',
            paymentCode: 'BILL-789GHI',
            createdAt: new Date(now - 4 * oneDay).toISOString(), updatedAt: new Date(now - 1 * oneDay).toISOString()
        },
        {
            id: 'sub_srv_03', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.123.123.123-1', taxpayerName: 'ANDI WIJAYA', taxpayerNIK: '3201123123120001',
            taxpayerAddress: 'Jl. Raya Tais', taxpayerPhone: '021-77001111',
            objectAddress: 'Jl. Raya Tais No. 45', landArea: 300, buildingArea: 150,
            transactionType: 'WARIS', transactionValue: 400000000, bphtbAmount: 0, status: 'SURVEY_NEEDED',
            paymentCode: 'BILL-951JKL',
            createdAt: new Date(now - 3 * oneDay).toISOString(), updatedAt: new Date(now - 1 * oneDay).toISOString()
        },
        {
            id: 'sub_ver_04', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.753.753.753-7', taxpayerName: 'FITRIANI OCTAVIA', taxpayerNIK: '3201753753750007',
            taxpayerAddress: 'Komplek Taman Kencana, Bogor', taxpayerPhone: '081234567753',
            objectAddress: 'Komplek Taman Kencana Blok H9', landArea: 110, buildingArea: 70,
            transactionType: 'HIBAH', transactionValue: 520000000, bphtbAmount: 23000000, status: 'VERIFIED',
            paymentCode: 'BILL-753MNO',
            createdAt: new Date(now - 6 * oneDay).toISOString(), updatedAt: new Date(now - 2 * oneDay).toISOString()
        },

        // REJECTED
        {
            id: 'sub_rej_01', notarisId: 'usr_notaris_1', notarisName: 'Budi Santoso, S.H.', nop: '32.01.666.666.666-6', taxpayerName: 'SALAH INPUT', taxpayerNIK: '0000000000000000',
            taxpayerAddress: 'Alamat Tidak Jelas', taxpayerPhone: '080000000000',
            objectAddress: 'Alamat Tidak Jelas', landArea: 50, buildingArea: 30,
            transactionType: 'JUAL_BELI', transactionValue: 100000000, bphtbAmount: 0, status: 'REJECTED',
            createdAt: new Date(now - 18 * oneDay).toISOString(), updatedAt: new Date(now - 15 * oneDay).toISOString(),
            activities: [{ timestamp: new Date(now - 15 * oneDay).toISOString(), status: 'REJECTED', notes: 'Data NOP tidak sesuai sertifikat', user: 'Seto Maheral' }]
        },
    ];

    // 5. Payments (Mock Data based on completed submissions)
    const payments = [
        { id: 'pay_01', submissionId: 'sub_comp_survey_01', amount: 20350000, status: 'PAID', paidAt: new Date(now - 5 * oneDay).toISOString(), paymentCode: 'BILL-COMP-01', method: 'Teller Bank' },
        { id: 'pay_02', submissionId: 'sub_comp_survey_03', amount: 7165000, status: 'PAID', paidAt: new Date(now - 10 * oneDay).toISOString(), paymentCode: 'BILL-COMP-03', method: 'ATM' },
        { id: 'pay_03', submissionId: 'sub_comp_survey_10', amount: 0, status: 'PAID', paidAt: new Date(now - 28 * oneDay).toISOString(), paymentCode: 'WARIS-001', method: 'Nihil (Waris)' },
        { id: 'pay_04', submissionId: 'sub_comp_01', amount: 0, status: 'PAID', paidAt: new Date(now - 5 * oneDay).toISOString(), paymentCode: 'BILL-333AAA', method: 'Nihil (Waris)' },
        { id: 'pay_05', submissionId: 'sub_comp_02', amount: 97500000, status: 'PAID', paidAt: new Date(now - 10 * oneDay).toISOString(), paymentCode: 'BILL-889977', method: 'Transfer' },
        { id: 'pay_06', submissionId: 'sub_comp_03', amount: 35000000, status: 'PAID', paidAt: new Date(now - 7 * oneDay).toISOString(), paymentCode: 'BILL-987XYZ', method: 'Virtual Account' },
        { id: 'pay_07', submissionId: 'sub_comp_04', amount: 45000000, status: 'PAID', paidAt: new Date(now - 3 * oneDay).toISOString(), paymentCode: 'BILL-147ABC', method: 'Teller Bank' },
        { id: 'pay_08', submissionId: 'sub_comp_05', amount: 25000000, status: 'PAID', paidAt: new Date(now - 14 * oneDay).toISOString(), paymentCode: 'BILL-258DEF', method: 'QRIS' }
    ];

    // Save to Storage
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    localStorage.setItem(STORAGE_KEYS.PBB_OBJECTS, JSON.stringify(pbbObjects));
    localStorage.setItem(STORAGE_KEYS.TAXPAYERS, JSON.stringify(taxpayers));
    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(submissions));
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));

    // Default Jenis Perolehan
    const jenisPerolehan = [
        { id: 'jp_1', name: 'Jual Beli', isActive: true },
        { id: 'jp_2', name: 'Hibah', isActive: true },
        { id: 'jp_3', name: 'Waris', isActive: true },
        { id: 'jp_4', name: 'Tukar Menukar', isActive: true },
        { id: 'jp_5', name: 'Lelang', isActive: true },
        { id: 'jp_6', name: 'Hibah Wasiat', isActive: true }
    ];

    // Default System Config
    const systemConfig = {
        instansiName: 'Badan Pendapatan Daerah',
        pemerintahName: 'Pemerintah Kabupaten Demi',
        dendaPersen: 2.0,
        batasBayarHari: 30,
        kepalaDinasName: 'Dr. Ir. Susanto, M.Si',
        kepalaDinasNIP: '19700101 199503 1 001'
    };

    localStorage.setItem(STORAGE_KEYS.JENIS_PEROLEHAN, JSON.stringify(jenisPerolehan));
    localStorage.setItem(STORAGE_KEYS.SYSTEM_CONFIG, JSON.stringify(systemConfig));

    localStorage.setItem('bphtb_initialized', 'true');
    console.log('Demo data initialized successfully.');
}

// Auto-create data if empty
if (!localStorage.getItem('bphtb_initialized')) {
    initializeDemoData();
}
