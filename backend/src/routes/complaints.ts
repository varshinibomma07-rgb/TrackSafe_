import { Router, Response, Request } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { upload } from '../middleware/upload';
import Complaint from '../models/Complaint';
import User from '../models/User';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import fs from 'fs';

const router = Router();

// @route   POST api/complaints
// @desc    Create a complaint (Public & Authenticated)
router.post('/', upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image uploaded' });
    }

    const { 
      name, phone, email, title, description,
      latitude, longitude, manualLocationText,
      damageType, confidence, riskLevel, googleMapsLink 
    } = req.body;

    const lat = latitude ? parseFloat(latitude) : undefined;
    const lng = longitude ? parseFloat(longitude) : undefined;

    // --- DUPLICATE PREVENTION LOGIC (Strict Backend Rule) ---
    // 1. Calculate image hash
    const fileBuffer = fs.readFileSync(req.file.path);
    const imageHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

    const tenMinsAgo = new Date(Date.now() - 10 * 60 * 1000);
    
    let isDuplicate = false;

    // Check exact image hash
    const existingByHash = await Complaint.findOne({ imageHash });
    if (existingByHash) {
      isDuplicate = true;
    }

    // Check location + time if not already duplicate
    if (!isDuplicate && lat !== undefined && lng !== undefined) {
      const existingByLoc = await Complaint.findOne({
        'currentLocation.latitude': { $gt: lat - 0.0005, $lt: lat + 0.0005 },
        'currentLocation.longitude': { $gt: lng - 0.0005, $lt: lng + 0.0005 },
        createdAt: { $gt: tenMinsAgo }
      });
      if (existingByLoc) {
        isDuplicate = true;
      }
    }

    if (isDuplicate) {
      return res.status(409).json({ 
        message: 'Duplicate complaint detected. This issue has already been reported.'
      });
    }

    // --- AUTHENTICATION CHECK (Optional) ---
    let submittedBy = name || 'Public User';
    let submittedByUserId = undefined;

    const authHeader = req.header('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretkey') as any;
        const user = await User.findById(decoded.id);
        if (user) {
          submittedBy = user.name;
          submittedByUserId = user.id;
        }
      } catch (e) {
        // Token invalid, treat as public
      }
    }

    const newComplaint = new Complaint({
      name: name || submittedBy,
      phone,
      email,
      title,
      description,
      imageUrl: `/uploads/${req.file.filename}`,
      imageHash,
      damageType: damageType || 'Unknown',
      confidence: confidence || 0.0,
      currentLocation: {
        latitude: lat,
        longitude: lng,
        googleMapsLink
      },
      manualLocationText,
      status: 'pending',
      submittedBy,
      submittedByUserId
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
      // Repairer sees Pending tasks (available) OR tasks explicitly assigned to them
      complaints = await Complaint.find({
        $or: [
          { status: 'pending', assignedRepairer: null },
          { status: 'accepted', assignedRepairer: req.user?.id },
          { status: 'in_progress', assignedRepairer: req.user?.id },
          { status: 'completed', assignedRepairer: req.user?.id }
        ]
      }).sort({ createdAt: -1 }).populate('assignedRepairer', 'name');
    } else {
      complaints = await Complaint.find({ status: 'pending' }).sort({ createdAt: -1 });
    }

    res.json(complaints);
  } catch (err: any) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/complaints/repairer/:repairerId/accepted
// @desc    Get accepted tasks for a specific repairer
router.get('/repairer/:repairerId/accepted', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const complaints = await Complaint.find({
      status: 'accepted',
      assignedRepairer: req.params.repairerId
    }).sort({ createdAt: -1 }).populate('assignedRepairer', 'name');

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
    
    if (status === 'accepted') {
        complaint.acceptedAt = new Date();
    }

    // Admin can set assignedRepairer, or repairer claiming it sets it to self.
    if (assignedRepairer) {
        complaint.assignedRepairer = assignedRepairer;
    } else if ((status === 'accepted' || status === 'in_progress') && !complaint.assignedRepairer) {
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

// @route   POST api/complaints/:id/repair-proof
// @desc    Upload repair proof image
router.post('/:id/repair-proof', authMiddleware, upload.single('image'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No proof image uploaded' });
    }

    let complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    complaint.repairProofUrl = `/uploads/${req.file.filename}`;
    complaint.status = 'completed'; // Mark as completed when proof is uploaded
    
    await complaint.save();
    res.json(complaint);
  } catch (err: any) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

export default router;
