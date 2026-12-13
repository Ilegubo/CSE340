import db from './db.js';

const addVolunteerToProject = async (userId, projectId) => {
    const query = `
        INSERT INTO project_volunteers (user_id, project_id)
        VALUES ($1, $2)
        ON CONFLICT (user_id, project_id) DO NOTHING;
    `;

    return db.query(query, [userId, projectId]);
};

const removeVolunteerFromProject = async (userId, projectId) => {
    const query = `
        DELETE FROM project_volunteers
        WHERE user_id = $1 AND project_id = $2;
    `;

    return db.query(query, [userId, projectId]);
};

const getProjectsUserVolunteeredFor = async (userId) => {
    const query = `
        SELECT projects.project_id, projects.title, projects.description,
            projects.location, TO_CHAR(projects.date, 'Dy DD Mon YYYY') AS date,
            organization.name AS organization_name
        FROM project_volunteers
        JOIN projects ON projects.project_id = project_volunteers.project_id
        JOIN organization ON organization.organization_id = projects.organization_id
        WHERE project_volunteers.user_id = $1
        ORDER BY projects.date ASC;
    `;

    const result = await db.query(query, [userId]);

    return result.rows;
};

const hasUserVolunteeredForProject = async (userId, projectId) => {
    const query = `
        SELECT EXISTS (
            SELECT 1
            FROM project_volunteers
            WHERE user_id = $1 AND project_id = $2
        ) AS volunteered;
    `;

    const result = await db.query(query, [userId, projectId]);

    return result.rows[0].volunteered;
};

export {
    addVolunteerToProject,
    removeVolunteerFromProject,
    getProjectsUserVolunteeredFor,
    hasUserVolunteeredForProject
};
