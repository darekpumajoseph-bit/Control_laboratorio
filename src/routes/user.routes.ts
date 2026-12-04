import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/search', authorize('ADMIN', 'GUARDA'), userController.getusersByFilter);
router.post('/', authorize('ADMIN'), userController.createuser);
router.patch('/:id/accept', authorize('ADMIN'), userController.acceptuserInventory);
router.get('/:id', authorize('ADMIN'), userController.getuserById);
router.put('/:id/inactivate', authorize('ADMIN'), userController.inactivateuserById);

export default router;
