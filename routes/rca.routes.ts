import { Router } from 'express';
import { createRCA, updateRCA, approveRCA } from '../controllers/rca.controller';

const router = Router();

router.post('/create', createRCA);
router.put('/update/:idIncident', updateRCA);
router.post('/approve/:idIncident', approveRCA);

export default router;
