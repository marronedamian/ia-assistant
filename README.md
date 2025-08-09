# 🧠 IA Assistant

Asistente inteligente de transcripción y análisis de audio con interfaz web.

Este proyecto combina un backend en Python para procesar archivos de audio (.wav), transcribirlos y analizarlos, junto con un frontend web simple para subir y visualizar resultados. Ideal para asistentes personales, grabaciones de entrevistas o cualquier flujo de trabajo basado en voz.

---

## 🚀 Tecnologías

### Backend
- Python 3
- Transcripción automática (puede integrar Whisper, SpeechRecognition, etc.)
- Flask (o similar, configurable)
- Archivos `.wav` como entrada
- Manejo de `.env` para configuración

### Frontend
- HTML + CSS + JS vanilla
- Interfaz simple y amigable

---

## 📁 Estructura del proyecto

```
backend/
├── app.py               # Lógica principal del backend
├── transcriber.py       # Módulo de transcripción
├── input.wav            # Archivo de audio de entrada
├── ultima_grabacion.wav # Archivo generado
├── .env                 # Configuración sensible
└── requirements.txt     # Dependencias Python

frontend/
├── index.html
├── main.js
├── renderer.js
└── styles.css

venv/                    # Entorno virtual (ignorado por git)
node_modules/            # Dependencias JS (ignorado por git)
```

---

## ⚙️ Instalación rápida

```bash
# Clonar el repositorio
git clone https://github.com/marronedamian/ia-assistant.git
cd ia-assistant

# Backend
python3 -m venv venv
source venv/bin/activate
pip install -r backend/requirements.txt

# Frontend
cd frontend
npm install   # si aplicara (opcional)
```

---

## 📌 Notas
- Los archivos `.wav` no se suben al repositorio.
- El archivo `.env` debe configurarse manualmente.

---

## 🧪 Ideas futuras
- Soporte para múltiples idiomas.
- Interfaz más moderna con framework JS.
- Envío automático de resultados vía email o API.

---

## 📄 Licencia

MIT © [Damian Marrone](https://github.com/marronedamian)