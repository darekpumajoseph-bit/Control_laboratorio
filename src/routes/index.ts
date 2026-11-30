import e, { Router } from 'express';
import loanRoutes from './loan.routes';
import usersRoutes from './user.routes';
import labsRoutes from './lab.routes';
import equipmentRoutes from './equipment.routes';
import authRoutes from './auth.routes';

const router = Router();
router.use('/loans', loanRoutes);
router.use('/users', usersRoutes);
router.use('/labs', labsRoutes);
router.use('/equipments', equipmentRoutes);
router.use('/auth', authRoutes);

export default router;