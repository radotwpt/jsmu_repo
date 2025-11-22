const db = require('../config/db');

// @desc    Create a post
// @route   POST /api/posts
// @access  Private (Super Admin)
const createPost = async (req, res) => {
    const { project_id, name } = req.body;

    if (!project_id || !name) {
        return res.status(400).json({ message: 'Project ID and name are required.' });
    }

    try {
        const newPost = {
            project_id,
            name,
            created_at: new Date(),
            updated_at: new Date(),
        };

        const [result] = await db.query('INSERT INTO posts SET ?', newPost);
        res.status(201).json({
            message: 'Post created successfully',
            postId: result.insertId
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Get all posts for a specific project
// @route   GET /api/projects/:projectId/posts
// @access  Private (Authenticated Users)
const getPostsForProject = async (req, res) => {
    try {
        const [posts] = await db.query('SELECT * FROM posts WHERE project_id = ? ORDER BY name ASC', [req.params.projectId]);
        res.json(posts);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Update a post
// @route   PUT /api/posts/:id
// @access  Private (Super Admin)
const updatePost = async (req, res) => {
    const { name } = req.body;

    if (!name) {
        return res.status(400).json({ message: 'Name is required.' });
    }

    try {
        const [posts] = await db.query('SELECT id FROM posts WHERE id = ?', [req.params.id]);
        if (posts.length === 0) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const updatedPost = {
            name,
            updated_at: new Date(),
        };

        await db.query('UPDATE posts SET ? WHERE id = ?', [updatedPost, req.params.id]);
        res.json({ message: 'Post updated successfully' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private (Super Admin)
const deletePost = async (req, res) => {
    try {
        const [posts] = await db.query('SELECT id FROM posts WHERE id = ?', [req.params.id]);
        if (posts.length === 0) {
            return res.status(404).json({ message: 'Post not found' });
        }

        await db.query('DELETE FROM posts WHERE id = ?', [req.params.id]);
        res.json({ message: 'Post deleted successfully' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

module.exports = {
    createPost,
    getPostsForProject,
    updatePost,
    deletePost
};
