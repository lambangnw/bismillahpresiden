// REPLACEMENT FOR STORAGE.JS LINES 361-416
// Copy this entire submissions array and replace the existing one in storage.js

// Create demo submissions (12 berkas with various statuses)
const submissions = [
    // PENDING submissions for Verifikator (8 items)
    {
        id: 'sub_001',
        notarisId: 'usr_notaris_1',
        notarisName: 'Budi Santoso, S.H., M.Kn',
        nop: '32.01.123.456.001-0',
        taxpayerNIK: '3201123456780001',
        taxpayerName: 'RAHMAN HAKIM',
        taxpayerAddress: 'Jl. Raya Bogor KM 45',
        transactionType: 'JUAL_BELI',
        transactionValue: 500000000,
        npoptkp: 60000000,
        bphtbAmount: 22000000,
        uploadedDocuments: {},
        status: 'PENDING',
        paymentCode: null,
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        activities: [
            {
                timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'DRAFT',
                notes: 'Berkas dibuat',
                user: 'Budi Santoso, S.H., M.Kn'
            },
            {
                timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'PENDING',
                notes: 'Berkas diajukan untuk verifikasi',
                user: 'Budi Santoso, S.H., M.Kn'
            }
        ]
    },
    {
        id: 'sub_002',
        notarisId: 'usr_notaris_1',
        notarisName: 'Budi Santoso, S.H., M.Kn',
        nop: '32.01.234.567.002-1',
        taxpayerNIK: '3201123456780002',
        taxpayerName: 'LESTARI WULANDARI',
        taxpayerAddress: 'Jl. Veteran No. 22',
        transactionType: 'HIBAH',
        transactionValue: 400000000,
        npoptkp: 60000000,
        bphtbAmount: 17000000,
        uploadedDocuments: {},
        status: 'PENDING',
        paymentCode: null,
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        activities: [
            {
                timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'DRAFT',
                notes: 'Berkas dibuat',
                user: 'Budi Santoso, S.H., M.Kn'
            },
            {
                timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'PENDING',
                notes: 'Berkas diajukan untuk verifikasi',
                user: 'Budi Santoso, S.H., M.Kn'
            }
        ]
    },
    {
        id: 'sub_003',
        notarisId: 'usr_notaris_1',
        notarisName: 'Budi Santoso, S.H., M.Kn',
        nop: '32.01.345.678.003-2',
        taxpayerNIK: '3201123456780003',
        taxpayerName: 'BUDI SETIAWAN',
        taxpayerAddress: 'Jl. Sudirman No. 88',
        transactionType: 'JUAL_BELI',
        transactionValue: 750000000,
        npoptkp: 60000000,
        bphtbAmount: 34500000,
        uploadedDocuments: {},
        status: 'PENDING',
        paymentCode: null,
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        activities: [
            {
                timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
                status: 'DRAFT',
                notes: 'Berkas dibuat',
                user: 'Budi Santoso, S.H., M.Kn'
            },
            {
                timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                status: 'PENDING',
                notes: 'Berkas diajukan untuk verifikasi',
                user: 'Budi Santoso, S.H., M.Kn'
            }
        ]
    },
    {
        id: 'sub_004',
        notarisId: 'usr_notaris_1',
        notarisName: 'Budi Santoso, S.H., M.Kn',
        nop: '32.01.456.789.004-3',
        taxpayerNIK: '3201123456780004',
        taxpayerName: 'AYU MELATI',
        taxpayerAddress: 'Jl. Pahlawan No. 15',
        transactionType: 'TUKAR_MENUKAR',
        transactionValue: 600000000,
        npoptkp: 60000000,
        bphtbAmount: 27000000,
        uploadedDocuments: {},
        status: 'PENDING',
        paymentCode: null,
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        activities: [
            {
                timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
                status: 'PENDING',
                notes: 'Berkas diajukan',
                user: 'Budi Santoso, S.H., M.Kn'
            }
        ]
    },
    {
        id: 'sub_005',
        notarisId: 'usr_notaris_1',
        notarisName: 'Budi Santoso, S.H., M.Kn',
        nop: '32.01.567.890.005-4',
        taxpayerNIK: '3201123456780005',
        taxpayerName: 'WIDODO SUSANTO',
        taxpayerAddress: 'Jl. Merdeka No. 77',
        transactionType: 'JUAL_BELI',
        transactionValue: 1200000000,
        npoptkp: 60000000,
        bphtbAmount: 57000000,
        uploadedDocuments: {},
        status: 'PENDING',
        paymentCode: null,
        createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        activities: [
            {
                timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
                status: 'PENDING',
                notes: 'Berkas diajukan',
                user: 'Budi Santoso, S.H., M.Kn'
            }
        ]
    },
    {
        id: 'sub_006',
        notarisId: 'usr_notaris_1',
        notarisName: 'Budi Santoso, S.H., M.Kn',
        nop: '32.01.678.901.006-5',
        taxpayerNIK: '3201123456780006',
        taxpayerName: 'DEWI KUSUMA',
        taxpayerAddress: 'Jl. Kartini No. 33',
        transactionType: 'HIBAH',
        transactionValue: 350000000,
        npoptkp: 60000000,
        bphtbAmount: 14500000,
        uploadedDocuments: {},
        status: 'PENDING',
        paymentCode: null,
        createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
        activities: [
            {
                timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
                status: 'PENDING',
                notes: 'Berkas diajukan',
                user: 'Budi Santoso, S.H., M.Kn'
            }
        ]
    },
    {
        id: 'sub_007',
        notarisId: 'usr_notaris_1',
        notarisName: 'Budi Santoso, S.H., M.Kn',
        nop: '32.01.789.012.007-6',
        taxpayerNIK: '3201123456780007',
        taxpayerName: 'AHMAD FIRDAUS',
        taxpayerAddress: 'Jl. Diponegoro No. 44',
        transactionType: 'WARIS',
        transactionValue: 500000000,
        npoptkp: 60000000,
        bphtbAmount: 0,
        uploadedDocuments: {},
        status: 'PENDING',
        paymentCode: null,
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        activities: [
            {
                timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
                status: 'PENDING',
                notes: 'Berkas diajukan (Waris - Bebas Pajak)',
                user: 'Budi Santoso, S.H., M.Kn'
            }
        ]
    },
    {
        id: 'sub_008',
        notarisId: 'usr_notaris_1',
        notarisName: 'Budi Santoso, S.H., M.Kn',
        nop: '32.01.890.123.008-7',
        taxpayerNIK: '3201123456780008',
        taxpayerName: 'SINTA MAHARANI',
        taxpayerAddress: 'Jl. Gatot Subroto No. 99',
        transactionType: 'JUAL_BELI',
        transactionValue: 850000000,
        npoptkp: 60000000,
        bphtbAmount: 39500000,
        uploadedDocuments: {},
        status: 'PENDING',
        paymentCode: null,
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        activities: [
            {
                timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
                status: 'PENDING',
                notes: 'Berkas diajukan',
                user: 'Budi Santoso, S.H., M.Kn'
            }
        ]
    },
    // DRAFT status (2 items)
    {
        id: 'sub_009',
        notarisId: 'usr_notaris_1',
        notarisName: 'Budi Santoso, S.H., M.Kn',
        nop: '32.01.901.234.009-8',
        taxpayerNIK: '3201123456780009',
        taxpayerName: 'TOMMY HARTONO',
        taxpayerAddress: 'Jl. Asia Afrika No. 12',
        transactionType: 'JUAL_BELI',
        transactionValue: 450000000,
        npoptkp: 60000000,
        bphtbAmount: 19500000,
        uploadedDocuments: {},
        status: 'DRAFT',
        paymentCode: null,
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        activities: [
            {
                timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
                status: 'DRAFT',
                notes: 'Berkas dibuat, belum diajukan',
                user: 'Budi Santoso, S.H., M.Kn'
            }
        ]
    },
    {
        id: 'sub_010',
        notarisId: 'usr_notaris_1',
        notarisName: 'Budi Santoso, S.H., M.Kn',
        nop: '32.01.012.345.010-9',
        taxpayerNIK: '3201123456780010',
        taxpayerName: 'RATNA SARI',
        taxpayerAddress: 'Jl. Ahmad Yani No. 66',
        transactionType: 'HIBAH',
        transactionValue: 300000000,
        npoptkp: 60000000,
        bphtbAmount: 12000000,
        uploadedDocuments: {},
        status: 'DRAFT',
        paymentCode: null,
        createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        activities: [
            {
                timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
                status: 'DRAFT',
                notes: 'Berkas dibuat',
                user: 'Budi Santoso, S.H., M.Kn'
            }
        ]
    },
    // VERIFIED status (1 item)
    {
        id: 'sub_011',
        notarisId: 'usr_notaris_1',
        notarisName: 'Budi Santoso, S.H., M.Kn',
        nop: '32.01.123.456.011-0',
        taxpayerNIK: '3201123456780011',
        taxpayerName: 'JOKO SUSILO',
        taxpayerAddress: 'Jl. Pemuda No. 18',
        transactionType: 'JUAL_BELI',
        transactionValue: 550000000,
        npoptkp: 60000000,
        bphtbAmount: 24500000,
        uploadedDocuments: {},
        status: 'VERIFIED',
        paymentCode: '8808123456789012',
        paymentDueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        activities: [
            {
                timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'DRAFT',
                notes: 'Berkas dibuat',
                user: 'Budi Santoso, S.H., M.Kn'
            },
            {
                timestamp: new Date(Date.now() - 4.5 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'PENDING',
                notes: 'Berkas diajukan',
                user: 'Budi Santoso, S.H., M.Kn'
            },
            {
                timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'VERIFIED',
                notes: 'Berkas diverifikasi, kode bayar diterbitkan',
                user: 'Seto Maheral, SE, M.Si'
            }
        ]
    },
    // SURVEY_NEEDED status (1 item)
    {
        id: 'sub_012',
        notarisId: 'usr_notaris_1',
        notarisName: 'Budi Santoso, S.H., M.Kn',
        nop: '32.01.234.567.012-1',
        taxpayerNIK: '3201123456780012',
        taxpayerName: 'LINDA WIJAYA',
        taxpayerAddress: 'Jl. Kebon Jeruk No. 55',
        transactionType: 'JUAL_BELI',
        transactionValue: 2500000000,
        npoptkp: 60000000,
        bphtbAmount: 122000000,
        uploadedDocuments: {},
        status: 'SURVEY_NEEDED',
        paymentCode: null,
        createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        activities: [
            {
                timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'DRAFT',
                notes: 'Berkas dibuat',
                user: 'Budi Santoso, S.H., M.Kn'
            },
            {
                timestamp: new Date(Date.now() - 5.5 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'PENDING',
                notes: 'Berkas diajukan',
                user: 'Budi Santoso, S.H., M.Kn'
            },
            {
                timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'SURVEY_NEEDED',
                notes: 'Nilai transaksi tinggi, perlu survey lapangan',
                user: 'Seto Maheral, SE, M.Si'
            }
        ]
    }
];
