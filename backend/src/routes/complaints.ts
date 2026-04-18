import { Router, Response, Request } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { upload } from '../middleware/upload';
import Complaint from '../models/Complaint';

const router = Router();

// @route   POST api/complaints
// @desc    Create a complaint (Public & Admin usage)
router.post('/', upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image uploaded' });
    }

    const { 
      name, phone, email, title, description,
      latitude, longitude, manualLocationText,
      damageType, confidence, googleMapsLink 
    } = req.body;

    const newComplaint = new Complaint({
      name,
      phone,
      email,
      title,
      description,
      imageUrl: `/uploads/${req.file.filename}`,
      damageType: damageType || 'Unknown',
      confidence: confidence || 0.0,
      currentLocation: {
        latitude: latitude ? parseFloat(latitude) : undefined,
        longitude: longitude ? parseFloat(longitude) : undefined,
        googleMapsLink
      },
      manualLocationText,
      status: 'Pending'
    });

    const complaint = await newComplaint.save();
    res.json(complaint);
  } catch (err: any) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/complaints
// @desc    Get all complaints
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const role = req.user?.role;
    let complaints;

    if (role === 'admin') {
      complaints = await Complaint.find().sort({ createdAt: -1 }).populate('assignedRepairer', 'name');
    } else if (role === 'repairer') {
      // Repairer sees Pending tasks (available) OR tasks explicitly assigned/accepted by them
      complaints = await Complaint.find({
        $or: [
          { status: 'Pending' },
          { assignedRepairer: req.user?.id }
        ]
      }).sort({ createdAt: -1 }).populate('assignedRepairer', 'name');
    } else {
      complaints = await Complaint.find({ status: 'Pending' }).sort({ createdAt: -1 });
    }

    res.json(complaints);
  } catch (err: any) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/complaints/accepted-tasks
// @desc    Get accepted tasks for the logged in repairer
router.get('/accepted-tasks', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const complaints = await Complaint.find({
      status: 'Accepted',
      assignedRepairer: req.user?.id
    }).sort({ createdAt: -1 }).populate('assignedRepairer', 'name');

    console.log(`[Accepted Tasks] Found ${complaints.length} tasks for repairer ${req.user?.id}`);
    res.json(complaints);
  } catch (err: any) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   PUT api/complaints/:id/status
// @desc    Update complaint status
router.put('/:id/status', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { status, assignedRepairer } = req.body;
    let complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    complaint.status = status;
    
    // Admin can set assignedRepairer, or repairer accepting it sets it to self.
    if (assignedRepairer) {
        complaint.assignedRepairer = assignedRepairer;
    } else if ((status === 'Assigned' || status === 'Accepted') && !complaint.assignedRepairer) {
        complaint.assignedRepairer = req.user?.id as any;
    }

    await complaint.save();
    
    // populate assignedRepairer
    complaint = await complaint.populate('assignedRepairer', 'name');

    res.json(complaint);
  } catch (err: any) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

export default router;
