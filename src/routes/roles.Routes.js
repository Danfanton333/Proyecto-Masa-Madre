import {Router} from 'express';
import {showRoles, showRolesId, addRoles, updateRoles, deleteRoles} from '../controllers/roles.Controller.js';

const router = Router();
const apiName ='/roles';

router.route(apiName)
    .get(showRoles)
    .post(addRoles);

router.route(`${apiName}/:id`)
    .get(showRolesId)
    .put(updateRoles)
    .delete(deleteRoles);

export default router;
