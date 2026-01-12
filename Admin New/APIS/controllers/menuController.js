// controllers/menuController.js
const { getSidebarMenu } = require('../data/Menu');

const getSidebarMenuItems = async (req, res) => {
    const { userId } = req.user;

    try {
        const items = await getSidebarMenu(userId);

        if (items && items.length > 0) {
            const itemMap = {};
            const result = [];
            items.forEach(item => {
                const menuItem = {
                    id: item.id,
                    logo: item.icon || null,
                    label: item.label,
                    path: item.path,
                    subItems: []
                };

                if (item.parentId === null) {
                    result.push(menuItem);
                } else {

                    if (itemMap[item.parentId]) {
                        itemMap[item.parentId].subItems.push(menuItem);
                    } else {
                        if (!itemMap.waiting) {
                            itemMap.waiting = [];
                        }
                        itemMap.waiting.push({ parentId: item.parentId, child: menuItem });
                    }
                }

                itemMap[item.id] = menuItem;
            });

            if (itemMap.waiting) {
                itemMap.waiting.forEach(({ parentId, child }) => {
                    if (itemMap[parentId]) {
                        itemMap[parentId].subItems.push(child);
                    }
                });
            }

            return res.status(200).json(result);

        } else {

            return res.status(404).json({ message: 'No Menu Items found.' });
        }

    } catch (error) {
        console.error('Error fetching menu items:', error.message);
        return res.status(500).json({ message: error.message });
    }
};




module.exports = { getSidebarMenuItems };