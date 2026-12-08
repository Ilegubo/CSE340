import { query } from 'express-validator';
import db from './db.js'

const getAllCategories = async() => {
    const query = `SELECT name, category_id FROM categories`;
    const result = await db.query(query);

    return result.rows;
};

const getCategoryById = async(categoryId) => {
    const query = `SELECT name from categories WHERE categories.category_id = $1;`;
    const queryParam = [categoryId];

    const result = await db.query(query, queryParam);
    return result.rows;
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

const createNewCategory = async(categoryName) => {
    const query = `INSERT INTO categories(name)
        VALUES ($1)
        RETURNING category_id;`;
    const queryParams = [categoryName];

    let result;

    try{
        result = await db.query(query, queryParams);
    }
    catch(error) {
        throw new Error('Could not create new category!',error);
    }
    
    return result.rows;
}

const updateCategory = async(name, categoryId) => {
    const query = `UPDATE categories
        SET name = $1
        WHERE category_id = $2
        RETURNING category_id;`;
    const queryParams = [name, categoryId];
    try{
        const result = await db.query(query, queryParams);
        return result.rows;
        }
    catch(error){
        throw new Error('Could not update category');
    }
};

const getNewCategoryDetails = async(categoryId) => {
    const query = `SELECT name AS category_name, category_id
        FROM categories
        WHERE category_id = $1;`;
    const queryParams = [categoryId];

    const results = await db.query(query, queryParams);

    return results.rows;
}

export {getAllCategories, getCategoryById, getCategoriesByProjectId, assignCategoryToProject, updateCategoryAssignments, createNewCategory, updateCategory, getNewCategoryDetails};