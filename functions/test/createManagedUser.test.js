// Regresi Bagian CP: password awal user baru sempat berubah jadi acak
// (commit bb1f2bc), sehingga user baru tidak bisa login dengan QWERTY123.
const mockCreateUser = jest.fn()
const mockSet = jest.fn()
let mockRequesterRole = 'Super Admin'

jest.mock('firebase-admin/app', () => ({ initializeApp: jest.fn() }))
jest.mock('firebase-admin/storage', () => ({ getStorage: jest.fn() }))
jest.mock('firebase-admin/auth', () => ({
    getAuth: () => ({
        createUser: mockCreateUser,
        deleteUser: jest.fn().mockResolvedValue(undefined),
        generatePasswordResetLink: jest.fn().mockResolvedValue('https://example.test/reset')
    })
}))
jest.mock('firebase-admin/firestore', () => ({
    getFirestore: () => ({
        collection: () => ({
            doc: (id) => ({
                get: async () => ({ exists: true, id, data: () => ({ role: mockRequesterRole }) }),
                set: mockSet
            })
        })
    })
}))
jest.mock('@google-cloud/vision', () => ({ ImageAnnotatorClient: jest.fn() }))
jest.mock('nodemailer', () => ({
    createTransport: () => ({ sendMail: jest.fn().mockResolvedValue({}) })
}))

const { createManagedUser } = require('../index')

const request = {
    auth: { uid: 'admin-1', token: {} },
    data: { nama: 'Budi', email: 'Budi@Example.com', role: 'Employee' }
}

describe('createManagedUser', () => {
    beforeEach(() => {
        mockRequesterRole = 'Super Admin'
        mockCreateUser.mockReset().mockResolvedValue({ uid: 'user-1' })
        mockSet.mockReset().mockResolvedValue(undefined)
        jest.spyOn(console, 'log').mockImplementation(() => {})
        jest.spyOn(console, 'error').mockImplementation(() => {})
    })

    test('membuat akun dengan password default QWERTY123', async () => {
        const result = await createManagedUser.run(request)

        expect(mockCreateUser).toHaveBeenCalledWith(
            expect.objectContaining({ email: 'budi@example.com', password: 'QWERTY123' })
        )
        expect(result).toEqual({ uid: 'user-1', defaultPassword: 'QWERTY123' })
    })

    test('tidak menyimpan password ke dokumen Firestore', async () => {
        await createManagedUser.run(request)

        expect(mockSet).toHaveBeenCalledTimes(1)
        expect(JSON.stringify(mockSet.mock.calls[0][0])).not.toContain('QWERTY123')
    })

    test('menolak pemanggil selain Super Admin', async () => {
        mockRequesterRole = 'Admin'

        await expect(createManagedUser.run(request)).rejects.toMatchObject({ code: 'permission-denied' })
        expect(mockCreateUser).not.toHaveBeenCalled()
    })
})
