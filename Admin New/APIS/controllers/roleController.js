const { getAllActiveRoles } = require('../data/Role');

const getActiveRoles = async (req, res) => {

  const {permissions} = req.user;
  
  try { 
    
          
     
    if (permissions.includes('view_role')) {
       
       
      const roles = await getAllActiveRoles();
     
      
      if (roles && roles.length > 0) {
        return res.status(200).json(roles);
      } else {
        return res.status(404).json({ message: 'No roles found.' });
      }
    }
    else {
     
      
      return res.status(403).json({ message: 'Access denied: Insufficient permissions.' });
    }
  } catch (error) {
    console.error('Error fetching roles:', error.message);
    return res.status(500).json({ message: error.message });
  }
};


module.exports = { getActiveRoles };
