// services/tokenService.js

const { pool } = require('../config/database');  // Assuming you have a MySQL pool or connection setup

const storeTokens = async (userId, token, expiresAt) => {
        
    try {
        // Call the stored procedure to insert the token
        const query = 'CALL StoreToken(?, ?, ?) ';
        const result = await pool.execute(query, [userId, token, expiresAt]);
        
        return result;
    } catch (error) {
        console.error('Error in token service:', error);
        throw new Error('Error storing token in the database');
    }
};

   c



module.exports = {
    storeTokens,
    
};
