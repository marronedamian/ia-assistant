console.log("✅ render.js cargado");

let isListening = false;
let qaHistory = [];
let showAll = false;

const API_BASE = "http://localhost:5054";

function setStatus(text) {
  document.getElementById("status").innerText = text;
  console.log("📣 Estado:", text);
}

function setTranscription(text) {
  const el = document.getElementById("transcription");
  el.innerHTML = text
    ? `<p>${text}</p>`
    : `<p class="empty-state">Sin texto aún.</p>`;
}

function parseMarkdownToHTML(markdown) {
  return marked.parse(markdown);
}

function setResponse(text) {
  const el = document.getElementById("gpt-response");
  if (!text) {
    el.innerHTML = `<p class="empty-state">Sin respuesta.</p>`;
    return;
  }
  const formatted = parseMarkdownToHTML(text);
  el.innerHTML = `<article class="markdown-body">${formatted}</article>`;
  if (typeof Prism !== "undefined") {
    Prism.highlightAll();
  }
}

function addQAItem(corrected, response) {
  qaHistory.push({
    title: capitalizeText(corrected || "Sin corrección"),
    response: response || "⚠️ Sin respuesta",
  });
  renderQAList();
  setResponse(response);
}

function renderQAList() {
  const container = document.getElementById("qa-history");
  container.innerHTML = "";

  if (qaHistory.length === 0) {
    container.innerHTML = `<p class="empty-state">Sin historial aún.</p>`;
    return;
  }

  const maxVisible = 2;
  const shouldCollapse = qaHistory.length > maxVisible;
  const startIndex = shouldCollapse && !showAll ? qaHistory.length - maxVisible : 0;
  const visibleItems = qaHistory.slice(startIndex);

  visibleItems.forEach((item, i) => {
    const index = startIndex + i;
    const li = document.createElement("li");
    li.className = "qa-card";
    li.style.cursor = "pointer";
    li.innerHTML = `
      <div class="qa-q"><i class="fas fa-comment"></i> ${item.title}</div>
      <div class="qa-hint">Haz clic para ver la respuesta completa</div>
    `;
    li.onclick = () => selectQA(index);
    container.appendChild(li);
  });

  if (shouldCollapse) {
    const toggleBtn = document.createElement("button");
    toggleBtn.className = "toggle-history-btn";
    toggleBtn.textContent = showAll ? "Ver menos" : "Ver más";
    toggleBtn.style.marginTop = "10px";
    toggleBtn.style.padding = "6px 12px";
    toggleBtn.style.border = "none";
    toggleBtn.style.borderRadius = "4px";
    toggleBtn.style.backgroundColor = "#007bff";
    toggleBtn.style.color = "#fff";
    toggleBtn.style.cursor = "pointer";
    toggleBtn.onmouseenter = () => toggleBtn.style.opacity = "0.85";
    toggleBtn.onmouseleave = () => toggleBtn.style.opacity = "1";
    toggleBtn.onclick = () => {
      showAll = !showAll;
      renderQAList();
    };
    container.appendChild(toggleBtn);
  }
}

function selectQA(index) {
  const item = qaHistory[index];
  setResponse(item.response);
}

function clearAll() {
  console.log("🧹 Limpiar");
  isListening = false;
  setTranscription("Presiona iniciar para comenzar a transcribir.");
  setResponse("La respuesta aparecerá aquí después de detener.");
  setStatus("🧹 Sistema limpio");

  fetch(`${API_BASE}/clear`, { method: "POST" })
    .then(() => setStatus("✅ Sistema listo"))
    .catch(() => setStatus("❌ Error al limpiar"));
}

function startListening() {
  if (isListening) return;
  console.log("▶️ Iniciando grabación");
  isListening = true;
  setStatus("🎙️ Grabando...");

  fetch(`${API_BASE}/start`, { method: "POST" })
    .then(() => setStatus("🟢 Grabando audio..."))
    .catch(() => {
      setStatus("❌ Error al iniciar");
      isListening = false;
    });
}

function stopListening() {
  if (!isListening) return;
  console.log("⏹️ Deteniendo grabación");
  isListening = false;
  setStatus("🛑 Procesando...");

  fetch(`${API_BASE}/stop`, { method: "POST" })
    .then(res => res.json())
    .then(data => {
      setStatus("✅ Listo");
      setTranscription(data.transcription || "");
      console.log("✅ Respuesta:", data);
      addQAItem(data.corrected || data.transcription || "Sin texto", data.response || "⚠️ Sin respuesta");
    })
    .catch(() => {
      setStatus("❌ Error al detener");
      setResponse("⚠️ Error al obtener la respuesta GPT");
    });
}

function reprocessGPT() {
  console.log("🔁 Reprocesando GPT");
  setStatus("🔄 Reprocesando...");

  fetch(`${API_BASE}/reprocess`, { method: "POST" })
    .then(res => res.json())
    .then(data => {
      setResponse(data.response);
      setStatus("✅ GPT actualizado");
    })
    .catch(() => {
      setResponse("⚠️ Error al reprocesar GPT");
      setStatus("❌ Error");
    });
}

function playAudio() {
  console.log("🔊 Reproduciendo audio...");
  setStatus("🎧 Reproduciendo audio...");

  const audio = new Audio(`${API_BASE}/audio`);
  audio.play()
    .then(() => console.log("▶️ Reproducción iniciada."))
    .catch((err) => {
      console.error("❌ Error al reproducir audio:", err);
      setStatus("❌ No se pudo reproducir el audio");
    });

  audio.onended = () => setStatus("✅ Reproducción finalizada");
}

function capitalizeText(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

window.startListening = startListening;
window.stopListening = stopListening;
window.clearAll = clearAll;
window.reprocessGPT = reprocessGPT;
window.playAudio = playAudio;

window.onload = () => {
  setStatus("Sistema listo");
  setTranscription("Presiona iniciar para comenzar a transcribir.");
  setResponse("La respuesta aparecerá aquí después de detener.");
};
