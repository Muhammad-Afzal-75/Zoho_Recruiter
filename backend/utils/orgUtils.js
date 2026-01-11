import User from '../models/User.js';

export const getNextOrgId = async () => {
    const lastUser = await User.findOne({ orgId: { $regex: /^org\d+$/ } }).sort({ orgId: -1 });
    if (!lastUser || !lastUser.orgId) {
        return 'org00001';
    }
    // Extract numerical part after 'org'
    const lastIdNum = parseInt(lastUser.orgId.replace('org', ''), 10);
    return 'org' + (lastIdNum + 1).toString().padStart(5, '0');
};
