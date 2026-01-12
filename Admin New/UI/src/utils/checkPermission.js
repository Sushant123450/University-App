export const hasPermission = (permissions, actionId) => {
  const isValid = Array.isArray(permissions) && permissions.includes(actionId);

  if (!isValid) {
    return false;
  }
  return true;
};
