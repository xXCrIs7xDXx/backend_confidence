# 🚀 Guía de Configuración - Backend de Evidencia Segura

Esta guía te ayudará a configurar y poner en marcha el backend paso a paso.

## 📋 Checklist de Prerequisitos

Antes de comenzar, asegúrate de tener:

- [ ] Node.js v18+ instalado ([Descargar](https://nodejs.org/))
- [ ] Git instalado
- [ ] Una wallet de Ethereum (MetaMask recomendado)
- [ ] ETH de prueba en Sepolia testnet
- [ ] Cuenta en Pinata
- [ ] Cuenta en Alchemy o Infura

---

## 🔧 Paso 1: Configurar Pinata (IPFS)

### 1.1 Crear cuenta en Pinata
1. Ve a [https://pinata.cloud/](https://pinata.cloud/)
2. Crea una cuenta gratuita
3. Verifica tu email

### 1.2 Generar API Key (JWT)
1. En el dashboard de Pinata, ve a **API Keys**
2. Click en **New Key**
3. Selecciona los permisos:
   - ✅ `pinFileToIPFS`
   - ✅ `pinJSONToIPFS`
4. Dale un nombre (ej: "EvidenciaSegura")
5. Click en **Create Key**
6. **⚠️ IMPORTANTE:** Copia el **JWT** (solo se muestra una vez)

📝 **Guarda el JWT en un lugar seguro**, lo necesitarás para el `.env`

---

## 🌐 Paso 2: Configurar RPC de Sepolia

### Opción A: Alchemy (Recomendado)

1. Ve a [https://www.alchemy.com/](https://www.alchemy.com/)
2. Crea una cuenta gratuita
3. Click en **Create App**
4. Configura:
   - **Name:** Evidencia Segura
   - **Chain:** Ethereum
   - **Network:** Sepolia
5. Click en **View Key**
6. Copia el **HTTPS** URL (ej: `https://eth-sepolia.g.alchemy.com/v2/ABC123...`)

### Opción B: Infura

1. Ve a [https://infura.io/](https://infura.io/)
2. Crea una cuenta gratuita
3. Crea un nuevo proyecto
4. Selecciona **Sepolia** en el dropdown
5. Copia el endpoint HTTPS

---

## 💰 Paso 3: Obtener ETH de Sepolia (Testnet)

Necesitas ETH de prueba para pagar las transacciones en Sepolia.

### 3.1 Faucets disponibles:

1. **Alchemy Sepolia Faucet** (requiere cuenta Alchemy)
   - URL: [https://sepoliafaucet.com/](https://sepoliafaucet.com/)
   - Proporciona tu dirección de wallet
   - Recibirás ~0.5 ETH

2. **Infura Sepolia Faucet**
   - URL: [https://www.infura.io/faucet/sepolia](https://www.infura.io/faucet/sepolia)

3. **Google Cloud Sepolia Faucet**
   - URL: [https://cloud.google.com/application/web3/faucet/ethereum/sepolia](https://cloud.google.com/application/web3/faucet/ethereum/sepolia)

💡 **Tip:** Puedes usar múltiples faucets si necesitas más ETH

---

## 🔐 Paso 4: Exportar Private Key de tu Wallet

### Desde MetaMask:

1. Abre MetaMask
2. Click en los 3 puntos (⋮) → **Account Details**
3. Click en **Show Private Key**
4. Ingresa tu contraseña de MetaMask
5. **⚠️ COPIA LA PRIVATE KEY** (nunca la compartas)

⚠️ **IMPORTANTE DE SEGURIDAD:**
- Esta private key es SOLO para desarrollo/testing
- NO uses una wallet con fondos reales
- NO la subas a GitHub ni la compartas
- Considera crear una wallet separada solo para desarrollo

---

## 📦 Paso 5: Instalar Dependencias

Abre una terminal en la carpeta `backend/` y ejecuta:

```bash
npm install
```

Esto instalará todas las dependencias necesarias:
- express
- cors
- dotenv
- ethers
- multer
- axios
- form-data

---

## ⚙️ Paso 6: Configurar Variables de Entorno

### 6.1 Copiar archivo de ejemplo:

```bash
cp .env.example .env
```

### 6.2 Editar `.env` con tus credenciales:

```env
# Puerto del servidor
PORT=5001

# Sepolia RPC URL (de Alchemy o Infura)
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/TU_API_KEY_AQUI

# Private Key de tu wallet (la que será owner del contrato)
BACKEND_PRIVATE_KEY=tu_private_key_sin_0x_aqui

# Dirección del contrato desplegado (lo obtendrás después)
CONTRACT_ADDRESS=0x...

# Pinata JWT Token
PINATA_JWT_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 6.3 Verificar configuración:

✅ Asegúrate de que:
- El `SEPOLIA_RPC_URL` sea válido
- El `BACKEND_PRIVATE_KEY` NO tenga el prefijo `0x`
- El `PINATA_JWT_KEY` esté completo
- El archivo `.env` NO esté en git (debe estar en `.gitignore`)

---

## 📄 Paso 7: Desplegar el Smart Contract

Antes de iniciar el backend, necesitas desplegar el contrato en Sepolia.

### 7.1 Ve a la carpeta del smart contract:

```bash
cd ../smartcontract
```

### 7.2 Compila el contrato:

```bash
forge build
```

### 7.3 Configura las variables de entorno para Foundry:

Crea un archivo `.env` en `smartcontract/`:

```env
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/TU_API_KEY
PRIVATE_KEY=tu_private_key_sin_0x
ETHERSCAN_API_KEY=tu_etherscan_api_key_opcional
```

### 7.4 Despliega el contrato:

```bash
forge script script/Deploy.s.sol --rpc-url $SEPOLIA_RPC_URL --private-key $PRIVATE_KEY --broadcast
```

### 7.5 Copia la dirección del contrato:

Después del despliegue, verás algo como:

```
== Logs ==
Contract deployed at: 0x1234567890abcdef...
```

**⚠️ COPIA ESA DIRECCIÓN** y actualiza el `CONTRACT_ADDRESS` en `backend/.env`

---

## 🚀 Paso 8: Iniciar el Servidor

Regresa a la carpeta del backend:

```bash
cd ../backend
```

### Modo desarrollo (con auto-reload):

```bash
npm run dev
```

### Modo producción:

```bash
npm start
```

Si todo está bien, verás:

```
✅ Servidor corriendo en http://localhost:5001
📝 Endpoints disponibles:
   - POST /api/upload
   - GET /api/evidence
```

---

## 🧪 Paso 9: Probar la API

### Opción A: Usar el script de prueba

```bash
node test-api.js
```

### Opción B: Usar cURL

#### Obtener todas las evidencias:
```bash
curl http://localhost:5001/api/evidence
```

#### Subir una evidencia:
```bash
curl -X POST http://localhost:5001/api/upload \
  -F "file=@ruta/a/tu/archivo.mp4" \
  -F "caseIdentifier=Caso-001"
```

### Opción C: Usar Postman o Thunder Client

1. **GET** `http://localhost:5001/api/evidence`
2. **POST** `http://localhost:5001/api/upload`
   - Body: form-data
   - Key: `file` (tipo: File)
   - Key: `caseIdentifier` (tipo: Text, valor: "Caso-001")

---

## ✅ Checklist Final

Verifica que todo funcione:

- [ ] El servidor inicia sin errores
- [ ] Puedes obtener la lista de evidencias (aunque esté vacía)
- [ ] Puedes subir un archivo de prueba
- [ ] El archivo se sube a IPFS (Pinata)
- [ ] La transacción se registra en Sepolia
- [ ] Recibes un hash de transacción y un CID de IPFS

---

## 🐛 Solución de Problemas Comunes

### Error: "Cannot find module 'express'"
```bash
npm install
```

### Error: "Invalid API Key" (Pinata)
- Verifica que el `PINATA_JWT_KEY` esté completo y correcto
- No debe tener espacios ni saltos de línea

### Error: "Insufficient funds"
- Necesitas ETH de Sepolia en tu wallet
- Usa los faucets mencionados arriba

### Error: "Invalid address" (Contract)
- Asegúrate de haber desplegado el contrato primero
- Verifica que `CONTRACT_ADDRESS` esté correcto en `.env`

### Error: "Network error"
- Verifica que `SEPOLIA_RPC_URL` sea válido
- Intenta con otro proveedor RPC (Alchemy/Infura)

### El servidor no inicia
- Verifica que el puerto 5001 no esté en uso
- Cambia el `PORT` en `.env` si es necesario

---

## 📚 Recursos Adicionales

- **Ethers.js Docs:** [https://docs.ethers.org/v6/](https://docs.ethers.org/v6/)
- **Pinata Docs:** [https://docs.pinata.cloud/](https://docs.pinata.cloud/)
- **Sepolia Explorer:** [https://sepolia.etherscan.io/](https://sepolia.etherscan.io/)
- **Foundry Book:** [https://book.getfoundry.sh/](https://book.getfoundry.sh/)

---

## 🎉 ¡Listo!

Si llegaste hasta aquí, tu backend está completamente configurado y funcionando.

Próximos pasos sugeridos:
1. Integrar con el frontend (Next.js/React)
2. Implementar autenticación
3. Agregar validaciones adicionales
4. Optimizar el manejo de errores
5. Implementar rate limiting
