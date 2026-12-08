import express from 'express';

import {showHomePage} from './controller/index.js';
import {showOrganizationDetailsPage, showOrganizationsPage, showNewOrganizationForm, processNewOrganizationForm, organizationValidation, showEditOrganizationPage, processEditOrganization} from './controller/organizations.js';
import { showCategoriesPage, showCategoryDetailsPage, showAssignCategoriesForm, processAssignCategoriesForm, showCreateNewCategoryForm, processCreateNewCategoryForm, categoryValidation, showUpdateCategoryForm, processEditCategoryForm } from './controller/categories.js';
import { showUpcomingProjectsPage, showProjectDetailsPage, showNewProjectForm, projectValidation, processNewProjectForm, showEditProjectForm, processEditProjectForm } from './controller/projects.js';
import { showTestErrorPage } from './controller/errors.js';
import { processUserRegistrationForm, registrationValidation, showUserRegistrationForm } from './controller/user.js';


const router = express.Router();

router.get('/', showHomePage);
router.get('/organizations', showOrganizationsPage);
router.get('/categories', showCategoriesPage);
router.get('/projects', showUpcomingProjectsPage);
router.get('/test-error', showTestErrorPage);
router.get('/organization/:id', showOrganizationDetailsPage);
router.get('/project/:id', showProjectDetailsPage);
router.get('/category/:id', showCategoryDetailsPage);
router.get('/new-organization', showNewOrganizationForm);
// Route to handle new organization form submission
router.post('/new-organization',organizationValidation, processNewOrganizationForm);
router.get('/edit-organization/:id', showEditOrganizationPage);
router.post('/edit-organization/:id', organizationValidation, processEditOrganization);
router.get('/new-project', showNewProjectForm);
router.post('/new-project', projectValidation, processNewProjectForm);
router.get('/assign-categories/:projectId', showAssignCategoriesForm);
router.post('/assign-categories/:projectId',processAssignCategoriesForm);
router.get('/edit-project/:projectId', showEditProjectForm);
router.post('/edit-project/:projectId', projectValidation, processEditProjectForm);
router.get('/create-category', showCreateNewCategoryForm);
router.post('/create-category', categoryValidation, processCreateNewCategoryForm);
router.get('/edit-category/:id', showUpdateCategoryForm);
router.post('/edit-category/:id', processEditCategoryForm);
router.get('/register', showUserRegistrationForm);
router.post('/register', registrationValidation,processUserRegistrationForm);

export default router;