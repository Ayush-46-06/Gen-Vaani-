import express from 'express';
import {
  createLead,
  getLeadChallenge,
  getLeads,
  updateLeadStatus,
  deleteLead,
  exportLeadsExcel,
  replyToLead,
} from '../controllers/leadController.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = express.Router();

const leadRateLimiter = createRateLimiter({
  id: 'public-lead',
  windowMs: 15 * 60 * 1000,
  max: 8,
  message:
    'Too many inquiry submissions from your network. Please wait a few minutes or contact hello@genvaani.com.au.',
});

// Public endpoint: Verification challenge & Get In Touch lead submission
router.get('/verify-challenge', getLeadChallenge);
router.post('/', leadRateLimiter, createLead);

// Export endpoint: Export all leads to Excel (.xlsx) format
router.get('/export/excel', exportLeadsExcel);

// Admin endpoints: Fetch all leads, update status, delete lead, and reply via email
router.get('/', getLeads);
router.patch('/:id', updateLeadStatus);
router.post('/:id/reply', replyToLead);
router.delete('/:id', deleteLead);

export default router;
