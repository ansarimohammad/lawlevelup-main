import express from 'express';
import { checkUserRole } from '../controllers/checkRoleController.js';

const checkRouter = express.Router();

checkRouter.get('/role', checkUserRole);

export default checkRouter;
