const express = require('express');

const create = require("./model/dbsetup");
const app = express();

const { requestLogger } = require("./utilities/requestlogger");
const { errorLogger } = require("./utilities/errorlogger");
const router = require("./routes/routing");

app.use(express.json());
app.use(requestLogger);
app.use('/', router);

app.get('/setupDb', async (req, res, next) => {
    try {
        let data = await create.setupDb();
        res.send(data);
    } catch (err) {
        res.send("Error occurred during insertion of data");
    }
});

app.use(errorLogger);

if (!module.parent) {
    app.listen(3050);
}

console.log("Server listening in port 1050");

module.exports = app;
