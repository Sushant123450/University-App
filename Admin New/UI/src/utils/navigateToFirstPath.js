export const navigateToFirstSubPath = () => {
    const menuItems = JSON.parse(localStorage.getItem("menuItems")) || [];
    for (const item of menuItems) {
        if (item.subItems && item.subItems.length > 0) {
            const firstWithPath = item.subItems.find(sub => sub.path && sub.path.trim() !== "");
            if (firstWithPath) {
                return firstWithPath.path;
            }
        }
    }
    return null;
};