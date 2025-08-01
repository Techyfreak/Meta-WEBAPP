const { Client } = require('pg'); 

const db = new Client({
    host: 'bdzdabx0dmdtzv8kflsb-postgresql.services.clever-cloud.com',
    database: 'bdzdabx0dmdtzv8kflsb',
    user: 'ubowrzjvt5q0e5mlpaqa',
    password: 'xGhaC0Z5o7OP86KA8rElmEzw8swABY',
    port: 50013 
});

db.connect((err) => {
    if (!err) {
        console.log('PostgreSQL is connected');
    } else {
        console.error('PostgreSQL failed to connect');
        console.error(err);
    }
});

module.exports = db;