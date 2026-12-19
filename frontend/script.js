(() => {
  "use strict";
  // Same-origin by default (the API serves this website). Live Server (port 5500) falls back to the local API.
  const cfg = (window.APP_CONFIG && window.APP_CONFIG.API_URL) || "";
  const API_URL = (cfg || (location.port === "5500" ? "http://127.0.0.1:8000" : "")).replace(/\/+$/, "");
  const MAX_SIDE = 1024, TIMEOUT_MS = 90000, WAKE_HINT_MS = 6000, MAX_RECENT = 5;

  const T = {
    en: {
      title: "Crop Disease Advisor",
      lead: "Take a clear photo of one affected leaf, close up and in good light.",
      frameHint: "Tap here to add a leaf photo",
      takePhoto: "Take photo", choosePhoto: "Choose from gallery", check: "Check disease",
      symptoms: "Symptoms", treatment: "What to do", prevention: "Prevention",
      alsoPossible: "Also possible", again: "Check another leaf", share: "Share result", recent: "Recent checks",
      tipsTitle: "Tips for a good photo",
      tips: ["Photograph one leaf at a time", "Fill the frame with the leaf", "Use daylight and avoid strong shadows", "Hold the camera steady and in focus"],
      analysing: "Checking your leaf", waking: "The server is waking up. This can take up to a minute.",
      pickFirst: "Choose or take a photo first.", copied: "Copied to clipboard",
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
      frameHint: "पत्ती की फ़ोटो जोड़ने के लिए यहाँ टैप करें",
      takePhoto: "फ़ोटो लें", choosePhoto: "गैलरी से चुनें", check: "रोग जाँचें",
      symptoms: "लक्षण", treatment: "क्या करें", prevention: "रोकथाम",
      alsoPossible: "ये भी संभव", again: "दूसरी पत्ती जाँचें", share: "परिणाम साझा करें", recent: "हाल की जाँचें",
      tipsTitle: "अच्छी फ़ोटो के लिए सुझाव",
      tips: ["एक बार में एक पत्ती की फ़ोटो लें", "फ़्रेम को पत्ती से भरें", "दिन की रोशनी में लें, तेज़ छाया से बचें", "कैमरा स्थिर रखें और फ़ोकस सही रखें"],
      analysing: "आपकी पत्ती की जाँच हो रही है", waking: "सर्वर चालू हो रहा है। इसमें एक मिनट तक लग सकता है।",
      pickFirst: "पहले फ़ोटो चुनें या लें।", copied: "क्लिपबोर्ड पर कॉपी हुआ",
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
      frameHint: "ಎಲೆಯ ಫೋಟೋ ಸೇರಿಸಲು ಇಲ್ಲಿ ಟ್ಯಾಪ್ ಮಾಡಿ",
      takePhoto: "ಫೋಟೋ ತೆಗೆಯಿರಿ", choosePhoto: "ಗ್ಯಾಲರಿಯಿಂದ ಆಯ್ಕೆಮಾಡಿ", check: "ರೋಗ ಪರಿಶೀಲಿಸಿ",
      symptoms: "ಲಕ್ಷಣಗಳು", treatment: "ಏನು ಮಾಡಬೇಕು", prevention: "ತಡೆಗಟ್ಟುವಿಕೆ",
      alsoPossible: "ಇದೂ ಆಗಿರಬಹುದು", again: "ಇನ್ನೊಂದು ಎಲೆ ಪರಿಶೀಲಿಸಿ", share: "ಫಲಿತಾಂಶ ಹಂಚಿಕೊಳ್ಳಿ", recent: "ಇತ್ತೀಚಿನ ಪರಿಶೀಲನೆಗಳು",
      tipsTitle: "ಉತ್ತಮ ಫೋಟೋಗೆ ಸಲಹೆಗಳು",
      tips: ["ಒಂದು ಬಾರಿಗೆ ಒಂದು ಎಲೆಯ ಫೋಟೋ ತೆಗೆಯಿರಿ", "ಚೌಕಟ್ಟನ್ನು ಎಲೆಯಿಂದ ತುಂಬಿಸಿ", "ಹಗಲು ಬೆಳಕಿನಲ್ಲಿ ತೆಗೆಯಿರಿ, ಗಾಢ ನೆರಳು ತಪ್ಪಿಸಿ", "ಕ್ಯಾಮೆರಾವನ್ನು ಸ್ಥಿರವಾಗಿ ಇರಿಸಿ ಮತ್ತು ಫೋಕಸ್ ಸರಿಯಾಗಿರಲಿ"],
      analysing: "ನಿಮ್ಮ ಎಲೆಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ", waking: "ಸರ್ವರ್ ಪ್ರಾರಂಭವಾಗುತ್ತಿದೆ. ಒಂದು ನಿಮಿಷ ಬೇಕಾಗಬಹುದು.",
      pickFirst: "ಮೊದಲು ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ತೆಗೆಯಿರಿ.", copied: "ಕ್ಲಿಪ್‌ಬೋರ್ಡ್‌ಗೆ ನಕಲಿಸಲಾಗಿದೆ",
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
    frame: $("frame"), camera: $("camera"), gallery: $("gallery"), preview: $("preview"), hint: $("frameHint"),
    scan: $("scan"), status: $("status"), result: $("result"), again: $("again"), share: $("share"),
    verdict: $("verdict"), disease: $("disease"), crop: $("crop"), ring: $("ring"),
    confWord: $("confWord"), confNum: $("confNum"), confBar: $("confBar"),
    details: $("details"), symptoms: $("symptoms"), treatBlock: $("treatBlock"),
    treatment: $("treatment"), prevention: $("prevention"), alts: $("alts"), altList: $("altList"),
    disclaimer: $("disclaimer"), tipsList: $("tipsList"), recentWrap: $("recentWrap"), recent: $("recent"), toast: $("toast")
  };

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } }
  };
  let lang = store.get("lang") || "en";
  if (!T[lang]) lang = "en";
  let file = null, lastData = null, thumb = "", countTimer = null;
  const t = (k) => (T[lang] && T[lang][k]) || T.en[k];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = t(n.dataset.i18n); });
    document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    document.title = t("title");
    setList(el.tipsList, t("tips"));
    if (lastData) renderResult(lastData, false);
    renderRecent();
  }

  function setStatus(msg, cls) {
    el.status.textContent = msg || "";
    el.status.className = cls || "";
  }
  function setList(ul, items) {
    ul.replaceChildren(...(items || []).map((s) => { const li = document.createElement("li"); li.textContent = s; return li; }));
  }
  function toast(msg) {
    el.toast.textContent = msg; el.toast.classList.add("show");
    setTimeout(() => el.toast.classList.remove("show"), 1800);
  }

  // ----- choose a photo (button, tap on frame, or drag & drop) -----
  function setFile(f) {
    if (!f || !f.type.startsWith("image/")) { if (f) setStatus(t("errBad"), "error"); return; }
    file = f; thumb = "";
    if (el.preview.src) URL.revokeObjectURL(el.preview.src);
    el.preview.src = URL.createObjectURL(f);
    el.preview.hidden = false; el.hint.hidden = true;
    el.scan.disabled = false; el.result.hidden = true; lastData = null;
    setStatus("");
    makeThumb(f).then((d) => { thumb = d; });
  }
  const onPick = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; setFile(f); };
  el.camera.addEventListener("change", onPick);
  el.gallery.addEventListener("change", onPick);
  el.frame.addEventListener("click", () => el.gallery.click());
  el.frame.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.gallery.click(); } });
  ["dragenter", "dragover"].forEach((ev) => el.frame.addEventListener(ev, (e) => { e.preventDefault(); el.frame.classList.add("drag"); }));
  ["dragleave", "drop"].forEach((ev) => el.frame.addEventListener(ev, (e) => { e.preventDefault(); el.frame.classList.remove("drag"); }));
  el.frame.addEventListener("drop", (e) => setFile(e.dataTransfer && e.dataTransfer.files[0]));

  async function toCanvas(f, maxSide) {
    const bmp = await createImageBitmap(f, { imageOrientation: "from-image" });
    const s = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return c;
  }
  async function shrink(f) {
    try {
      const c = await toCanvas(f, MAX_SIDE);
      return (await new Promise((r) => c.toBlob(r, "image/jpeg", 0.9))) || f;
    } catch { return f; }
  }
  async function makeThumb(f) {
    try { return (await toCanvas(f, 96)).toDataURL("image/jpeg", 0.7); } catch { return ""; }
  }

  // ----- call the API -----
  async function check() {
    if (!file) { setStatus(t("pickFirst"), "error"); return; }
    el.scan.disabled = true; el.result.hidden = true;
    el.frame.classList.add("scanning");
    setStatus(t("analysing"), "working");
    const wake = setTimeout(() => setStatus(t("waking"), "working"), WAKE_HINT_MS);
    const ctl = new AbortController();
    const kill = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    const started = Date.now();
    try {
      const body = new FormData();
      body.append("file", await shrink(file), "leaf.jpg");
      const res = await fetch(`${API_URL}/predict`, { method: "POST", body, signal: ctl.signal });
      if (res.status >= 400 && res.status < 500) throw new Error("bad");
      if (!res.ok) throw new Error("server");
      const data = await res.json();
      const wait = 900 - (Date.now() - started);          // let the scan animation be seen
      if (wait > 0 && !reduced) await new Promise((r) => setTimeout(r, wait));
      lastData = data; setStatus("");
      renderResult(data, true); saveRecent(data);
    } catch (err) {
      const key = err.name === "AbortError" ? "errTimeout" : err.message === "bad" ? "errBad"
                : err.message === "server" ? "errServer" : "errNetwork";
      setStatus(t(key), "error");
    } finally {
      clearTimeout(wake); clearTimeout(kill);
      el.frame.classList.remove("scanning"); el.scan.disabled = false;
    }
  }
  el.scan.addEventListener("click", check);

  // ----- show the result -----
  function stateOf(d) { return !d.disease ? "unsure" : d.is_healthy ? "healthy" : "sick"; }
  function renderResult(d, animate) {
    const state = stateOf(d), unsure = state === "unsure";
    el.result.className = state;
    el.verdict.textContent = t(state);
    el.disease.textContent = unsure ? t("unsureMsg") : d.disease;
    el.crop.textContent = unsure ? "" : (d.crop || ""); el.crop.hidden = unsure || !d.crop;

    const pct = Math.round((d.confidence || 0) * 100);
    el.confWord.textContent = pct >= 90 ? t("conf")[0] : pct >= 75 ? t("conf")[1] : t("conf")[2];
    el.confBar.style.width = pct + "%";
    countUp(pct, animate && !reduced);

    el.details.hidden = unsure;
    if (!unsure) {
      el.symptoms.textContent = d.symptoms || "";
      const hasTreat = d.treatment && d.treatment.length;
      el.treatBlock.hidden = !hasTreat;
      setList(el.treatment, d.treatment); setList(el.prevention, d.prevention);
    }
    const alts = d.alternatives || [];
    el.alts.hidden = !alts.length;
    setList(el.altList, alts.map((a) => `${a.disease} (${Math.round(a.confidence * 100)}%)`));
    el.disclaimer.textContent = d.demo_mode ? `${t("demo")} ${t("disclaimer")}` : t("disclaimer");
    el.result.hidden = false;
    if (animate) el.result.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }
  function countUp(target, animate) {
    clearInterval(countTimer);
    const set = (v) => { el.ring.style.setProperty("--p", v); el.confNum.textContent = v + "%"; };
    if (!animate) { set(target); return; }
    let v = 0; set(0);
    countTimer = setInterval(() => { v = Math.min(target, v + Math.max(1, Math.round(target / 25))); set(v); if (v >= target) clearInterval(countTimer); }, 25);
  }

  // ----- recent checks (kept only in this browser) -----
  function saveRecent(d) {
    const list = loadRecent();
    list.unshift({ name: d.disease || "", state: stateOf(d), pct: Math.round((d.confidence || 0) * 100), thumb, when: Date.now() });
    store.set("recent", JSON.stringify(list.slice(0, MAX_RECENT)));
    renderRecent();
  }
  function loadRecent() { try { return JSON.parse(store.get("recent") || "[]"); } catch { return []; } }
  function renderRecent() {
    const list = loadRecent();
    el.recentWrap.hidden = !list.length;
    el.recent.replaceChildren(...list.map((r) => {
      const li = document.createElement("li");
      const img = document.createElement("img"); img.alt = ""; if (r.thumb) img.src = r.thumb;
      const box = document.createElement("div");
      const b = document.createElement("b"); b.textContent = r.state === "unsure" ? t("unsure") : r.name;
      const s = document.createElement("small");
      s.textContent = `${r.state === "unsure" ? "" : t(r.state) + " · "}${r.pct}% · ${new Date(r.when).toLocaleDateString(lang)}`;
      box.append(b, s); li.append(img, box); return li;
    }));
  }

  // ----- share / copy -----
  el.share.addEventListener("click", async () => {
    if (!lastData) return;
    const d = lastData;
    const text = [d.disease || t("unsure"), d.crop ? `(${d.crop})` : "", `${Math.round((d.confidence || 0) * 100)}%`,
      d.treatment && d.treatment.length ? "\n" + t("treatment") + ":\n- " + d.treatment.join("\n- ") : "",
      "\n" + t("disclaimer")].join(" ").replace(/ \n/g, "\n");
    try {
      if (navigator.share) { await navigator.share({ title: t("title"), text }); return; }
      await navigator.clipboard.writeText(text); toast(t("copied"));
    } catch { /* user cancelled */ }
  });

  el.again.addEventListener("click", () => {
    file = null; lastData = null; thumb = "";
    el.result.hidden = true; el.preview.hidden = true; el.hint.hidden = false;
    el.scan.disabled = true; setStatus("");
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  document.querySelectorAll(".lang button").forEach((b) =>
    b.addEventListener("click", () => { lang = b.dataset.lang; store.set("lang", lang); applyLang(); }));

  applyLang();
})();
