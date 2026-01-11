import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const migrateOrgIds = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const users = await User.find({});
        console.log(`Found ${users.length} users to check.`);

        for (const user of users) {
            let updated = false;
            if (!user.orgId) {
                // Determine next ID based on current pattern
                const lastWithOrg = await User.findOne({ orgId: { $regex: /^org\d+$/ } }).sort({ orgId: -1 });
                let nextNum = 1;
                if (lastWithOrg && lastWithOrg.orgId) {
                    nextNum = parseInt(lastWithOrg.orgId.replace('org', ''), 10) + 1;
                }
                user.orgId = 'org' + nextNum.toString().padStart(5, '0');
                updated = true;
            } else if (!user.orgId.startsWith('org')) {
                // Fix old numeric-only IDs
                user.orgId = 'org' + user.orgId.padStart(5, '0');
                updated = true;
            }

            if (updated) {
                await user.save({ validateBeforeSave: false });
                console.log(`Updated orgId to ${user.orgId} for ${user.email}`);
            }
        }

        console.log('Migration completed.');
    } catch (error) {
        console.error(error);
    } finally {
        await mongoose.disconnect();
    }
};

migrateOrgIds();
