import { assignCategoryToProject, getAllCategories, getCategoriesByProjectId, updateCategoryAssignments, createNewCategory, updateCategory, getCategoryById, getNewCategoryDetails } from "../models/categories.js";
import { getAllProjects, getProjectsByCategoryId, getProjectDetails } from "../models/projects.js";
import {body, validationResult} from 'express-validator';


const categoryValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('category name cannot be empty')
        .isLength({min:3, max:100})
        .withMessage('Category name must be between 3 and 100 characters')
    /* body('categoryDescription')
        .trim()
        .notEmpty()
        .withMessage('Category description cannot be empty')
        .isLength({min:50, max:500}) */
]


const showCategoriesPage = async (req, res) => {
    const templateView = 'categories';
    const title =templateView.toUpperCase();
    const categories = await getAllCategories();
    /* if (process.env.NODE_ENV == 'development') {
        console.log(categories);
    }; */
    res.render(templateView, {title, categories});
};

const showCategoryDetailsPage = async (req, res) => {
    const templateView = 'category';
    const categoryId = parseInt(req.params.id);
    let categoryDetails;
    if (categoryId > 4) {
        categoryDetails = await getNewCategoryDetails(categoryId);
    }
    else {
        categoryDetails = await getProjectsByCategoryId(categoryId);
    }
    const title = `CATEGORY DETAILS`;
    
    if (process.env.NODE_ENV == 'development') {
        console.log(categoryDetails);
    }

    const categoryName = categoryDetails[0]?.category_name;
    res.render(templateView, {
        title,
        categoryDetails,
        categoryId,
        metaTitle: categoryName || title,
        pageDescription: categoryName
            ? `Browse service projects in the ${categoryName} category.`
            : 'Explore volunteer service projects by category.',
    });
};

const showAssignCategoriesForm = async(req, res) => {
    const templateView = 'assign-categories';
    const projectId = req.params.projectId;
    const projectDetails = await getProjectDetails(projectId);
    const categories = await getAllCategories();
    const assignedCategories = await getCategoriesByProjectId(projectId);
    const title = 'Assign Categories to Project';

    res.render(templateView, {projectDetails, projectId, categories,assignedCategories, title})

};

const processAssignCategoriesForm = async(req, res) => {
    const projectId = req.params.projectId;
    const selectedCategoryIds = req.body.categoryIds || [];
    const categoryIdsArray = Array.isArray(selectedCategoryIds)? selectedCategoryIds: [selectedCategoryIds];
    await updateCategoryAssignments(projectId, categoryIdsArray);

    req.flash('success','Successfully updated categories');

    return res.redirect(`/project/${projectId}`)
}

const showCreateNewCategoryForm = async(req, res) => {
    const templateView = 'create-category';
    const title = 'Create New Category';
    res.render(templateView,{title});
};

const processCreateNewCategoryForm = async(req, res) => {
    const {name} = req.body;
    const result = validationResult(req);

    if(!result.isEmpty()){
        result.array().forEach((error) => {
            req.flash('error', error.msg);
        });
        return res.redirect('/new-category');
    }

    const results = await createNewCategory(name);

    if(results.length > 0){
        req.flash('success', 'Category created successfully');
        return res.redirect('/categories');
    }
}

const showUpdateCategoryForm = async(req, res) => {
    const categoryId = req.params.id;
    const templateView = 'edit-category';
    const title = "Edit Category";
    const category = await getCategoryById(categoryId);

    res.render(templateView, {title, category, categoryId})
}

const processEditCategoryForm = async(req, res) => {
    const {name} = req.body;
    const categoryId = req.params.id;
    const result = validationResult(req);
    if (!result.isEmpty()){
        result.array().forEach((error) => {
            req.flash('error', error.msg);
        });
        return res.redirect(`/edit-category/${categoryId}`);
    }

    await updateCategory(name, categoryId);
    res.redirect(`/category/${categoryId}`);
}

export {showCategoriesPage, showCategoryDetailsPage, showAssignCategoriesForm, processAssignCategoriesForm, showCreateNewCategoryForm, processCreateNewCategoryForm, categoryValidation, showUpdateCategoryForm, processEditCategoryForm};