import {
	getAll,
	create,
	getOne,
	remove,
	update,
	verifyEmail,
	login,
} from '../controllers/users.controllers.js';
import { Router } from 'express';

const userRouter = Router();

userRouter.route('/').get(getAll).post(create);

userRouter.post('/login', login);

userRouter.get('/verify/:code', verifyEmail);

userRouter.route('/:id').get(getOne).delete(remove).put(update);

export default userRouter;
