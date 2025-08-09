import sounddevice as sd
import numpy as np
import whisper
import torch
import openai
import os
import soundfile as sf

openai.api_key = os.getenv("OPENAI_API_KEY")

whisper_device = "cuda" if torch.cuda.is_available() else "cpu"
model = whisper.load_model("turbo", device=whisper_device)

sample_rate = 16000
AUDIO_INPUT_INDEX = 8

is_recording = False
audio_buffer = []
gpt_response = {"text": "", "corrected": ""}
transcript = {"text": ""}


def reset_transcript():
    transcript["text"] = ""
    gpt_response["text"] = ""
    gpt_response["corrected"] = ""
    audio_buffer.clear()


def audio_callback(indata, frames, time_info, status):
    if status:
        print("⚠️ Audio error:", status)
    if is_recording:
        audio_buffer.append(indata.copy())


def start_recording():
    global is_recording, stream
    reset_transcript()
    is_recording = True

    try:
        stream = sd.InputStream(
            samplerate=sample_rate,
            channels=1,
            dtype="float32",
            callback=audio_callback,
            blocksize=1024,
            device=AUDIO_INPUT_INDEX,
            latency="low"
        )
        stream.start()
        print("🎙️ Grabación iniciada...")
    except Exception as e:
        print("❌ Error al iniciar grabación:", e)


def stop_recording():
    global is_recording, stream
    is_recording = False

    try:
        stream.stop()
        stream.close()
        print("🛑 Grabación detenida.")
    except Exception as e:
        print("❌ Error al detener:", e)

    full_audio = np.concatenate(audio_buffer, axis=0).flatten()
    print("📦 Tamaño audio:", full_audio.shape)

    sf.write("ultima_grabacion.wav", full_audio, sample_rate)
    print("💾 Audio guardado.")

    # Transcripción inmediata
    result = model.transcribe(full_audio, language="es", fp16=(whisper_device == "cuda"))
    text = result.get("text", "").strip()
    transcript["text"] = text
    print("📝 Transcripción:", text)

    if not text:
        return "", "", "⚠️ No se detectó audio."

    # Corrección + Respuesta GPT
    corrected = gpt_correction(text)
    gpt_response["corrected"] = corrected
    print("✅ Corregido:", corrected)

    response = gpt_answer(corrected)
    gpt_response["text"] = response
    print("🤖 GPT:", response)

    return text, corrected, response


def gpt_correction(text):
    if not text or len(text.split()) < 2:
        return text
    try:
        response = openai.ChatCompletion.create(
            model="gpt-4.1-nano",
            messages=[{
                "role": "system",
                "content": "Corrige errores de transcripción. No expliques. No reformules. Solo corrige. Entiende la pregunta, el contexto."
            }, {
                "role": "user", "content": text
            }],
            temperature=0,
            max_tokens=200
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        print("❌ Error GPT Correction:", e)
        return text


def gpt_answer(text):
    try:
        response = openai.ChatCompletion.create(
            model="gpt-4.1-nano",
            messages=[{
                "role": "system",
                "content": "Eres experto en Todo. Sé claro, breve y técnico. Usa ejemplos , inventa casos de uso para explicar tus respuestas."
            }, {
                "role": "user", "content": text
            }],
            temperature=0.2,
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        print("❌ Error GPT Respuesta:", e)
        return "❌ Error al generar respuesta."


def get_transcript():
    return transcript["text"]

def get_response():
    return gpt_response["text"]

def get_corrected():
    corrected = get_transcript()
    if not corrected:
        return "No hay historial."
    return gpt_response["corrected"]

def reprocess_gpt():
    text = get_transcript()
    if not text:
        return "No hay transcripción previa."
    corrected = gpt_correction(text)
    gpt_response["corrected"] = corrected
    gpt_response["text"] = gpt_answer(corrected)
    return gpt_response["text"]
