import { Router } from 'express';

import { equipmentController } from '../controllers/equipment.controller';

const router = Router();

router.get('/search', equipmentController.getequipmentByFilter);
router.post('/', equipmentController.createequipment);
router.patch('/:id/accept', equipmentController.acceptequipmentInventory);

export default router;
