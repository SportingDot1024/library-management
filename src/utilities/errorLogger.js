const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, '..', '..', 'ErrorLogger.txt');

function errorLogger(err) {
    try {
        const ts = new Date().toISOString();
        const stack = err && err.stack ? err.stack : JSON.stringify(err);
        const line = `--- ${ts} ---\n${stack}\n\n`;
        fs.appendFile(LOG_FILE, line, e => {
            if (e) console.error('Failed to write error log:', e);
        });
    } catch (e) {
        console.error('Error logger failed:', e);
    }
}

module.exports = { errorLogger };
