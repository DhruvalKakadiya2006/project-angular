const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
};

// @desc    Register user
// @route   POST /api/auth/register
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({ name, email, password });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                businessName: user.businessName,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user profile/settings
// @route   PUT /api/auth/me
const updateMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const { name, businessName, businessAddress, businessPhone, businessEmail, invoicePrefix, taxRate, currency } = req.body;

        if (name) user.name = name;
        if (businessName !== undefined) user.businessName = businessName;
        if (businessAddress !== undefined) user.businessAddress = businessAddress;
        if (businessPhone !== undefined) user.businessPhone = businessPhone;
        if (businessEmail !== undefined) user.businessEmail = businessEmail;
        if (invoicePrefix !== undefined) user.invoicePrefix = invoicePrefix;
        if (taxRate !== undefined) user.taxRate = taxRate;
        if (currency !== undefined) user.currency = currency;

        const updated = await user.save();
        res.json({ ...updated.toObject(), password: undefined });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { register, login, getMe, updateMe };
