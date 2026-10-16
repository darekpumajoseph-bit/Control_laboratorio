import { Router } from 'express';
import { userController } from '../controllers/user.controller';

const router = Router();

router.get('/search', userController.getusersByFilter);
router.post('/', userController.createuser);
router.patch('/:id/accept', userController.acceptuserInventory);
router.get('/:id', userController.getuserById);
router.put('/:id/inactivate', userController.inactivateuserById);

export default router;
