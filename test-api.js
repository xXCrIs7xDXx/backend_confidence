/**
 * Script de prueba para el backend
 * Ejecutar con: node test-api.js
 */

const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_URL = 'http://localhost:5001/api';

// Colores para consola
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

async function testGetAllEvidence() {
  try {
    console.log(`\n${colors.blue}========================================`);
    console.log('📋 TEST: Obtener todas las evidencias');
    console.log(`========================================${colors.reset}\n`);

    const response = await axios.get(`${API_URL}/evidence`);
    
    console.log(`${colors.green}✅ Respuesta exitosa:${colors.reset}`);
    console.log(JSON.stringify(response.data, null, 2));
    
    return response.data;
  } catch (error) {
    console.error(`${colors.red}❌ Error:${colors.reset}`, error.response?.data || error.message);
    return null;
  }
}

async function testGetEvidenceById(id) {
  try {
    console.log(`\n${colors.blue}========================================`);
    console.log(`📄 TEST: Obtener evidencia #${id}`);
    console.log(`========================================${colors.reset}\n`);

    const response = await axios.get(`${API_URL}/evidence/${id}`);
    
    console.log(`${colors.green}✅ Respuesta exitosa:${colors.reset}`);
    console.log(JSON.stringify(response.data, null, 2));
    
    return response.data;
  } catch (error) {
    console.error(`${colors.red}❌ Error:${colors.reset}`, error.response?.data || error.message);
    return null;
  }
}

async function testUploadEvidence(filePath, caseIdentifier) {
  try {
    console.log(`\n${colors.blue}========================================`);
    console.log('📤 TEST: Subir evidencia');
    console.log(`========================================${colors.reset}\n`);

    // Verificar que el archivo existe
    if (!fs.existsSync(filePath)) {
      console.error(`${colors.red}❌ Error: El archivo no existe: ${filePath}${colors.reset}`);
      console.log(`\n${colors.yellow}💡 Tip: Crea un archivo de prueba o cambia la ruta${colors.reset}`);
      return null;
    }

    const formData = new FormData();
    formData.append('file', fs.createReadStream(filePath));
    formData.append('caseIdentifier', caseIdentifier);

    console.log(`📁 Archivo: ${path.basename(filePath)}`);
    console.log(`📋 Caso: ${caseIdentifier}`);
    console.log(`⏳ Subiendo a IPFS y registrando en blockchain...\n`);

    const response = await axios.post(`${API_URL}/upload`, formData, {
      headers: {
        ...formData.getHeaders(),
      },
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });
    
    console.log(`${colors.green}✅ Evidencia subida exitosamente:${colors.reset}`);
    console.log(JSON.stringify(response.data, null, 2));
    
    return response.data;
  } catch (error) {
    console.error(`${colors.red}❌ Error:${colors.reset}`, error.response?.data || error.message);
    return null;
  }
}

async function checkServerStatus() {
  try {
    const response = await axios.get('http://localhost:5001/');
    console.log(`${colors.green}✅ Servidor activo:${colors.reset}`, response.data.message);
    return true;
  } catch (error) {
    console.error(`${colors.red}❌ Servidor no disponible en http://localhost:5001${colors.reset}`);
    console.log(`\n${colors.yellow}💡 Asegúrate de iniciar el servidor con: npm start${colors.reset}\n`);
    return false;
  }
}

// Función principal
async function main() {
  console.log(`\n${colors.blue}╔════════════════════════════════════════╗`);
  console.log(`║  🧪 TEST - API de Evidencia Segura   ║`);
  console.log(`╚════════════════════════════════════════╝${colors.reset}\n`);

  // Verificar que el servidor esté activo
  const serverActive = await checkServerStatus();
  if (!serverActive) {
    return;
  }

  // Esperar un momento
  await new Promise(resolve => setTimeout(resolve, 1000));

  // TEST 1: Obtener todas las evidencias
  await testGetAllEvidence();

  // TEST 2: Obtener evidencia por ID (si existe)
  await new Promise(resolve => setTimeout(resolve, 1000));
  await testGetEvidenceById(1);

  // TEST 3: Subir evidencia (comentado por defecto)
  // Descomentar y ajustar la ruta del archivo si quieres probar el upload
  /*
  await new Promise(resolve => setTimeout(resolve, 1000));
  await testUploadEvidence(
    './test-files/video-prueba.mp4', // Cambia esta ruta
    'Caso-Test-001'
  );
  */

  console.log(`\n${colors.blue}========================================`);
  console.log('✅ Tests completados');
  console.log(`========================================${colors.reset}\n`);
}

// Ejecutar
main().catch(console.error);
