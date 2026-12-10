(() => {
  "use strict";
  const API_URL = (window.APP_CONFIG && window.APP_CONFIG.API_URL || "").replace(/\/+$/, "");
  const MAX_SIDE = 1024;          // shrink big phone photos before upload
  const TIMEOUT_MS = 90000;       // free servers can take ~1 min to wake up
  const WAKE_HINT_MS = 6000;

  const T = {
    en: {
      title: "Crop Disease Advisor",
      lead: "Take a clear photo of one affected leaf, close up and in good light.",
      frameHint: "Your leaf photo will appear here",
      takePhoto: "Take photo", choosePhoto: "Choose from gallery", check: "Check disease",
      symptoms: "Symptoms", treatment: "What to do", prevention: "Prevention",
      alsoPossible: "Also possible", again: "Check another leaf",
      analysing: "Checking your leaf...", waking: "The server is waking up. This can take up to a minute.",
      pickFirst: "Choose or take a photo first.",
      healthy: "Looks healthy", sick: "Disease found", unsure: "Not sure",
      conf: ["Very likely", "Likely", "Possible"],
      unsureMsg: "The photo is not clear enough. Take a close, sharp photo of one leaf in daylight and try again.",
      errNetwork: "Could not reach the server. Check your internet connection and try again.",
      errTimeout: "The server took too long to answer. Please try again.",
      errBad: "This file could not be used. Please choose a JPG or PNG photo.",
      errServer: "Something went wrong on the server. Please try again.",
      disclaimer: "This is automated guidance only. Please confirm with your local agriculture officer before applying any treatment.",
      demo: "Demo mode: the real model is not connected yet, so this result is not real."
    },
    hi: {
      title: "फसल रोग सलाहकार",
      lead: "एक प्रभावित पत्ती की पास से, अच्छी रोशनी में साफ़ फ़ोटो लें।",
      frameHint: "आपकी पत्ती की फ़ोटो यहाँ दिखेगी",
      takePhoto: "फ़ोटो लें", choosePhoto: "गैलरी से चुनें", check: "रोग जाँचें",
      symptoms: "लक्षण", treatment: "क्या करें", prevention: "रोकथाम",
      alsoPossible: "ये भी संभव", again: "दूसरी पत्ती जाँचें",
      analysing: "आपकी पत्ती की जाँच हो रही है...", waking: "सर्वर चालू हो रहा है। इसमें एक मिनट तक लग सकता है।",
      pickFirst: "पहले फ़ोटो चुनें या लें।",
      healthy: "स्वस्थ दिखती है", sick: "रोग मिला", unsure: "पक्का नहीं",
      conf: ["बहुत संभावना", "संभावना", "हो सकता है"],
      unsureMsg: "फ़ोटो साफ़ नहीं है। दिन की रोशनी में एक पत्ती की पास से साफ़ फ़ोटो लेकर फिर कोशिश करें।",
      errNetwork: "सर्वर से संपर्क नहीं हो सका। इंटरनेट जाँचकर फिर कोशिश करें।",
      errTimeout: "सर्वर ने जवाब देने में बहुत समय लिया। कृपया फिर कोशिश करें।",
      errBad: "यह फ़ाइल उपयोग नहीं हो सकी। कृपया JPG या PNG फ़ोटो चुनें।",
      errServer: "सर्वर पर कुछ गड़बड़ हुई। कृपया फिर कोशिश करें।",
      disclaimer: "यह केवल स्वचालित मार्गदर्शन है। कोई भी उपचार करने से पहले अपने स्थानीय कृषि अधिकारी से पुष्टि करें।",
      demo: "डेमो मोड: असली मॉडल अभी जुड़ा नहीं है, इसलिए यह परिणाम असली नहीं है।"
    },
    kn: {
      title: "ಬೆಳೆ ರೋಗ ಸಲಹೆಗಾರ",
      lead: "ಪೀಡಿತ ಎಲೆಯ ಹತ್ತಿರದಿಂದ, ಒಳ್ಳೆಯ ಬೆಳಕಿನಲ್ಲಿ ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆಯಿರಿ.",
      frameHint: "ನಿಮ್ಮ ಎಲೆಯ ಫೋಟೋ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ",
      takePhoto: "ಫೋಟೋ ತೆಗೆಯಿರಿ", choosePhoto: "ಗ್ಯಾಲರಿಯಿಂದ ಆಯ್ಕೆಮಾಡಿ", check: "ರೋಗ ಪರಿಶೀಲಿಸಿ",
      symptoms: "ಲಕ್ಷಣಗಳು", treatment: "ಏನು ಮಾಡಬೇಕು", prevention: "ತಡೆಗಟ್ಟುವಿಕೆ",
      alsoPossible: "ಇದೂ ಆಗಿರಬಹುದು", again: "ಇನ್ನೊಂದು ಎಲೆ ಪರಿಶೀಲಿಸಿ",
      analysing: "ನಿಮ್ಮ ಎಲೆಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...", waking: "ಸರ್ವರ್ ಪ್ರಾರಂಭವಾಗುತ್ತಿದೆ. ಒಂದು ನಿಮಿಷ ಬೇಕಾಗಬಹುದು.",
      pickFirst: "ಮೊದಲು ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ತೆಗೆಯಿರಿ.",
      healthy: "ಆರೋಗ್ಯಕರವಾಗಿ ಕಾಣುತ್ತದೆ", sick: "ರೋಗ ಪತ್ತೆಯಾಗಿದೆ", unsure: "ಖಚಿತವಿಲ್ಲ",
      conf: ["ಬಹಳ ಸಾಧ್ಯತೆ", "ಸಾಧ್ಯತೆ", "ಆಗಿರಬಹುದು"],
      unsureMsg: "ಫೋಟೋ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲ. ಹಗಲು ಬೆಳಕಿನಲ್ಲಿ ಒಂದು ಎಲೆಯ ಹತ್ತಿರದ ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆದು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      errNetwork: "ಸರ್ವರ್ ತಲುಪಲಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      errTimeout: "ಸರ್ವರ್ ಉತ್ತರಿಸಲು ತುಂಬಾ ಸಮಯ ತೆಗೆದುಕೊಂಡಿತು. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      errBad: "ಈ ಫೈಲ್ ಬಳಸಲಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು JPG ಅಥವಾ PNG ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ.",
      errServer: "ಸರ್ವರ್‌ನಲ್ಲಿ ಏನೋ ತಪ್ಪಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      disclaimer: "ಇದು ಕೇವಲ ಸ್ವಯಂಚಾಲಿತ ಮಾರ್ಗದರ್ಶನ. ಯಾವುದೇ ಚಿಕಿತ್ಸೆ ಮಾಡುವ ಮೊದಲು ನಿಮ್ಮ ಸ್ಥಳೀಯ ಕೃಷಿ ಅಧಿಕಾರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.",
      demo: "ಡೆಮೊ ಮೋಡ್: ನಿಜವಾದ ಮಾದರಿ ಇನ್ನೂ ಜೋಡಿಸಲಾಗಿಲ್ಲ, ಆದ್ದರಿಂದ ಈ ಫಲಿತಾಂಶ ನಿಜವಲ್ಲ."
    }
  };

  const $ = (id) => document.getElementById(id);
  const el = {
    camera: $("camera"), gallery: $("gallery"), preview: $("preview"), hint: $("frameHint"),
    scan: $("scan"), status: $("status"), result: $("result"), again: $("again"),
    verdict: $("verdict"), disease: $("disease"), crop: $("crop"),
    confWord: $("confWord"), confNum: $("confNum"), confBar: $("confBar"),
    details: $("details"), symptoms: $("symptoms"), treatBlock: $("treatBlock"),
    treatment: $("treatment"), prevention: $("prevention"),
    alts: $("alts"), altList: $("altList"), disclaimer: $("disclaimer")
  };

  let lang = localStorageGet("lang") || "en";
  let file = null;
  let lastData = null;

  function localStorageGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
  function localStorageSet(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } }
  const t = (key) => (T[lang] && T[lang][key]) || T.en[key];

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = t(n.dataset.i18n); });
    document.querySelectorAll(".lang button").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    document.title = t("title");
    if (lastData) renderResult(lastData);   // re-render labels in the new language
  }

  function setStatus(msg, isError = false) {
    el.status.textContent = msg || "";
    el.status.classList.toggle("error", !!isError);
  }

  function setList(ul, items) {
    ul.replaceChildren(...(items || []).map((s) => { const li = document.createElement("li"); li.textContent = s; return li; }));
  }

  // ----- choose a photo -----
  function onPick(e) {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    file = f;
    if (el.preview.src) URL.revokeObjectURL(el.preview.src);
    el.preview.src = URL.createObjectURL(f);
    el.preview.hidden = false;
    el.hint.hidden = true;
    el.scan.disabled = false;
    el.result.hidden = true;
    lastData = null;
    setStatus("");
  }
  el.camera.addEventListener("change", onPick);
  el.gallery.addEventListener("change", onPick);

  // ----- shrink the image in the browser (faster upload on slow networks) -----
  async function shrink(f) {
    try {
      const bmp = await createImageBitmap(f, { imageOrientation: "from-image" });
      const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
      const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      canvas.getContext("2d").drawImage(bmp, 0, 0, w, h);
      const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.9));
      return blob || f;
    } catch { return f; }
  }

  // ----- call the API -----
  async function check() {
    if (!file) { setStatus(t("pickFirst"), true); return; }
    el.scan.disabled = true;
    el.result.hidden = true;
    setStatus(t("analysing"));
    const wake = setTimeout(() => setStatus(t("waking")), WAKE_HINT_MS);
    const ctl = new AbortController();
    const kill = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    try {
      const body = new FormData();
      body.append("file", await shrink(file), "leaf.jpg");
      const res = await fetch(`${API_URL}/predict`, { method: "POST", body, signal: ctl.signal });
      if (res.status >= 400 && res.status < 500) throw new Error("bad");
      if (!res.ok) throw new Error("server");
      lastData = await res.json();
      setStatus("");
      renderResult(lastData);
    } catch (err) {
      const key = err.name === "AbortError" ? "errTimeout"
                : err.message === "bad" ? "errBad"
                : err.message === "server" ? "errServer" : "errNetwork";
      setStatus(t(key), true);
    } finally {
      clearTimeout(wake); clearTimeout(kill);
      el.scan.disabled = false;
    }
  }
  el.scan.addEventListener("click", check);

  // ----- show the result -----
  function renderResult(d) {
    const unsure = !d.disease;
    const state = unsure ? "unsure" : d.is_healthy ? "healthy" : "sick";
    el.result.className = state;
    el.verdict.textContent = t(state);
    el.disease.textContent = unsure ? t("unsureMsg") : d.disease;
    el.crop.textContent = unsure ? "" : (d.crop || "");
    el.crop.hidden = unsure || !d.crop;

    const pct = Math.round((d.confidence || 0) * 100);
    el.confNum.textContent = pct + "%";
    el.confWord.textContent = pct >= 90 ? t("conf")[0] : pct >= 75 ? t("conf")[1] : t("conf")[2];
    el.confBar.style.width = pct + "%";

    el.details.hidden = unsure;
    if (!unsure) {
      el.symptoms.textContent = d.symptoms || "";
      const hasTreat = d.treatment && d.treatment.length;
      el.treatBlock.hidden = !hasTreat;
      setList(el.treatment, d.treatment);
      setList(el.prevention, d.prevention);
    }

    const alts = d.alternatives || [];
    el.alts.hidden = !alts.length;
    setList(el.altList, alts.map((a) => `${a.disease} (${Math.round(a.confidence * 100)}%)`));

    el.disclaimer.textContent = d.demo_mode ? `${t("demo")} ${t("disclaimer")}` : t("disclaimer");
    el.result.hidden = false;
    el.result.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  el.again.addEventListener("click", () => {
    file = null; lastData = null;
    el.result.hidden = true; el.preview.hidden = true; el.hint.hidden = false;
    el.scan.disabled = true; setStatus("");
    window.scrollTo({ top: 0 });
  });

  document.querySelectorAll(".lang button").forEach((b) =>
    b.addEventListener("click", () => { lang = b.dataset.lang; localStorageSet("lang", lang); applyLang(); }));

  applyLang();
})();
