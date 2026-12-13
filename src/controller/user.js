import bcrypt from 'bcrypt';
import {createUser, authenticateUser, getAllUsers} from '../models/users.js';
import { getProjectsUserVolunteeredFor } from '../models/volunteers.js';
import { body, validationResult } from 'express-validator';
const NODE_ENV = process.env.NODE_ENV?.toLocaleLowerCase() || 'production';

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
        .withMessage('Password must be between 8 and 128 characters')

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

const loginValidation = [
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
        .withMessage('Password must be between 8 and 128 characters')
]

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
    req.flash('success', `account successfully created`)

    res.redirect('/');
};

const showLoginForm = async(req, res) => {
    const templateView = 'login';
    const title = 'LOGIN PAGE';
    res.render(templateView, {title});
}

const processLoginForm = async(req, res) => {
    const {email, password} = req.body;
    const user = await authenticateUser(email, password);
    if (!user){
        req.flash('error','Invalid login credentials!');
        res.redirect('/login');
    }
    else{
        req.session.user = user;
        req.session.role = user.role;
        req.flash('success','login success');
        res.redirect('/dashboard');
    }
}

const processLogout = (req, res) => {
    req.flash('success', 'logout successful');
    req.session.destroy();
    res.redirect('/login');
}

const requireLogin = async(req, res, next) => {
    if(!req.session.user){
        req.flash('error','login required');
        return res.redirect('/login');
    }
    next();
}

const showDashboard = async (req, res) => {
    const templateView = 'dashboard';
    const title = 'DASHBOARD';
    const user = req.session.user;
    const volunteerProjects = await getProjectsUserVolunteeredFor(user.user_id);

    res.render(templateView, {title, user, volunteerProjects});
}

const requireRole = (role) => {
    return (req, res, next) => {
        if(!req.session.user){
            req.flash('error', 'You need to login');
            return res.redirect('/login')
        };

        if(!req.session.role){
            req.flash('error', 'role required');
            res.redirect('/');
        };

        if(req.session.role !== role){
            req.flash('error', 'permission required!');
            return res.redirect('/');
        };

        return next();
    }    
}

const showUsersPage = async(req, res) => {

    const templateView = 'users';
    const title = 'REGISTERED USERS';
    const users = await getAllUsers();

    if(NODE_ENV === 'development') console.log(users);
    res.render(templateView, {title, users});
}

export {showUserRegistrationForm, processUserRegistrationForm, registrationValidation, showLoginForm, loginValidation, processLoginForm, processLogout, requireLogin, showDashboard, requireRole, showUsersPage}