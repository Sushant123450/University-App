const axios = require('axios');
require("../config/env");
const getToken = async () => {
  const url = `https://login.microsoftonline.com/${process.env.TENANT_ID}/oauth2/v2.0/token`;

  const data = new URLSearchParams();
  data.append('client_id', process.env.CLIENT_ID);
  data.append('client_secret', process.env.CLIENT_SECRET);
  data.append('scope', process.env.SCOPE);
  data.append('grant_type', process.env.GRANT_TYPE);

  try {
    const response = await axios.post(url, data.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    return response.data.access_token;
  } catch (error) {
    console.error('Error fetching token:', error.response ? error.response.data : error.message);
    throw new Error('Error fetching token');
  }
};

const fetchToken = async (req, res) => {
  try {
    const token = await getToken();
    res.json({ access_token: token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
    getToken,
    fetchToken
}


