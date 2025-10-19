const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema({
    physical: { type: Number, min: 0, required: true },
    digital: { type: Number, min: 0, required: true },
    reserved: { type: Number, min: 0, default: 0 }
}, { _id: false });

const readerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    emailId: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    category: { type: String, enum: ['Fiction', 'Non-Fiction', 'Science'], required: true },
    membershipType: { type: String, enum: ['standard', 'premium'], required: true },
    reservationId: { type: String }
}, { _id: false });

const LibrarySchema = new mongoose.Schema({
    bookTitle: { type: String, required: true, unique: true },
    author: { type: String, required: true },
    category: { type: String, enum: ['Fiction', 'Non-Fiction', 'Science'], required: true },
    availability: { type: availabilitySchema, required: true },
    reservedList: { type: [readerSchema], default: [] }
});

async function setupDb() {
    const { getLibraryCollection } = require('../utilities/connection');
    const Library = await getLibraryCollection();

    await Library.deleteMany({});

    const books = [
            {
                "bookTitle": "The Great Gatsby",
                "author": "F. Scott Fitzgerald",
                "category": "Fiction",
                "availability": {
                    "physical": 2,
                    "digital": 3,
                    "reserved": 1
                },
                "reservedList": [
                    {
                        "name": "John Doe",
                        "emailId": "john.doe@email.com",
                        "phoneNumber": "9876543210",
                        "category": "Fiction",
                        "membershipType": "premium",
                        "reservationId": "R1739911101001"
                    }
                ]
            },
            {
                "bookTitle": "Sapiens: A Brief History of Humankind",
                "author": "Yuval Noah Harari",
                "category": "Non-Fiction",
                "availability": {
                    "physical": 1,
                    "digital": 2,
                    "reserved": 1
                },
                "reservedList": [
                    {
                        "name": "Alice Johnson",
                        "emailId": "alice.johnson@email.com",
                        "phoneNumber": "9876501234",
                        "category": "Non-Fiction",
                        "membershipType": "standard",
                        "reservationId": "R1739911202002"
                    }
                ]
            },
            {
                "bookTitle": "A Brief History of Time",
                "author": "Stephen Hawking",
                "category": "Science",
                "availability": {
                    "physical": 2,
                    "digital": 1,
                    "reserved": 0
                },
                "reservedList": []
            },
            {
                "bookTitle": "To Kill a Mockingbird",
                "author": "Harper Lee",
                "category": "Fiction",
                "availability": {
                    "physical": 3,
                    "digital": 1,
                    "reserved": 2
                },
                "reservedList": [
                    {
                        "name": "Emma Watson",
                        "emailId": "emma.watson@email.com",
                        "phoneNumber": "9999911111",
                        "category": "Fiction",
                        "membershipType": "standard",
                        "reservationId": "R1739911303003"
                    },
                    {
                        "name": "Daniel Brown",
                        "emailId": "daniel.brown@email.com",
                        "phoneNumber": "9999912222",
                        "category": "Fiction",
                        "membershipType": "premium",
                        "reservationId": "R1739911404004"
                    }
                ]
            },
            {
                "bookTitle": "The Selfish Gene",
                "author": "Richard Dawkins",
                "category": "Science",
                "availability": {
                    "physical": 2,
                    "digital": 2,
                    "reserved": 0
                },
                "reservedList": []
            }
        ]
    ;
    await Library.insertMany(books);

    return "Database setup complete with sample books and users.";
}

module.exports = { LibrarySchema, setupDb };
