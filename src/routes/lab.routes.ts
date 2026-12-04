import { Router } from 'express';
import { labsController } from '../controllers/lab.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/search', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), labsController.getlabsByFilter);
router.post('/', authorize('ADMIN'), labsController.createlabs);
router.patch('/:id/accept', authorize('ADMIN'), labsController.acceptlabsInventory);

export default router;
