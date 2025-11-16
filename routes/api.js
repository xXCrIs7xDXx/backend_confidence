const express = require('express');
const router = express.Router();

// Middleware de Multer
const upload = require('../middleware/multerConfig');

// Controladores
const {
  uploadEvidence,
  getAllEvidence,
  getEvidenceById
} = require('../controllers/evidenceController');

/**
 * @route   POST /api/upload
 * @desc    Subir evidencia a IPFS y registrar en blockchain
 * @access  Public (en producción deberías protegerlo con autenticación)
 */
router.post('/upload', upload, uploadEvidence);

/**
 * @route   GET /api/evidence
 * @desc    Obtener todas las evidencias
 * @access  Public
 */
router.get('/evidence', getAllEvidence);

/**
 * @route   GET /api/evidence/:id
 * @desc    Obtener una evidencia específica por ID
 * @access  Public
 */
router.get('/evidence/:id', getEvidenceById);

module.exports = router;
