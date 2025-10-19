const mongoose = require('mongoose');
const { LibrarySchema } = require('../model/dbsetup');

let connected = false;
let LibraryModel = null;

async function connectIfNeeded() {
    if (connected && mongoose.connection.readyState === 1) return;

    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/library';

    try {
        await mongoose.connect(uri);
        connected = true;
    } catch (err) {
        const error = new Error('Could not connect to Database');
        error.status = 500;
        throw error;
    }
}

async function getLibraryCollection() {
    await connectIfNeeded();
    if (!LibraryModel) {
        LibraryModel = mongoose.models.Library || mongoose.model('Library', LibrarySchema);
    }
    return LibraryModel;
}

module.exports = { getLibraryCollection, connectIfNeeded };
