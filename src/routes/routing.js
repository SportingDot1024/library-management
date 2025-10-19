const express = require('express');
const router = express.Router();

const Reader = require('../model/reader');
const libraryService = require('../service/users');
const { getLibraryCollection } = require('../utilities/connection');
const { validateReader, validateBook } = require('../utilities/validator');



// ✅ GET all books
router.get('/books', async (req, res, next) => {
    try {
        const Library = await getLibraryCollection();
        const books = await Library.find().lean();
        res.status(200).json(books);
    } catch (err) {
        next(err);
    }
});

// ✅ GET a single book by title
router.get('/books/:bookTitle', async (req, res, next) => {
    try {
        const Library = await getLibraryCollection();
        const book = await Library.findOne({ bookTitle: req.params.bookTitle }).lean();
        if (!book) {
            const error = new Error(`Book ${req.params.bookTitle} not found`);
            error.status = 404;
            throw error;
        }
        res.status(200).json(book);
    } catch (err) {
        next(err);
    }
});

// ✅ POST - Add a new book
router.post('/books', async (req, res, next) => {
    try {
        validateBook(req.body); // validate request body
        const Library = await getLibraryCollection();
        const newBook = new Library(req.body);
        await newBook.save();
        res.status(201).json({ message: 'Book added successfully', book: newBook });
    } catch (err) {
        if (err.name === 'ValidationError') err.status = 400;
        next(err);
    }
});

// ✅ PUT - Update an existing book
router.put('/books/:bookTitle', async (req, res, next) => {
    try {
        validateBook({ ...req.body, bookTitle: req.params.bookTitle });
        const Library = await getLibraryCollection();
        const updated = await Library.findOneAndUpdate(
            { bookTitle: req.params.bookTitle },
            { $set: req.body },
            { new: true, runValidators: true }
        ).lean();

        if (!updated) {
            const error = new Error(`Book ${req.params.bookTitle} not found`);
            error.status = 404;
            throw error;
        }

        res.status(200).json({ message: 'Book updated successfully', book: updated });
    } catch (err) {
        if (err.name === 'ValidationError') err.status = 400;
        next(err);
    }
});

// ✅ DELETE - Remove a book
router.delete('/books/:bookTitle', async (req, res, next) => {
    try {
        const Library = await getLibraryCollection();
        const deleted = await Library.findOneAndDelete({ bookTitle: req.params.bookTitle }).lean();
        if (!deleted) {
            const error = new Error(`Book ${req.params.bookTitle} not found`);
            error.status = 404;
            throw error;
        }
        res.status(200).json({ message: 'Book deleted successfully', book: deleted });
    } catch (err) {
        next(err);
    }
});

// ✅ Reserve a book
router.post('/reserve/:bookTitle', async (req, res, next) => {
    const bookTitle = req.params.bookTitle;
    try {
        validateReader(req.body);
        const readerObj = new Reader(req.body);
        const reservationId = await libraryService.reserveBook(bookTitle, readerObj);
        res.status(201).json({
            message: `Book reservation successful. Your reservation id is ${reservationId}`,
        });
    } catch (err) {
        next(err);
    }
});

// ✅ Cancel a reservation
router.delete('/cancel/:bookTitle/:emailId', async (req, res, next) => {
    const { bookTitle, emailId } = req.params;
    try {
        await libraryService.cancelReservation(bookTitle, emailId);
        res.status(200).json({ message: 'Book reservation cancelled successfully' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
