import { query } from 'express-validator';
import db from './db.js'

const getAllCategories = async() => {
    const query = `SELECT name, description, category_id FROM categories`;
    const result = await db.query(query);

    return result.rows;
};

const getCategoryById = async(categoryId) => {
    const query = `SELECT name from categories WHERE cagories.category = $1;`;
    const queryParam = [categoryId];

    const result = await db.query(query, queryParam);
    return result.row;
};

const getCategoriesByProjectId = async(projectId) => {
    const query = `SELECT name AS category
        FROM projects JOIN project_categories
        ON projects.project_id = project_categories.project_id
        JOIN categories ON project_categories.category_id = categories.category_id
        WHERE projects.project_id = $1
        ORDER BY projects.project_id ASC;`;
    
    const queryParam = [projectId];
    const result = await db.query(query, queryParam);

    return result.rows;
};

const assignCategoryToProject = async (projectId, categoryId) => {
    const query = `INSERT INTO project_categories (project_id, category_id)
        VALUES ($1, $2)
        RETURNING project_id, category_id;`;

    const queryParams = [projectId, categoryId];
    const result = await db.query(query, queryParams);
    return result;
}

const updateCategoryAssignments = async (projectId, categoryIds) => {
    const deleteQuery = `DELETE FROM project_categories
    WHERE project_id = $1;`;
    await db.query(deleteQuery, [projectId]);
    
    for(const categoryId of categoryIds) {
        await assignCategoryToProject(projectId, categoryId)
    };

}

export {getAllCategories, getCategoryById, getCategoriesByProjectId, assignCategoryToProject, updateCategoryAssignments};