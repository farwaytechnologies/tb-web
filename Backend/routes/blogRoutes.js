const { content } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const {
  createBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
  deleteBlog
} = require('../controllers/blogController');

// Routes
router.post('/', content('author'), createBlog);         // Create blog
router.get('/', getAllBlogs);         // Get all blogs
router.get('/:id', getBlogById);      // Get single blog
router.put('/:id', content('author'), updateBlog);       // ✅ Update blog
router.delete('/:id', content('author'), deleteBlog);    // Delete blog

module.exports = router;
