const express = require('express');
const {
  createBooking,
  getMyBookings,
  getHostBookings,
  getBooking,
  updateBookingStatus,
} = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', createBooking);
router.get('/my', getMyBookings);
router.get('/host', getHostBookings);
router.get('/:id', getBooking);
router.put('/:id/status', updateBookingStatus);

module.exports = router;
