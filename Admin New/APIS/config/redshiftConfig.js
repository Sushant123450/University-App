const { Client } = require("pg");
require('../config/env')

const getRedshiftClient = () => {
    return new Client({
        host: process.env.REDSHIFT_HOST,
        port: process.env.REDSHIFT_PORT,
        database: process.env.REDSHIFT_DB,
        user: process.env.REDSHIFT_USER,
        password: process.env.REDSHIFT_PASSWORD,
    });
};

module.exports = { getRedshiftClient};
