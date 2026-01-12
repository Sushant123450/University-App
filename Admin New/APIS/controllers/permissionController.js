const { GetPermissions } = require('../data/Permission');


const getPermissions = async (req, res) => {
    const { userId } = req.user;
    const path = req.query.path;

    try {
        const items = await GetPermissions(userId, path);
        if (items && items.length > 0) {
            const actionIds = items.map(action => action.actionId);
            return res.status(200).json(actionIds);
        } else {
            return res.status(200).json([]);
        }

    } catch (error) {
        console.error('Error fetching permissions:', error.message);
        return res.status(500).json({ message: error.message });
    }
};




module.exports = { getPermissions };