import express from 'express';

import {showHomePage} from './controller/index.js';
import {showOrganizationDetailsPage, showOrganizationsPage, showNewOrganizationForm, processNewOrganizationForm, organizationValidation, showEditOrganizationPage, processEditOrganization} from './controller/organizations.js';
import { showCategoriesPage, showCategoryDetailsPage, showAssignCategoriesForm, processAssignCategoriesForm, showCreateNewCategoryForm, processCreateNewCategoryForm, categoryValidation, showUpdateCategoryForm, processEditCategoryForm } from './controller/categories.js';
import { showUpcomingProjectsPage, showProjectDetailsPage, showNewProjectForm, projectValidation, processNewProjectForm, showEditProjectForm, processEditProjectForm } from './controller/projects.js';
import { showTestErrorPage } from './controller/errors.js';
import { processUserRegistrationForm, registrationValidation, requireRole, showUserRegistrationForm } from './controller/user.js';
import { showLoginForm, loginValidation, processLoginForm, processLogout, requireLogin, showDashboard, showUsersPage } from './controller/user.js';
import { processAddVolunteer, processRemoveVolunteer } from './controller/volunteers.js';
import { getAllOrganizations } from './models/organizations.js';
import { getAllProjects } from './models/projects.js';
import { getAllCategories } from './models/categories.js';
import { SITE_URL } from './site-config.js';


const router = express.Router();

router.get('/sitemap.xml', async (req, res) => {
    const [organizations, projects, categories] = await Promise.all([
        getAllOrganizations(),
        getAllProjects(),
        getAllCategories(),
    ]);
    const paths = [
        '/',
        '/organizations',
        '/projects',
        '/categories',
        ...organizations.map(({ organization_id }) =>
            `/organization/${encodeURIComponent(organization_id)}`
        ),
        ...projects.map(({ project_id }) =>
            `/project/${encodeURIComponent(project_id)}`
        ),
        ...categories.map(({ category_id }) =>
            `/category/${encodeURIComponent(category_id)}`
        ),
    ];
    const urls = paths.map((pathname) => `${SITE_URL}${pathname}`);
    const escapeXml = (value) =>
        value.replace(/[<>&'"]/g, (character) => ({
            '<': '&lt;',
            '>': '&gt;',
            '&': '&amp;',
            "'": '&apos;',
            '"': '&quot;',
        })[character]);
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`).join('\n')}
</urlset>`;

    res.type('application/xml').send(sitemap);
});

router.get('/', showHomePage);
router.get('/organizations', showOrganizationsPage);
router.get('/categories', showCategoriesPage);
router.get('/projects', showUpcomingProjectsPage);
router.get('/test-error', showTestErrorPage);
router.get('/organization/:id', showOrganizationDetailsPage);
router.get('/project/:id', showProjectDetailsPage);
router.get('/category/:id', showCategoryDetailsPage);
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
router.post('/project/:id/volunteer', requireLogin, processAddVolunteer);
router.post('/project/:id/unvolunteer', requireLogin, processRemoveVolunteer);
export default router;