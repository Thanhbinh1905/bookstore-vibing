var express = require('express');
var router = express.Router();
var booksController = require('../controllers/booksController');
var auth = require('../middleware/auth');

// GET Books page
router.get('/', booksController.all_books);

// GET a book by ID
router.get('/book_details/:id', booksController.book_details);

// GET books by searching book's title
router.get('/book_search_title/:search_title', booksController.search_book_title);

router.post('/', auth.requireAdmin, auth.requirePermission('products.create'), booksController.add_book);

router.put('/:id', auth.requireAdmin, auth.requirePermission('products.update'), booksController.modify_book);

router.delete('/:id', auth.requireAdmin, auth.requirePermission('products.delete'), booksController.delete_book);


module.exports = router;
