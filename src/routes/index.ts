import { Router } from 'express';
import loanRoutes from './loan.routes';
import usersRoutes from './users.routes';
import labsRoutes from './lab.routes'

const router = Router();
router.use('/loans', loanRoutes);
router.use('/users', usersRoutes);
router.use('/lab', labsRoutes);

export default router;