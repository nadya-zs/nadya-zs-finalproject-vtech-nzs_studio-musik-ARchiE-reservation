import { Router } from 'express';
import {
  createReservation,
  getReservations,
  getReservationById,
  updateReservation,
  updateReservationStatus,
  deleteReservation
} from '../controllers/reservationController.js';

const router = Router();

router.post('/', createReservation);
router.get('/', getReservations);
router.get('/:id', getReservationById);
router.put('/:id', updateReservation);
router.patch('/:id', updateReservationStatus);
router.delete('/:id', deleteReservation);

export default router;