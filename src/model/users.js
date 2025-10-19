const { getLibraryCollection } = require('../utilities/connection');

const libraryModel = {
    generateReservationId() {
        const ts = Date.now();
        const rand = Math.floor(100 + Math.random() * 900); // 3 digits
        return `R${ts}${rand}`;
    },

    async getBook(bookTitle) {
        const Library = await getLibraryCollection();
        const book = await Library.findOne({ bookTitle }).lean();
        return book || null;
    },


    async checkMembershipEligibility(emailId, category) {
        const Library = await getLibraryCollection();

        const pipeline = [
            { $match: { category } },
            { $project: { reservedList: 1 } },
            { $unwind: '$reservedList' },
            { $match: { 'reservedList.emailId': emailId } },
            { $count: 'c' }
        ];
        const res = await Library.aggregate(pipeline);
        const count = (res[0] && res[0].c) ? res[0].c : 0;
        return count < 3;
    },


    async reserveBook(bookTitle, readerObj) {
        const Library = await getLibraryCollection();

        readerObj.reservationId = this.generateReservationId();

        const update = {
            $push: { reservedList: readerObj },
            $inc: { 'availability.reserved': 1, 'availability.physical': -1 }
        };

        const options = { new: true };
        const updated = await Library.findOneAndUpdate(
            { bookTitle, 'availability.physical': { $gt: 0 } },
            update,
            options
        ).lean();

        if (updated) return readerObj;
        else return null;
    },

    async cancelReservation(bookTitle, emailId) {
        const Library = await getLibraryCollection();

        const book = await Library.findOne({ bookTitle });
        if (!book) return null;

        const exists = book.reservedList.some(r => r.emailId === emailId);
        if (!exists) return null;

        const update = {
            $pull: { reservedList: { emailId } },
            $inc: { 'availability.reserved': -1, 'availability.physical': 1 }
        };

        const res = await Library.findOneAndUpdate({ bookTitle }, update, { new: true }).lean();
        if (res) return true;
        return null;
    }
};

module.exports = libraryModel;
