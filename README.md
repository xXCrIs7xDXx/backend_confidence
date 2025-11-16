# Backend - API de Evidencia Segura 🔐

Backend Node.js con Express que actúa como intermediario entre el frontend y el smart contract de Ethereum para el sistema de "Evidencia Segura".

## 🚀 Características

- **Express.js**: API REST robusta
- **Ethers.js**: Interacción con smart contracts en Sepolia
- **Pinata**: Almacenamiento descentralizado en IPFS
- **Multer**: Manejo de archivos multimedia
- **CORS**: Configurado para desarrollo local

## 📋 Requisitos Previos

- Node.js v18+ instalado
- Cuenta en [Pinata](https://pinata.cloud/) (para IPFS)
- Cuenta en [Alchemy](https://www.alchemy.com/) o [Infura](https://infura.io/) (para Sepolia RPC)
- Wallet con ETH de Sepolia (obtener desde [faucet](https://sepoliafaucet.com/))

## ⚙️ Instalación

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   ```bash
   cp .env.example .env
   ```

3. **Editar `.env` con tus credenciales:**
   ```env
   PORT=5001
   SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/TU_API_KEY
   BACKEND_PRIVATE_KEY=tu_private_key_aqui
   CONTRACT_ADDRESS=0x...direccion_del_contrato_desplegado
   PINATA_JWT_KEY=tu_pinata_jwt_token
   ```

## 🏃 Ejecutar

### Desarrollo (con nodemon):
```bash
npm run dev
```

### Producción:
```bash
npm start
```

El servidor estará disponible en `http://localhost:5001`

## 📡 Endpoints

### 1. Subir Evidencia
**POST** `/api/upload`

**Body (multipart/form-data):**
- `file`: Archivo (video/audio/imagen/pdf)
- `caseIdentifier`: ID del caso (ej: "Caso-001")

**Respuesta:**
```json
{
  "success": true,
  "message": "Evidencia subida exitosamente",
  "data": {
    "cid": "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
    "ipfsUrl": "https://gateway.pinata.cloud/ipfs/Qm...",
    "transactionHash": "0x...",
    "blockNumber": 123456,
    "caseIdentifier": "Caso-001",
    "fileName": "evidencia.mp4",
    "fileType": "video/mp4"
  }
}
```

### 2. Obtener Todas las Evidencias
**GET** `/api/evidence`

**Respuesta:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "caseIdentifier": "Caso-001",
      "fileCid": "QmYwAPJzv...",
      "fileName": "video.mp4",
      "fileType": "video/mp4",
      "uploader": "0x...",
      "timestamp": 1700000000,
      "date": "2024-11-14T12:00:00.000Z",
      "ipfsUrl": "https://gateway.pinata.cloud/ipfs/Qm..."
    }
  ]
}
```

### 3. Obtener Evidencia por ID
**GET** `/api/evidence/:id`

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "caseIdentifier": "Caso-001",
    "fileCid": "QmYwAPJzv...",
    "fileName": "video.mp4",
    "fileType": "video/mp4",
    "uploader": "0x...",
    "timestamp": 1700000000,
    "date": "2024-11-14T12:00:00.000Z",
    "ipfsUrl": "https://gateway.pinata.cloud/ipfs/Qm..."
  }
}
```

## 🧪 Probar con cURL

### Subir evidencia:
```bash
curl -X POST http://localhost:5001/api/upload \
  -F "file=@/ruta/a/tu/video.mp4" \
  -F "caseIdentifier=Caso-001"
```

### Obtener todas las evidencias:
```bash
curl http://localhost:5001/api/evidence
```

## 🔒 Seguridad

⚠️ **IMPORTANTE:**
- **NUNCA** subas el archivo `.env` a GitHub
- **NUNCA** compartas tu `BACKEND_PRIVATE_KEY`
- En producción, implementa autenticación (JWT, OAuth, etc.)
- Considera usar variables de entorno del sistema en producción

## 📂 Estructura del Proyecto

```
backend/
├── controllers/
│   └── evidenceController.js    # Lógica de negocio
├── middleware/
│   └── multerConfig.js          # Configuración de Multer
├── routes/
│   └── api.js                   # Definición de rutas
├── .env.example                 # Plantilla de variables de entorno
├── .gitignore                   # Archivos a ignorar en git
├── package.json                 # Dependencias y scripts
├── server.js                    # Punto de entrada
└── README.md                    # Este archivo
```

## 🛠️ Tecnologías Utilizadas

- **Express.js**: Framework web
- **Ethers.js v6**: Interacción con Ethereum
- **Multer**: Manejo de archivos
- **Axios**: Cliente HTTP para Pinata
- **FormData**: Envío de archivos a Pinata
- **dotenv**: Gestión de variables de entorno
- **CORS**: Middleware para CORS

## 📝 Notas

- El backend actúa como intermediario seguro entre el frontend y el smart contract
- Los archivos se suben primero a IPFS (Pinata) y luego se registra el CID en blockchain
- El tamaño máximo de archivo está configurado en 100MB (puedes ajustarlo en `multerConfig.js`)
