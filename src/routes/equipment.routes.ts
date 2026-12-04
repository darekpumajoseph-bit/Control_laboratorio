import { Router } from 'express';
import { equipmentController } from '../controllers/equipment.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/search', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), equipmentController.getequipmentByFilter);
router.post('/', authorize('ADMIN'), equipmentController.createequipment);
router.patch('/:id/accept', authorize('ADMIN'), equipmentController.acceptequipmentInventory);

export default router;
