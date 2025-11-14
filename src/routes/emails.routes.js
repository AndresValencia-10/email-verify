import { Router } from 'express';
import { sayHi } from '../controllers/emails.controllers.js';

const emailsRouter = Router();

emailsRouter.post('/contact', sayHi);

export default emailsRouter;
