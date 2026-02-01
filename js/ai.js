async function prosesAI() {
  const prompt = document.getElementById("promptInput").value;

  if (!prompt) {
    alert("Silakan masukkan perintah AI terlebih dahulu!");
    return;
  }

  const btn = document.getElementById("btnAI");
  btn.innerText = "Memproses...";
  btn.disabled = true;

  try {
    const response = await fetch("https://asisten-guru-ai.rendirahadian92.workers.dev/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt: prompt })
    });

    const result = await response.json();

    document.getElementById("output").innerText = 
      result?.choices?.[0]?.message?.content || "Tidak ada output dari AI.";
  } catch (error) {
    document.getElementById("output").innerText = "Error: " + error;
  }

  btn.innerText = "Proses AI";
  btn.disabled = false;
}

