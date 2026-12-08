import bcrypt from 'bcrypt';
import {createUser} from '../models/users.js';
import { body, validationResult } from 'express-validator';

const registrationValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Name field cannot be empty')
        .isLength({ max: 100 })
        .withMessage('Name cannot exceed 100 characters'),

    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email field cannot be empty')
        .isEmail()
        .withMessage('Please provide a valid email address')
        .isLength({ max: 100 })
        .withMessage('Email cannot exceed 100 characters')
        .normalizeEmail(),

    body('password')
        .notEmpty()
        .withMessage('Password field cannot be empty')
        .isLength({ min: 5, max: 128 })
        .withMessage('Password must be between 8 and 128 characters'),

    /*body('confirmPassword')
        .notEmpty()
        .withMessage('Please confirm your password')
        .custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error('Passwords do not match');
            }
            return true;
        }),

    body('role_id')
        .notEmpty()
        .withMessage('Please select a role')
        .isInt({ min: 1 })
        .withMessage('Invalid role selected')
        .toInt()
    */
];

const showUserRegistrationForm = (req, res) => {
    const templateView = 'register';
    const title = 'USER REGISTRATION FORM';
    res.render(templateView, {title});
}

const processUserRegistrationForm = async (req, res) => {
    const {name, email, password } = req.body;
    const result = validationResult(req);

    if (!result.isEmpty()){
        result.array().forEach((error) => {
            req.flash('error', error.msg);
        });
        return res.redirect('/register');
    };

    const saltRounds = 10
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const newUser = await createUser(name, email, passwordHash)
    req.flash('success', `user with id ${newUser} successfully created`)

    res.redirect('/');
};

export {showUserRegistrationForm, processUserRegistrationForm, registrationValidation}