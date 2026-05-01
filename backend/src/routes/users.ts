import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import User from '../models/User';

const router = Router();

// @route   GET api/users/repairers
// @desc    Get all repairers
// @access  Private (Admin only)
router.get('/repairers', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const repairers = await User.find({ role: 'repairer' }).select('-password');
    res.json(repairers);
  } catch (err: any) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

export default router;
