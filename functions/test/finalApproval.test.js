const { isFinalReviewer1Approval, getSeparateValidatorUid, describeFinalApproval } = require('../lib/finalApproval')

const makeDoc = (status, ...history) => ({
    status,
    statusHistory: history.map(([entryStatus, actor]) => ({ status: entryStatus, actor }))
})

describe('isFinalReviewer1Approval', () => {
    test.each([
        'Disetujui oleh Reviewer 1',
        'Disetujui oleh Reviewer 1 Sekaligus Validator',
        'Disetujui oleh Super Admin (Pengganti Reviewer 1)'
    ])('%s dengan status Disetujui dianggap final', (status) => {
        expect(isFinalReviewer1Approval(makeDoc('Disetujui', ['Diajukan', 'a'], [status, 'b']))).toBe(true)
    })

    test('alur biasa tidak ikut tertangkap', () => {
        expect(isFinalReviewer1Approval(makeDoc('Diproses', ['Disetujui oleh Reviewer 1', 'b']))).toBe(false)
        expect(isFinalReviewer1Approval(makeDoc('Disetujui', ['Disetujui oleh Reviewer 1', 'b'], ['Disetujui oleh Reviewer 2', 'c']))).toBe(false)
        expect(isFinalReviewer1Approval(undefined)).toBe(false)
    })
})

test('getSeparateValidatorUid mengambil validator kalau tahapnya terpisah', () => {
    expect(getSeparateValidatorUid(makeDoc('Disetujui', ['Disetujui oleh Validator', 'v'], ['Disetujui oleh Reviewer 1', 'r']))).toBe('v')
    expect(getSeparateValidatorUid(makeDoc('Disetujui', ['Disetujui oleh Reviewer 1 Sekaligus Validator', 'r']))).toBeNull()
})

test('describeFinalApproval tidak pernah menyebut Reviewer 2', () => {
    expect(describeFinalApproval({ isBs: true, approverName: 'Ani' })).toBe('telah disetujui oleh Ani')
    expect(describeFinalApproval({ isBs: false, approverName: 'Ani', validatorName: 'Budi' })).toBe('telah divalidasi oleh Budi dan disetujui oleh Ani')
    expect(describeFinalApproval({ isBs: false, approverName: 'Ani', validatorName: null })).toBe('telah divalidasi dan disetujui oleh Ani')
})
