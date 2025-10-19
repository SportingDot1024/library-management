const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, '..', '..', 'RequestLogger.txt');

function pad2(n) { return n < 10 ? '0'+n : n; }

function formatTimestamp(date = new Date()) {
    return `${date.getFullYear()}-${pad2(date.getMonth()+1)}-${pad2(date.getDate())} ` +
        `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

function requestLogger(req, res, next) {
    try {
        const line = `[${formatTimestamp()}] ${req.method} ${req.originalUrl}\n`;
        fs.appendFile(LOG_FILE, line, err => {
            if (err) {
                console.error('Failed to write request log:', err);
            }
        });
    } catch (e) {
        console.error('Request logger failure:', e);
    }
    next();
}

module.exports = { requestLogger };
