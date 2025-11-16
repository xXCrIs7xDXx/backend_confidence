const axios = require('axios');
const FormData = require('form-data');
const { ethers } = require('ethers');

// ABI del contrato (solo las funciones que necesitamos)
const CONTRACT_ABI = [
  "function uploadEvidence(string memory _caseIdentifier, string memory _fileCid, string memory _fileName, string memory _fileType) public",
  "function getEvidence(uint _id) public view returns (tuple(uint id, string caseIdentifier, string fileCid, string fileName, string fileType, address uploader, uint timestamp))",
  "function getEvidenceCount() public view returns (uint)",
  "event EvidenceUploaded(uint id, string caseIdentifier, string fileCid)"
];

/**
 * Subir evidencia a IPFS (Pinata) y registrar en Blockchain
 * POST /api/upload
 */
const uploadEvidence = async (req, res) => {
  try {
    // Validar archivo
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No se proporcionó ningún archivo'
      });
    }

    // Validar caseIdentifier
    const { caseIdentifier } = req.body;
    if (!caseIdentifier) {
      return res.status(400).json({
        success: false,
        error: 'El campo caseIdentifier es requerido'
      });
    }

    console.log(`📤 Subiendo archivo: ${req.file.originalname} (${req.file.mimetype})`);
    console.log(`📋 Caso: ${caseIdentifier}`);

    // ==========================================
    // 1. SUBIR A PINATA (IPFS)
    // ==========================================
    const formData = new FormData();
    formData.append('file', req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    // Metadata opcional para Pinata
    const metadata = JSON.stringify({
      name: req.file.originalname,
      keyvalues: {
        caseIdentifier: caseIdentifier,
        fileType: req.file.mimetype,
      }
    });
    formData.append('pinataMetadata', metadata);

    const pinataResponse = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      formData,
      {
        headers: {
          'Authorization': `Bearer ${process.env.PINATA_JWT_KEY}`,
          ...formData.getHeaders(),
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      }
    );

    const ipfsHash = pinataResponse.data.IpfsHash;
    console.log(`✅ Archivo subido a IPFS: ${ipfsHash}`);

    // ==========================================
    // 2. REGISTRAR EN BLOCKCHAIN (SEPOLIA)
    // ==========================================
    
    // Configurar provider y wallet
    const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
    const wallet = new ethers.Wallet(process.env.BACKEND_PRIVATE_KEY, provider);
    
    // Crear instancia del contrato
    const contract = new ethers.Contract(
      process.env.CONTRACT_ADDRESS,
      CONTRACT_ABI,
      wallet
    );

    console.log(`📝 Registrando en blockchain...`);

    // Llamar a la función uploadEvidence del smart contract
    const tx = await contract.uploadEvidence(
      caseIdentifier,
      ipfsHash,
      req.file.originalname,
      req.file.mimetype
    );

    console.log(`⏳ Transacción enviada: ${tx.hash}`);
    console.log(`⏳ Esperando confirmación...`);

    // Esperar confirmación
    const receipt = await tx.wait();

    console.log(`✅ Transacción confirmada en el bloque: ${receipt.blockNumber}`);

    // Responder al frontend
    res.json({
      success: true,
      message: 'Evidencia subida exitosamente',
      data: {
        cid: ipfsHash,
        ipfsUrl: `https://gateway.pinata.cloud/ipfs/${ipfsHash}`,
        transactionHash: tx.hash,
        blockNumber: receipt.blockNumber,
        caseIdentifier: caseIdentifier,
        fileName: req.file.originalname,
        fileType: req.file.mimetype,
      }
    });

  } catch (error) {
    console.error('❌ Error en uploadEvidence:', error);

    // Manejar diferentes tipos de errores
    if (error.response) {
      // Error de Pinata
      return res.status(500).json({
        success: false,
        error: 'Error al subir archivo a IPFS',
        details: error.response.data
      });
    } else if (error.code) {
      // Error de Ethers.js
      return res.status(500).json({
        success: false,
        error: 'Error al registrar en blockchain',
        details: error.message
      });
    } else {
      // Error genérico
      return res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
        details: error.message
      });
    }
  }
};

/**
 * Obtener todas las evidencias registradas
 * GET /api/evidence
 */
const getAllEvidence = async (req, res) => {
  try {
    console.log('📖 Obteniendo todas las evidencias...');

    // Configurar provider (solo lectura, no necesita wallet)
    const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
    
    // Crear instancia del contrato (solo lectura)
    const contract = new ethers.Contract(
      process.env.CONTRACT_ADDRESS,
      CONTRACT_ABI,
      provider
    );

    // Obtener el total de evidencias
    const count = await contract.getEvidenceCount();
    const totalCount = Number(count);

    console.log(`📊 Total de evidencias: ${totalCount}`);

    if (totalCount === 0) {
      return res.json({
        success: true,
        count: 0,
        data: []
      });
    }

    // Obtener todas las evidencias
    const evidences = [];
    
    for (let i = 1; i <= totalCount; i++) {
      const evidence = await contract.getEvidence(i);
      
      // Formatear la evidencia
      evidences.push({
        id: Number(evidence.id),
        caseIdentifier: evidence.caseIdentifier,
        fileCid: evidence.fileCid,
        fileName: evidence.fileName,
        fileType: evidence.fileType,
        uploader: evidence.uploader,
        timestamp: Number(evidence.timestamp),
        date: new Date(Number(evidence.timestamp) * 1000).toISOString(),
        ipfsUrl: `https://gateway.pinata.cloud/ipfs/${evidence.fileCid}`
      });
    }

    console.log(`✅ Evidencias obtenidas: ${evidences.length}`);

    // Responder con todas las evidencias
    res.json({
      success: true,
      count: totalCount,
      data: evidences
    });

  } catch (error) {
    console.error('❌ Error en getAllEvidence:', error);

    res.status(500).json({
      success: false,
      error: 'Error al obtener evidencias',
      details: error.message
    });
  }
};

/**
 * Obtener una evidencia específica por ID
 * GET /api/evidence/:id
 */
const getEvidenceById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'ID de evidencia inválido'
      });
    }

    console.log(`📖 Obteniendo evidencia #${id}...`);

    // Configurar provider
    const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
    const contract = new ethers.Contract(
      process.env.CONTRACT_ADDRESS,
      CONTRACT_ABI,
      provider
    );

    // Obtener la evidencia
    const evidence = await contract.getEvidence(id);

    // Verificar si existe
    if (Number(evidence.id) === 0) {
      return res.status(404).json({
        success: false,
        error: 'Evidencia no encontrada'
      });
    }

    // Formatear y responder
    res.json({
      success: true,
      data: {
        id: Number(evidence.id),
        caseIdentifier: evidence.caseIdentifier,
        fileCid: evidence.fileCid,
        fileName: evidence.fileName,
        fileType: evidence.fileType,
        uploader: evidence.uploader,
        timestamp: Number(evidence.timestamp),
        date: new Date(Number(evidence.timestamp) * 1000).toISOString(),
        ipfsUrl: `https://gateway.pinata.cloud/ipfs/${evidence.fileCid}`
      }
    });

  } catch (error) {
    console.error('❌ Error en getEvidenceById:', error);

    res.status(500).json({
      success: false,
      error: 'Error al obtener evidencia',
      details: error.message
    });
  }
};

module.exports = {
  uploadEvidence,
  getAllEvidence,
  getEvidenceById
};
