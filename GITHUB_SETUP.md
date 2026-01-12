# Guía para Subir el Proyecto a GitHub

## ✅ Estado Actual

El repositorio Git ya está inicializado y el commit inicial está hecho.

## 📋 Pasos para Subir a GitHub

### 1. Crear el Repositorio en GitHub

1. Ve a [GitHub](https://github.com) e inicia sesión
2. Haz clic en el botón **"+"** en la esquina superior derecha
3. Selecciona **"New repository"**
4. Completa el formulario:
   - **Repository name**: `facial-recognition` (o el nombre que prefieras)
   - **Description**: "Aplicación de detección de sonrisa y parpadeo usando TensorFlow.js y MediaPipe"
   - **Visibility**: Elige **Public** o **Private**
   - ⚠️ **NO marques** "Initialize this repository with a README" (ya tenemos uno)
   - ⚠️ **NO agregues** .gitignore ni licencia (ya están configurados)
5. Haz clic en **"Create repository"**

### 2. Conectar el Repositorio Local con GitHub

Después de crear el repositorio en GitHub, verás una página con instrucciones. Ejecuta estos comandos:

```bash
# Asegúrate de estar en el directorio del proyecto
cd /Users/adrgon/dev/facial_recognition/facial-recognition

# Agrega el repositorio remoto (reemplaza TU_USUARIO con tu usuario de GitHub)
git remote add origin https://github.com/TU_USUARIO/facial-recognition.git

# O si prefieres usar SSH (requiere configuración previa):
# git remote add origin git@github.com:TU_USUARIO/facial-recognition.git

# Verifica que el remoto se agregó correctamente
git remote -v
```

### 3. Subir el Código a GitHub

```bash
# Sube el código a la rama main
git push -u origin main
```

Si es la primera vez que usas GitHub desde esta máquina, es posible que te pida autenticarte.

### 4. Verificar

Ve a tu repositorio en GitHub y verifica que todos los archivos se hayan subido correctamente.

## 🔄 Comandos Útiles para el Futuro

### Subir cambios

```bash
# Ver qué archivos han cambiado
git status

# Agregar archivos modificados
git add .

# O agregar archivos específicos
git add archivo1.ts archivo2.ts

# Hacer commit
git commit -m "Descripción de los cambios"

# Subir a GitHub
git push
```

### Ver el historial

```bash
# Ver commits
git log --oneline

# Ver cambios en un archivo específico
git diff archivo.ts
```

### Crear una nueva rama

```bash
# Crear y cambiar a una nueva rama
git checkout -b nombre-de-la-rama

# Subir la nueva rama
git push -u origin nombre-de-la-rama
```

## 🔐 Autenticación con GitHub

### Opción 1: Personal Access Token (Recomendado)

1. Ve a GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Genera un nuevo token con permisos `repo`
3. Usa el token como contraseña cuando Git te lo pida

### Opción 2: SSH Keys

1. Genera una clave SSH:
   ```bash
   ssh-keygen -t ed25519 -C "tu-email@example.com"
   ```
2. Agrega la clave pública a GitHub: Settings → SSH and GPG keys
3. Usa la URL SSH al agregar el remoto:
   ```bash
   git remote add origin git@github.com:TU_USUARIO/facial-recognition.git
   ```

## 📝 Archivos que NO se Subirán

Gracias al `.gitignore`, estos archivos/folders NO se subirán a GitHub:
- `node_modules/` - Dependencias de npm
- `www/` - Build output
- `dist/` - Build output
- `android/` - Proyecto Android (se genera localmente)
- `ios/` - Proyecto iOS (se genera localmente)
- `.DS_Store` - Archivos del sistema
- Archivos de configuración del IDE

## 🎯 Siguiente Paso

Una vez que hayas subido el código, puedes:
- Agregar una descripción al repositorio
- Configurar GitHub Pages si quieres mostrar una demo
- Agregar issues y proyectos para gestionar el desarrollo
- Configurar GitHub Actions para CI/CD

## ⚠️ Nota Importante

**NO subas**:
- Archivos con información sensible (API keys, passwords)
- Archivos de build grandes
- El proyecto Android/iOS completo (se generan con `npx cap add`)

El `.gitignore` ya está configurado para excluir estos archivos automáticamente.

