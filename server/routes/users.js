const express = require('express');
const bcrypt = require('bcryptjs');
const { User, Document } = require('../models');
const { authenticateToken, auditLog } = require('../middleware/auth');
const { handleUpload } = require('../middleware/upload');

const router = express.Router();

// Get user profile
router.get('/profile', 
  authenticateToken,
  async (req, res) => {
    try {
      const user = await User.findByPk(req.user.id, {
        attributes: { exclude: ['password', 'ssn'] }
      });

      res.json(user);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      res.status(500).json({
        message: 'Error fetching user profile'
      });
    }
  }
);

// Update user profile
router.put('/profile', 
  authenticateToken,
  auditLog('UPDATE', 'User'),
  async (req, res) => {
    try {
      const {
        firstName,
        lastName,
        phone,
        address,
        employmentStatus,
        annualIncome
      } = req.body;

      const user = await User.findByPk(req.user.id);
      
      await user.update({
        firstName,
        lastName,
        phone,
        address,
        employmentStatus,
        annualIncome
      });

      const updatedUser = await User.findByPk(req.user.id, {
        attributes: { exclude: ['password', 'ssn'] }
      });

      res.json({
        message: 'Profile updated successfully',
        user: updatedUser
      });
    } catch (error) {
      console.error('Error updating user profile:', error);
      res.status(500).json({
        message: 'Error updating user profile'
      });
    }
  }
);

// Change password
router.put('/password', 
  authenticateToken,
  auditLog('CHANGE_PASSWORD', 'User'),
  async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          message: 'Current password and new password are required'
        });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({
          message: 'New password must be at least 8 characters long'
        });
      }

      const user = await User.findByPk(req.user.id);
      
      // Verify current password
      const isValidPassword = await bcrypt.compare(currentPassword, user.password);
      if (!isValidPassword) {
        return res.status(400).json({
          message: 'Current password is incorrect'
        });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, parseInt(process.env.BCRYPT_ROUNDS) || 12);
      
      await user.update({ password: hashedPassword });

      res.json({
        message: 'Password changed successfully'
      });
    } catch (error) {
      console.error('Error changing password:', error);
      res.status(500).json({
        message: 'Error changing password'
      });
    }
  }
);

// Upload document
router.post('/documents', 
  authenticateToken,
  handleUpload,
  auditLog('UPLOAD', 'Document'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: 'No file uploaded'
        });
      }

      const { documentType, applicationId } = req.body;

      const document = await Document.create({
        userId: req.user.id,
        applicationId: applicationId || null,
        documentType,
        fileName: req.file.filename,
        originalName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        filePath: req.file.path
      });

      res.status(201).json({
        message: 'Document uploaded successfully',
        document
      });
    } catch (error) {
      console.error('Error uploading document:', error);
      res.status(500).json({
        message: 'Error uploading document'
      });
    }
  }
);

// Get user documents
router.get('/documents', 
  authenticateToken,
  async (req, res) => {
    try {
      const documents = await Document.findAll({
        where: { userId: req.user.id },
        order: [['createdAt', 'DESC']]
      });

      res.json(documents);
    } catch (error) {
      console.error('Error fetching documents:', error);
      res.status(500).json({
        message: 'Error fetching documents'
      });
    }
  }
);

// Delete document
router.delete('/documents/:id', 
  authenticateToken,
  auditLog('DELETE', 'Document'),
  async (req, res) => {
    try {
      const document = await Document.findOne({
        where: { 
          id: req.params.id,
          userId: req.user.id
        }
      });

      if (!document) {
        return res.status(404).json({
          message: 'Document not found'
        });
      }

      // Delete file from filesystem
      const fs = require('fs');
      if (fs.existsSync(document.filePath)) {
        fs.unlinkSync(document.filePath);
      }

      await document.destroy();

      res.json({
        message: 'Document deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting document:', error);
      res.status(500).json({
        message: 'Error deleting document'
      });
    }
  }
);

module.exports = router;