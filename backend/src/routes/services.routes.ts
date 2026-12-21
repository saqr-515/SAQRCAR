import { Router } from 'express';
import { createServiceInquiry } from '../controllers/services.controller';

const router = Router();

router.post('/inquire', createServiceInquiry);

export default router;
