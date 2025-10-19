const ALLOWED_CATEGORIES = ["Fiction", "Non-Fiction", "Science"];
const ALLOWED_MEMBERSHIPS = ["standard", "premium"];

function validateReader(data) {
    const { name, emailId, phoneNumber, category, membershipType } = data;

    if (!name || typeof name !== "string" || name.trim().length === 0) {
        const err = new Error("Reader name is required");
        err.status = 400;
        throw err;
    }

    if (!emailId || !validateEmail(emailId)) {
        const err = new Error("Valid emailId is required");
        err.status = 400;
        throw err;
    }

    if (!phoneNumber || !validatePhoneNumber(phoneNumber)) {
        const err = new Error("Valid 10-digit phoneNumber is required");
        err.status = 400;
        throw err;
    }

    if (!category || !ALLOWED_CATEGORIES.includes(category)) {
        const err = new Error(
            `Invalid category. Allowed values: ${ALLOWED_CATEGORIES.join(", ")}`
        );
        err.status = 400;
        throw err;
    }

    if (!membershipType || !ALLOWED_MEMBERSHIPS.includes(membershipType)) {
        const err = new Error(
            `Invalid membershipType. Allowed values: ${ALLOWED_MEMBERSHIPS.join(", ")}`
        );
        err.status = 400;
        throw err;
    }

    return true;
}

function validateBook(data) {
    const { bookTitle, author, category, availability } = data;

    if (!bookTitle || typeof bookTitle !== "string" || bookTitle.trim().length === 0) {
        const err = new Error("Book title is required");
        err.status = 400;
        throw err;
    }

    if (!author || typeof author !== "string" || author.trim().length === 0) {
        const err = new Error("Author name is required");
        err.status = 400;
        throw err;
    }

    if (!category || !ALLOWED_CATEGORIES.includes(category)) {
        const err = new Error(
            `Invalid category. Allowed values: ${ALLOWED_CATEGORIES.join(", ")}`
        );
        err.status = 400;
        throw err;
    }

    if (!availability || typeof availability !== "object") {
        const err = new Error("Availability object is required");
        err.status = 400;
        throw err;
    }

    const { physical, digital } = availability;
    if (
        typeof physical !== "number" ||
        physical < 0 ||
        typeof digital !== "number" ||
        digital < 0
    ) {
        const err = new Error(
            "Availability must include non-negative numeric physical and digital counts"
        );
        err.status = 400;
        throw err;
    }

    return true;
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhoneNumber(phone) {
    return /^[0-9]{10}$/.test(phone);
}

module.exports = {
    validateReader,
    validateBook,
    validateEmail,
    validatePhoneNumber,
};
