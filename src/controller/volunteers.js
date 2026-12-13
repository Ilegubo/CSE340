import {
    addVolunteerToProject,
    removeVolunteerFromProject
} from '../models/volunteers.js';

const processAddVolunteer = async (req, res) => {
    const userId = req.session.user.user_id;
    const projectId = req.params.id;

    await addVolunteerToProject(userId, projectId);
    req.flash('success', 'You are now volunteering for this project.');

    res.redirect(`/project/${projectId}`);
};

const processRemoveVolunteer = async (req, res) => {
    const userId = req.session.user.user_id;
    const projectId = req.params.id;

    await removeVolunteerFromProject(userId, projectId);
    req.flash('success', 'You are no longer volunteering for this project.');

    res.redirect(`/project/${projectId}`);
};

export { processAddVolunteer, processRemoveVolunteer };

