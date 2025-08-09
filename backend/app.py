from flask import Flask, jsonify, request, send_file
from flask_cors import CORS
from transcriber import (
    start_recording,
    stop_recording,
    reset_transcript,
    reprocess_gpt,
    get_transcript,
    get_response,
    get_corrected
)
import openai
import os
from dotenv import load_dotenv

load_dotenv()
openai.api_key = os.getenv("OPENAI_API_KEY")

app = Flask(__name__)
CORS(app, origins=["*"])
recording_status = {"active": False}


@app.route("/start", methods=["POST"])
def start():
    if not recording_status["active"]:
        recording_status["active"] = True
        start_recording()
        return jsonify({"status": "recording started"})
    return jsonify({"status": "already recording"})


@app.route("/stop", methods=["POST"])
def stop():
    if not recording_status["active"]:
        return jsonify({"status": "was not recording"})

    recording_status["active"] = False
    transcription, corrected, response = stop_recording()
    return jsonify({
        "status": "recording stopped",
        "transcription": transcription,
        "corrected": corrected,
        "response": response
    })


@app.route("/reprocess", methods=["POST"])
def reprocess():
    result = reprocess_gpt()
    return jsonify({"response": result})


@app.route("/audio", methods=["GET"])
def get_audio():
    path = "ultima_grabacion.wav"
    if os.path.exists(path):
        return send_file(path, mimetype="audio/wav")
    return jsonify({"error": "Archivo no encontrado"}), 404


@app.route("/clear", methods=["POST"])
def clear():
    reset_transcript()
    return jsonify({"status": "cleared"})


if __name__ == "__main__":
    print("🚀 Servidor corriendo en http://localhost:5054")
    app.run(host="0.0.0.0", port=5054, threaded=True)
