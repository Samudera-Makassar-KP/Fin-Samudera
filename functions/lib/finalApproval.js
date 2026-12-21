// Bagian CQ: pengajuan Direktur boleh tanpa Reviewer 2, sehingga persetujuan
// Reviewer 1 (atau Super Admin penggantinya) langsung membuat status "Disetujui".
const FINAL_REVIEWER1_STATUSES = [
    "Disetujui oleh Reviewer 1",
    "Disetujui oleh Reviewer 1 Sekaligus Validator",
    "Disetujui oleh Super Admin (Pengganti Reviewer 1)"
];

const VALIDATOR_STATUSES = [
    "Disetujui oleh Validator",
    "Disetujui oleh Super Admin (Pengganti Validator)"
];

const isFinalReviewer1Approval = (data) => {
    const history = data?.statusHistory || [];
    return data?.status === "Disetujui"
        && FINAL_REVIEWER1_STATUSES.includes(history[history.length - 1]?.status);
};

// UID yang memvalidasi, atau null kalau tidak ada tahap validasi terpisah
// (BS, atau Reviewer 1 yang sekaligus Validator).
const getSeparateValidatorUid = (data) =>
    (data?.statusHistory || []).find((entry) => VALIDATOR_STATUSES.includes(entry.status))?.actor || null;

const describeFinalApproval = ({ isBs, approverName, validatorName }) => {
    if (isBs) return `telah disetujui oleh ${approverName}`;
    if (!validatorName || validatorName === approverName) {
        return `telah divalidasi dan disetujui oleh ${approverName}`;
    }
    return `telah divalidasi oleh ${validatorName} dan disetujui oleh ${approverName}`;
};

module.exports = { isFinalReviewer1Approval, getSeparateValidatorUid, describeFinalApproval };
