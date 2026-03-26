import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { addGroup, getUserGroups, getGroupById, updateGroup, getGroups } from '../database.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', (req: AuthRequest, res) => {
  try {
    const groups = getUserGroups(req.userId!);
    res.json(groups);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:id', (req: AuthRequest, res) => {
  try {
    const group = getGroupById(req.params.id);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }
    if (!group.members.includes(req.userId!)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    res.json(group);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', (req: AuthRequest, res) => {
  try {
    const { name, members } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Group name is required' });
    }

    const memberIds = Array.isArray(members) ? members : [];
    if (!memberIds.includes(req.userId!)) {
      memberIds.push(req.userId!);
    }

    const group = {
      id: uuidv4(),
      name,
      members: memberIds,
      createdBy: req.userId!,
      createdAt: new Date().toISOString()
    };

    addGroup(group);
    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id', (req: AuthRequest, res) => {
  try {
    const group = getGroupById(req.params.id);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }
    if (group.createdBy !== req.userId!) {
      return res.status(403).json({ error: 'Only group creator can update' });
    }

    const { name, members } = req.body;
    if (name) group.name = name;
    if (Array.isArray(members)) {
      if (!members.includes(req.userId!)) {
        members.push(req.userId!);
      }
      group.members = members;
    }

    updateGroup(group);
    res.json(group);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;

