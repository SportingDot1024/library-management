const libraryModel = require('../model/users');

const libraryService = {
    async checkBookAvailability(bookTitle, membershipType) {
        const book = await libraryModel.getBook(bookTitle);
        if (!book) {
            const err = new Error(`Book ${bookTitle} not available in library`);
            err.status = 404;
            throw err;
        }

        if (membershipType === 'standard') {
            if (!book.availability || !book.availability.physical || book.availability.physical <= 0) {
                const err = new Error(`Physical copy of ${bookTitle} is not available`);
                err.status = 400;
                throw err;
            }
            return true;
        } else if (membershipType === 'premium') {
            const physicalAvailable = book.availability && book.availability.physical > 0;
            const digitalAvailable = book.availability && book.availability.digital > 0;
            if (!physicalAvailable && !digitalAvailable) {
                const err = new Error(`${bookTitle} is not available in any format`);
                err.status = 400;
                throw err;
            }
            return true;
        } else {
            const err = new Error(`Invalid membership type ${membershipType}`);
            err.status = 400;
            throw err;
        }
    },

    async reserveBook(bookTitle, readerObj) {
        await this.checkBookAvailability(bookTitle, readerObj.membershipType);

        const eligible = await libraryModel.checkMembershipEligibility(readerObj.emailId, readerObj.category);
        if (!eligible) {
            const err = new Error(`Maximum reservation limit reached for ${readerObj.category} books`);
            err.status = 400;
            throw err;
        }

        let reserved = await libraryModel.reserveBook(bookTitle, readerObj);
        if (reserved) {
            return reserved.reservationId;
        }

        if (readerObj.membershipType === 'premium') {
            const Library = require('../utilities/connection').getLibraryCollection; // note: this returns a function; we'll call getLibraryCollection below
            const getLib = require('../utilities/connection').getLibraryCollection;
            const LibraryModel = await getLib();
            if (!readerObj.reservationId) readerObj.reservationId = libraryModel.generateReservationId();

            const updated = await LibraryModel.findOneAndUpdate(
                { bookTitle, 'availability.digital': { $gt: 0 } },
                {
                    $push: { reservedList: readerObj },
                    $inc: { 'availability.reserved': 1, 'availability.digital': -1 }
                },
                { new: true }
            ).lean();

            if (updated) return readerObj.reservationId;
        }

        const err = new Error('Book reservation failed. Please try again later');
        err.status = 400;
        throw err;
    },

    async cancelReservation(bookTitle, emailId) {
        const book = await libraryModel.getBook(bookTitle);
        if (!book) {
            const err = new Error(`Book ${bookTitle} is not available`);
            err.status = 404;
            throw err;
        }

        const hasReservation = Array.isArray(book.reservedList) && book.reservedList.some(r => r.emailId === emailId);
        if (!hasReservation) {
            const err = new Error(`${emailId} has no reservation for ${bookTitle}`);
            err.status = 400;
            throw err;
        }

        const result = await libraryModel.cancelReservation(bookTitle, emailId);
        if (result) return true;

        const err = new Error('Unable to cancel reservation');
        err.status = 400;
        throw err;
    }
};

module.exports = libraryService;
