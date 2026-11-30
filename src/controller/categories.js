import { assignCategoryToProject, getAllCategories, getCategoriesByProjectId, updateCategoryAssignments } from "../models/categories.js";
import { getAllProjects, getProjectsByCategoryId, getProjectDetails } from "../models/projects.js";


const showCategoriesPage = async (req, res) => {
    const templateView = 'categories';
    const title =templateView.toUpperCase();
    const categories = await getAllCategories();
    if (process.env.NODE_ENV == 'development') {
        console.log(categories);
    };
    res.render(templateView, {title, categories});
};

const showCategoryDetailsPage = async (req, res) => {
    const templateView = 'category';
    const categoryId = parseInt(req.params.id);
    const categoryDetails = await getProjectsByCategoryId(categoryId);
    const title = `CATEGORY DETAILS`;
    
    if (process.env.NODE_ENV == 'development') {
        console.log(categoryDetails);
    }

    res.render(templateView, {title, categoryDetails});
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

export {showCategoriesPage, showCategoryDetailsPage, showAssignCategoriesForm, processAssignCategoriesForm};