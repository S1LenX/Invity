const oracledb = require('oracledb');

// Set Oracle client to Thick mode if needed (for Oracle Instant Client)
// oracledb.initOracleClient();

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectString: process.env.DB_CONNECTION_STRING,
    poolMin: 2,
    poolMax: 10,
    poolIncrement: 2
};

async function initialize() {
    try {
        await oracledb.createPool(dbConfig);
        console.log('✅ Oracle Database connection pool created successfully');
    } catch (err) {
        console.error('❌ Error creating Oracle connection pool:', err);
        throw err;
    }
}

async function close() {
    try {
        await oracledb.getPool().close(10);
        console.log('✅ Oracle Database connection pool closed');
    } catch (err) {
        console.error('❌ Error closing Oracle connection pool:', err);
        throw err;
    }
}

async function execute(sql, binds = [], options = {}) {
    let connection;
    try {
        connection = await oracledb.getConnection();
        const result = await connection.execute(sql, binds, options);
        return result;
    } catch (err) {
        console.error('❌ Database query error:', err);
        throw err;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error('❌ Error closing connection:', err);
            }
        }
    }
}

module.exports = {
    initialize,
    close,
    execute
};