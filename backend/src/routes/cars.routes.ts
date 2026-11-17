import { Router } from 'express';
import { getCars, getCarById } from '../controllers/cars.controller';

const router = Router();

router.get('/', getCars);
router.get('/:id', getCarById);

export default router;
