const multer = require('multer');

// Configurar almacenamiento en memoria (no guardar en disco)
const memoryStorage = multer.memoryStorage();

// Configurar multer con límite de tamaño (100MB)
const upload = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB max
  },
  fileFilter: (req, file, cb) => {
    // Opcional: filtrar tipos de archivos permitidos
    const allowedMimeTypes = [
      'video/mp4',
      'video/mpeg',
      'video/quicktime',
      'audio/mpeg',
      'audio/wav',
      'image/jpeg',
      'image/png',
      'application/pdf',
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de archivo no permitido'), false);
    }
  },
}).single('file');

module.exports = upload;
