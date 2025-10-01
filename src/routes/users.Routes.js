import {Router} from 'express';
import {showUsers, showUsersId, addUsers, updateUsers, deleteUsers, loginUser} from '../controllers/users.Controller.js';

const router = Router();
const apiName ='/users';

router.route(apiName)
    .get(showUsers)
    .post(addUsers);

router.route(`${apiName}/login`)
    .post(loginUser); // Iniciar sesión

router.route(`${apiName}/:id`)
    .get(showUsersId)
    .put(updateUsers)
    .delete(deleteUsers);

export default router;
