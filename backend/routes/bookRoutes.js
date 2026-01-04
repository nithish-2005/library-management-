// filepath: backend/routes/bookroutes.js
const express = require('express');
const Book = require('../models/Book');
const router = express.Router();

// CREATE: Insert book (POST /api/books)
router.post('/', async (req, res) => {
  try {
    const { title, author, category, publishedYear, availableCopies } = req.body;
    if (!title || !author || !category || !publishedYear || availableCopies === undefined) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    if (availableCopies < 0) {
      return res.status(400).json({ error: 'Available copies cannot be negative' });
    }
    const book = new Book({ title, author, category, publishedYear, availableCopies });
    await book.save();
    res.status(201).json(book);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add book' });
  }
});

// READ: All books (GET /api/books)
router.get('/', async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch books' });
  }
});

// READ: Books by category (GET /api/books/category/:category)
router.get('/category/:category', async (req, res) => {
  try {
    const books = await Book.find({ category: req.params.category });
    if (books.length === 0) return res.status(404).json({ error: 'No books found in this category' });
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch books by category' });
  }
});

// READ: Books after year (GET /api/books/year/:year)
router.get('/year/:year', async (req, res) => {
  try {
    const books = await Book.find({ publishedYear: { $gt: parseInt(req.params.year) } });
    if (books.length === 0) return res.status(404).json({ error: 'No books found after this year' });
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch books by year' });
  }
});

// UPDATE: Increase/decrease copies (PUT /api/books/:id/copies)
router.put('/:id/copies', async (req, res) => {
  try {
    const { change } = req.body;
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    const newCopies = book.availableCopies + change;
    if (newCopies < 0) return res.status(400).json({ error: 'Cannot reduce copies below 0' });
    book.availableCopies = newCopies;
    await book.save();
    res.json(book);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update copies' });
  }
});

// UPDATE: Change category (PUT /api/books/:id/category)
router.put('/:id/category', async (req, res) => {
  try {
    const { category } = req.body;
    if (!category) return res.status(400).json({ error: 'Category is required' });
    const book = await Book.findByIdAndUpdate(req.params.id, { category }, { new: true });
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update category' });
  }
});

// DELETE: Remove book if copies = 0 (DELETE /api/books/:id)
router.delete('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    if (book.availableCopies > 0) return res.status(400).json({ error: 'Cannot delete book with available copies' });
    await Book.findByIdAndDelete(req.params.id);
    res.json({ message: 'Book deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete book' });
  }
});

module.exports = router;