import {getUpcomingProjects, getProjectDetails, createProject, updateProject} from '../models/projects.js';
import { getAllOrganizations, getOrganizationDetails } from '../models/organizations.js';
import { hasUserVolunteeredForProject } from '../models/volunteers.js';
import {body, validationResult} from 'express-validator';

const projectValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('title required')
        .isLength({min:3, max: 255})
        .withMessage('title must be at least 3 characters long and not more than 255 characters.'),
    body('description')
        .trim()
        .notEmpty()
        .withMessage('description required')
        .isLength({min:10, max: 5000})
        .withMessage('number of characters must be in within the range 10-5000'),
    body('location')
        .trim().notEmpty()
        .withMessage('location required')
        .isLength({min:3, max: 255})
        .withMessage('number of character must be in range 3-255'),
    body('date')
        .trim()
        .notEmpty()
        .withMessage('date required')
        .isDate()
        .withMessage('enter a valid date'),
    body('organizationId')
        .trim()
        .notEmpty()
        .withMessage('organization ID required')
        .bail()
        .isInt({ min: 1, max: 2147483647 })
        .withMessage('Please select a valid organization')
        .bail()
        .custom(async organizationId => {
            const organization = await getOrganizationDetails(Number(organizationId));
            if (!organization) {
                throw new Error('Please select a valid organization');
            }
            return true;
        })
];

const NODE_ENV = process.env.NODE_ENV?.toLocaleLowerCase() || 'production';

const NUMBER_OF_UPCOMING_PROJECTS = 5;
const showUpcomingProjectsPage = async(req, res) => {
    const templateView  = 'projects';
    const title = 'UPCOMING SERVICE PROJECTS';
    const projects = await getUpcomingProjects(NUMBER_OF_UPCOMING_PROJECTS);
    //log projects to console in development mode
    /* if (process.env.NODE_ENV == 'development') {
        console.log(projects);}; */
    res.render(templateView, {title, projects});
}

const showProjectDetailsPage = async (req, res) => {
    const templateView = 'project';
    const title = 'PROJECT DETAILS';
    const projectId = parseInt(req.params.id);
    const projectDetails = await getProjectDetails(projectId);
    const user = req.session.user;
    const isVolunteer = user
        ? await hasUserVolunteeredForProject(user.user_id, projectId)
        : false;
    //log projectDetails to console in development mode
    /* if ( NODE_ENV === 'development' ) {
        console.log(projectDetails);}; */

    const projectForMetadata = projectDetails[0];
    res.render(templateView, {
        title,
        projectDetails,
        projectId,
        isVolunteer,
        metaTitle: projectForMetadata?.title || title,
        pageDescription: projectForMetadata?.description
            ?.replace(/\s+/g, ' ')
            .slice(0, 200) || 'Learn more about this volunteer service project.',
    });
}

const showNewProjectForm = async(req, res) => {
    const templateView = 'new-project';
    const title = 'Create new project';

    const organizations = await getAllOrganizations();

    res.render(templateView, {title, organizations});
}

const processNewProjectForm = async(req, res) => {
    const {organizationId, title, description, location, date} = req.body;
    const result = validationResult(req);

    if (!result.isEmpty()) {
        result.array().forEach(error => {
            req.flash('error', error.msg);
        })

        return res.redirect(`/new-project`)
    }

    const projectId = await createProject(title, description, location, date, organizationId);

    req.flash('success', `created new project with ID ${projectId}`);

    res.redirect('/projects');
    
}

const showEditProjectForm = async(req, res) => {
    const templateView = 'edit-project';
    const title = 'Edit Project';
    const projectId = req.params.projectId;
    const projectDetails = await getProjectDetails(projectId);
    const organizations = await getAllOrganizations();

    if (projectDetails.length === 0) {
        return res.status(404).render('errors/404', {
            title: 'Project Not Found',
            message: 'The requested project could not be found.'
        });
    }

    res.render(templateView, {title, projectId, projectDetails, organizations});
};

const processEditProjectForm = async(req, res) => {
    const projectId = req.params.projectId
    const {title, description, location, date, organizationId} = req.body;
    const result = validationResult(req);

    if (!result.isEmpty()) {
        result.array().forEach(error => {
            req.flash('error', error.msg);
        })

        return res.redirect(`/edit-project/${projectId}`);
    }

    await updateProject(projectId, organizationId, title, description, location, date);

    req.flash('success', 'Project updated successfully');
    res.redirect(`/project/${projectId}`);
}

export {showUpcomingProjectsPage, showProjectDetailsPage, showNewProjectForm, processNewProjectForm, projectValidation, showEditProjectForm, processEditProjectForm};