import express from 'express';

import {showHomePage} from './controller/index.js';
import {showOrganizationDetailsPage, showOrganizationsPage, showNewOrganizationForm, processNewOrganizationForm, organizationValidation, showEditOrganizationPage, processEditOrganization} from './controller/organizations.js';
import { showCategoriesPage, showCategoryDetailsPage, showAssignCategoriesForm, processAssignCategoriesForm, showCreateNewCategoryForm, processCreateNewCategoryForm, categoryValidation, showUpdateCategoryForm, processEditCategoryForm } from './controller/categories.js';
import { showUpcomingProjectsPage, showProjectDetailsPage, showNewProjectForm, projectValidation, processNewProjectForm, showEditProjectForm, processEditProjectForm } from './controller/projects.js';
import { showTestErrorPage } from './controller/errors.js';
import { processUserRegistrationForm, registrationValidation, requireRole, showUserRegistrationForm } from './controller/user.js';
import { showLoginForm, loginValidation, processLoginForm, processLogout, requireLogin, showDashboard, showUsersPage } from './controller/user.js';


const router = express.Router();

router.get('/', requireLogin, showHomePage);
router.get('/organizations', requireLogin, showOrganizationsPage);
router.get('/categories', requireLogin, showCategoriesPage);
router.get('/projects', requireLogin, showUpcomingProjectsPage);
router.get('/test-error', requireRole('admin'), showTestErrorPage);
router.get('/organization/:id', requireLogin, showOrganizationDetailsPage);
router.get('/project/:id', requireLogin, showProjectDetailsPage);
router.get('/category/:id', requireLogin, showCategoryDetailsPage);
router.get('/new-organization', requireRole('admin'), showNewOrganizationForm);
// Route to handle new organization form submission
router.post('/new-organization',requireRole('admin'), organizationValidation, processNewOrganizationForm);
router.get('/edit-organization/:id', requireRole('admin'), showEditOrganizationPage);
router.post('/edit-organization/:id', requireRole('admin'), organizationValidation, processEditOrganization);
router.get('/new-project', requireRole('admin'), showNewProjectForm);
router.post('/new-project', requireRole('admin'),  projectValidation, processNewProjectForm);
router.get('/assign-categories/:projectId', requireRole('admin'),  showAssignCategoriesForm);
router.post('/assign-categories/:projectId', requireRole('admin'), processAssignCategoriesForm);
router.get('/edit-project/:projectId', requireRole('admin'), showEditProjectForm);
router.post('/edit-project/:projectId', requireRole('admin'), projectValidation, processEditProjectForm);
router.get('/new-category', requireRole('admin'), showCreateNewCategoryForm);
router.post('/new-category', requireRole('admin'), categoryValidation, processCreateNewCategoryForm);
router.get('/create-category', requireRole('admin'), showCreateNewCategoryForm);
/* router.post('/create-category', requireRole('admin'), categoryValidation, processCreateNewCategoryForm); */
router.get('/edit-category/:id', requireRole('admin'), showUpdateCategoryForm);
router.post('/edit-category/:id', requireRole('admin'), categoryValidation,processEditCategoryForm);
router.get('/register', showUserRegistrationForm);
router.post('/register', registrationValidation,processUserRegistrationForm);
router.get('/login', showLoginForm);
router.post('/login', loginValidation, processLoginForm);
router.get('/logout', processLogout);
router.get('/dashboard', requireLogin, showDashboard);
// router.get()
router.get('/users', requireRole('admin'), showUsersPage);

export default router;