import db from './db.js';

const getAllProjects = async() => {
    const query = `SELECT project_id, organization_id, title,   description, location, date
            FROM public.projects;
    `;

    const result = await db.query(query);

    return result.rows;
};

const getUpcomingProjects = async(numberOfProjects = 5) => {
    const query = `SELECT projects.title, projects.description, projects.location, TO_CHAR(date, 'Dy DD Mon YYYY') AS date, projects.project_id, organization.name AS organization_name, projects.organization_id
    FROM projects
    JOIN organization
    ON organization.organization_id = projects.organization_id
    WHERE date > CURRENT_DATE
    ORDER BY date ASC
    LIMIT $1`;
    const result =  await db.query(query, [numberOfProjects]);

    return result.rows;
};

const getProjectsByOrganizationId = async(organizationId) => {
    const query = `
    SELECT projects.title, projects.description, projects.location, TO_CHAR(date, 'Dy DD Mon YYYY') AS date, categories.name AS category, projects.project_id
    FROM projects JOIN project_categories ON projects.project_id = project_categories.project_id
	JOIN categories ON project_categories.category_id = categories.category_id
    WHERE organization_id = $1`;

    const result = await db.query(query, [organizationId]);

    return result.rows;
};

const getProjectDetails = async(projectId) => {
    const query = `
    SELECT projects.project_id, projects.organization_id, projects.title, projects.description, projects.location,
    TO_CHAR(date, 'Dy DD Mon YYYY') AS date, TO_CHAR(date, 'YYYY-MM-DD') AS edit_date,
    categories.name AS category_name, categories.category_id, organization.name AS organization_name
    FROM projects LEFT JOIN project_categories ON projects.project_id = project_categories.project_id
	LEFT JOIN categories ON project_categories.category_id = categories.category_id
	JOIN organization ON projects.organization_id = organization.organization_id
    WHERE projects.project_id = $1`;

    const result = await db.query(query, [projectId]);

    return result.rows;
};

const getNewProjectDetails = async(projectId) => {
    const query =  `SELECT category_id, name AS category_name
        WHERE category_id = $1;`;
    const queryParams = [projectId];
    const results = await db.query(query, queryParams);

    return results.rows;
}

const getProjectsByCategoryId = async(categoryId) => {
    const query =   `SELECT categories.name AS category_name, projects.title, projects.project_id
        FROM categories
        JOIN project_categories
        ON categories.category_id = project_categories.category_id
        JOIN projects
        ON projects.project_id = project_categories.project_id
        WHERE categories.category_id = $1;`;

    const queryParams = [categoryId];
    const result = await db.query(query, queryParams);

    return result.rows;
};

const createProject = async(title, description, location, date, organizationId) => {
    const query = `INSERT INTO projects (organization_id, title, description, location, date)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING project_id`;

    const queryParams = [organizationId, title, description, location, date];

    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create project');
    }

    if (process.ENABLE_SQL_LOGGING === 'true') {
        console.log(`created new project with ID: ${Result.rows[0].project_id}`);
    }

    return result.rows[0].project_id;
}

const updateProject = async(projectId, organizationId, title, description, location,date) => {
    const query = `UPDATE projects
    SET
    organization_id = $1,
    title = $2,
    description = $3,
    location = $4,
    date = $5
    WHERE project_id = $6
    RETURNING project_id;`;

    const queryParams = [organizationId, title, description, location, date, projectId];

    const result = await db.query(query, queryParams);

    if (result.rowCount === 0) {
        throw new Error('Project not found');
    }

    return result;
};

export {getAllProjects, getUpcomingProjects, getProjectsByOrganizationId, getProjectDetails, getProjectsByCategoryId, createProject, updateProject, getNewProjectDetails};