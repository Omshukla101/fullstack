const User = require('../models/userModel');

/**
 * Normalizes and validates user fields from the request body.
 * Accepts either `username` (frontend form) or `name` (REST clients).
 */
const parseUserPayload = (body = {}) => {
    const rawUsername = body.username ?? body.name;
    const username = typeof rawUsername === 'string' ? rawUsername.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = body.phone !== undefined && body.phone !== null
        ? String(body.phone).trim()
        : '';

    if (!username || !email || !phone) {
        return null;
    }

    return { username, email, phone };
};

/**
 * Parses and validates a positive integer route ID parameter.
 */
const parseUserId = (rawId) => {
    const id = Number(rawId);
    return Number.isInteger(id) && id > 0 ? id : null;
};

/**
 * Maps Sequelize and unexpected errors to consistent JSON responses.
 */
const handleControllerError = (res, err, fallbackMessage) => {
    if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({
            message: 'A user with this email already exists'
        });
    }

    if (err.name === 'SequelizeValidationError') {
        return res.status(400).json({
            message: err.errors?.[0]?.message || 'Invalid user data'
        });
    }

    return res.status(500).json({
        message: fallbackMessage,
        error: err.message
    });
};

/**
 * POST /users - Inserts a new user into the database.
 */
const createUser = async (req, res) => {
    try {
        const payload = parseUserPayload(req.body);
        if (!payload) {
            return res.status(400).json({
                message: 'Username, email, and phone are required'
            });
        }

        const newUser = await User.create(payload);

        return res.status(201).json({
            message: 'User created successfully',
            data: newUser
        });
    } catch (err) {
        return handleControllerError(res, err, 'Error creating user');
    }
};

/**
 * GET /users - Retrieves all users from the database.
 */
const getUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            order: [['id', 'ASC']]
        });

        return res.status(200).json({
            message: 'Users fetched successfully',
            data: users
        });
    } catch (err) {
        return handleControllerError(res, err, 'Error fetching users');
    }
};

/**
 * DELETE /users/:id - Deletes a user by ID.
 */
const deleteUser = async (req, res) => {
    try {
        const id = parseUserId(req.params.id);
        if (!id) {
            return res.status(400).json({
                message: 'Please provide a valid user ID'
            });
        }

        const deletedCount = await User.destroy({ where: { id } });
        if (deletedCount === 0) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        return res.status(200).json({
            message: 'User deleted successfully'
        });
    } catch (err) {
        return handleControllerError(res, err, 'Error deleting user');
    }
};

/**
 * PUT /users/:id - Updates an existing user by ID.
 */
const updateUser = async (req, res) => {
    try {
        const id = parseUserId(req.params.id);
        if (!id) {
            return res.status(400).json({
                message: 'Please provide a valid user ID'
            });
        }

        const payload = parseUserPayload(req.body);
        if (!payload) {
            return res.status(400).json({
                message: 'Username, email, and phone are required'
            });
        }

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        await user.update(payload);

        return res.status(200).json({
            message: 'User updated successfully',
            data: user
        });
    } catch (err) {
        return handleControllerError(res, err, 'Error updating user');
    }
};

module.exports = {
    createUser,
    getUsers,
    deleteUser,
    updateUser
};
