(() => {
  "use strict";

  const configUrl = window.APP_CONFIG && typeof window.APP_CONFIG.API_URL === "string"
    ? window.APP_CONFIG.API_URL.trim()
    : "";
  const API_URL = (configUrl || (location.port === "5500" ? "http://127.0.0.1:8000" : "")).replace(/\/+$/, "");
  const MAX_FILE_BYTES = 8 * 1024 * 1024;
  const MAX_IMAGE_SIDE = 1024;
  const TIMEOUT_MS = 90000;
  const WAKE_HINT_MS = 6000;
  const MAX_RECENT = 5;
  const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

  const T = {
    en: {
      title:"CropCare — Crop Disease Advisor", navHome:"Overview", navHistory:"Scan history", helpTitle:"Need help?", helpText:"Use a clear photo for better results.",
      breadcrumb:"Workspace", online:"AI advisor", eyebrow:"SMARTER CROP CARE STARTS HERE", heading:"Healthy crops. Better harvests.",
      lead:"Upload a photo of an affected leaf and get AI-assisted insights to help you understand what may be happening.",
      season:"Your crop health companion", stepOne:"Add a leaf photo", stepOneSub:"Use your camera or gallery", stepTwo:"Run AI analysis", stepTwoSub:"The model checks the image",
      stepThree:"Review guidance", stepThreeSub:"Explore symptoms and next steps", analysisLabel:"IMAGE ANALYSIS", uploadTitle:"Upload leaf image",
      uploadCopy:"Choose one clear, affected leaf. A close-up photo in natural light works best.", frameHint:"Drop your leaf photo here",
      dropSub:"or browse files from your device", fileTypes:"JPG, PNG or WebP · Maximum 8 MB", imageReady:"Image ready for analysis",
      takePhoto:"Take photo", choosePhoto:"Browse files", check:"Analyze leaf", tipsTitle:"Tips for a better result",
      tips:["Photograph one leaf at a time.","Fill most of the frame with the leaf.","Use natural daylight and avoid harsh shadows.","Keep the camera steady and focus on the leaf."],
      resultLabel:"YOUR ANALYSIS", resultTitle:"Detection results", emptyTitle:"Your results will appear here",
      emptyCopy:"Upload a leaf image and start an analysis to see the detected condition and recommended guidance.",
      privacy:"Your photo is used for analysis, not displayed publicly.", aiAssessment:"AI ASSESSMENT", confidenceLabel:"Model confidence",
      symptoms:"Observed symptoms", treatment:"Suggested next steps", prevention:"Prevention", alsoPossible:"Other possible matches",
      share:"Share result", again:"Analyze another leaf", recent:"Recent analyses", historyLabel:"YOUR ACTIVITY", footerText:"AI-assisted insights for more informed crop care.",
      healthy:"Healthy appearance", sick:"Possible disease detected", unsure:"Unable to identify confidently",
      conf:["High confidence","Moderate confidence","Low confidence"], unsureMsg:"The model could not identify this leaf confidently. Try a closer, sharper photo in natural daylight.",
      pickFirst:"Please choose or take a leaf photo first.", copied:"Result copied to clipboard.",
      errType:"Unsupported file type. Please choose a JPG, PNG or WebP image.", errSize:"This image is larger than 8 MB. Please choose a smaller image.",
      errRead:"This image could not be opened. Please choose another photo.", errBad:"The server could not use this image. Check the file and try again.",
      errServer:"The server encountered a problem. Please try again.", errNetwork:"Could not reach the server. Check your connection and try again.",
      errTimeout:"The request took too long. The server may be starting up; please try again.", waking:"The server is starting. This may take up to a minute.",
      analysing:"Analyzing your leaf", demo:"Demo mode: the real model is not connected, so this is not a real prediction.",
      disclaimer:"This is automated guidance only. Confirm the result with your local agriculture officer before applying any treatment.",
      noShare:"Sharing is not available in this browser. The result text could not be copied."
    },
    hi: {
      title:"CropCare — फसल रोग सलाहकार", navHome:"अवलोकन", navHistory:"जाँच इतिहास", helpTitle:"मदद चाहिए?", helpText:"बेहतर परिणाम के लिए साफ़ फ़ोटो लें।",
      breadcrumb:"कार्यस्थान", online:"AI सलाहकार", eyebrow:"बेहतर फसल देखभाल की शुरुआत", heading:"स्वस्थ फसलें। बेहतर उपज।",
      lead:"प्रभावित पत्ती की फ़ोटो अपलोड करें और संभावित समस्या समझने के लिए AI-आधारित जानकारी पाएँ।",
      season:"आपका फसल स्वास्थ्य साथी", stepOne:"पत्ती की फ़ोटो जोड़ें", stepOneSub:"कैमरा या गैलरी का उपयोग करें", stepTwo:"AI जाँच चलाएँ", stepTwoSub:"मॉडल फ़ोटो की जाँच करेगा",
      stepThree:"सलाह देखें", stepThreeSub:"लक्षण और अगले कदम देखें", analysisLabel:"फ़ोटो विश्लेषण", uploadTitle:"पत्ती की फ़ोटो अपलोड करें",
      uploadCopy:"एक प्रभावित पत्ती की साफ़, पास से ली गई फ़ोटो चुनें। प्राकृतिक रोशनी बेहतर रहती है।", frameHint:"पत्ती की फ़ोटो यहाँ छोड़ें",
      dropSub:"या अपने डिवाइस से फ़ाइल चुनें", fileTypes:"JPG, PNG या WebP · अधिकतम 8 MB", imageReady:"फ़ोटो जाँच के लिए तैयार है",
      takePhoto:"फ़ोटो लें", choosePhoto:"फ़ाइल चुनें", check:"पत्ती की जाँच करें", tipsTitle:"बेहतर परिणाम के लिए सुझाव",
      tips:["एक बार में एक पत्ती की फ़ोटो लें।","फ़्रेम में पत्ती को बड़ा रखें।","प्राकृतिक रोशनी में फ़ोटो लें।","कैमरा स्थिर रखें और पत्ती पर फ़ोकस करें।"],
      resultLabel:"आपका विश्लेषण", resultTitle:"जाँच के परिणाम", emptyTitle:"आपका परिणाम यहाँ दिखेगा",
      emptyCopy:"पत्ती की फ़ोटो अपलोड करके जाँच शुरू करें। यहाँ संभावित स्थिति और सलाह दिखाई देगी।",
      privacy:"आपकी फ़ोटो विश्लेषण के लिए उपयोग होती है, सार्वजनिक रूप से नहीं दिखाई जाती।", aiAssessment:"AI आकलन", confidenceLabel:"मॉडल का विश्वास स्तर",
      symptoms:"दिखने वाले लक्षण", treatment:"सुझाए गए अगले कदम", prevention:"रोकथाम", alsoPossible:"अन्य संभावित परिणाम",
      share:"परिणाम साझा करें", again:"दूसरी पत्ती जाँचें", recent:"हाल की जाँचें", historyLabel:"आपकी गतिविधि", footerText:"फसल देखभाल के लिए AI-आधारित जानकारी।",
      healthy:"स्वस्थ दिखाई देती है", sick:"संभावित रोग मिला", unsure:"विश्वास के साथ पहचान नहीं हो सकी",
      conf:["उच्च विश्वास","मध्यम विश्वास","कम विश्वास"], unsureMsg:"मॉडल इस पत्ती की पहचान विश्वास के साथ नहीं कर सका। प्राकृतिक रोशनी में पास से साफ़ फ़ोटो लें।",
      pickFirst:"पहले पत्ती की फ़ोटो चुनें या लें।", copied:"परिणाम क्लिपबोर्ड पर कॉपी हुआ।",
      errType:"यह फ़ाइल प्रकार समर्थित नहीं है। JPG, PNG या WebP चुनें।", errSize:"फ़ोटो 8 MB से बड़ी है। छोटी फ़ोटो चुनें।",
      errRead:"यह फ़ोटो खुल नहीं सकी। दूसरी फ़ोटो चुनें।", errBad:"सर्वर इस फ़ोटो का उपयोग नहीं कर सका। फ़ाइल जाँचकर फिर कोशिश करें।",
      errServer:"सर्वर में समस्या हुई। कृपया फिर कोशिश करें।", errNetwork:"सर्वर से संपर्क नहीं हो सका। इंटरनेट जाँचें।",
      errTimeout:"जवाब आने में बहुत समय लगा। सर्वर शुरू हो रहा हो सकता है; फिर कोशिश करें।", waking:"सर्वर शुरू हो रहा है। इसमें एक मिनट लग सकता है।",
      analysing:"पत्ती की जाँच हो रही है", demo:"डेमो मोड: असली मॉडल जुड़ा नहीं है, इसलिए यह वास्तविक परिणाम नहीं है।",
      disclaimer:"यह स्वचालित मार्गदर्शन है। कोई उपचार करने से पहले स्थानीय कृषि अधिकारी से पुष्टि करें।", noShare:"इस ब्राउज़र में साझा करना उपलब्ध नहीं है।"
    },
    kn: {
      title:"CropCare — ಬೆಳೆ ರೋಗ ಸಲಹೆಗಾರ", navHome:"ಅವಲೋಕನ", navHistory:"ಪರಿಶೀಲನೆ ಇತಿಹಾಸ", helpTitle:"ಸಹಾಯ ಬೇಕೇ?", helpText:"ಉತ್ತಮ ಫಲಿತಾಂಶಕ್ಕಾಗಿ ಸ್ಪಷ್ಟ ಫೋಟೋ ಬಳಸಿ.",
      breadcrumb:"ಕಾರ್ಯಸ್ಥಳ", online:"AI ಸಲಹೆಗಾರ", eyebrow:"ಉತ್ತಮ ಬೆಳೆ ಆರೈಕೆ ಇಲ್ಲಿಂದ ಪ್ರಾರಂಭ", heading:"ಆರೋಗ್ಯಕರ ಬೆಳೆಗಳು. ಉತ್ತಮ ಇಳುವರಿ.",
      lead:"ಬಾಧಿತ ಎಲೆಯ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಮತ್ತು ಸಂಭವನೀಯ ಸಮಸ್ಯೆಯನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲು AI ಆಧಾರಿತ ಮಾಹಿತಿಯನ್ನು ಪಡೆಯಿರಿ.",
      season:"ನಿಮ್ಮ ಬೆಳೆ ಆರೋಗ್ಯದ ಸಂಗಾತಿ", stepOne:"ಎಲೆಯ ಫೋಟೋ ಸೇರಿಸಿ", stepOneSub:"ಕ್ಯಾಮೆರಾ ಅಥವಾ ಗ್ಯಾಲರಿ ಬಳಸಿ", stepTwo:"AI ವಿಶ್ಲೇಷಣೆ ನಡೆಸಿ", stepTwoSub:"ಮಾದರಿ ಚಿತ್ರವನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ",
      stepThree:"ಸಲಹೆ ಪರಿಶೀಲಿಸಿ", stepThreeSub:"ಲಕ್ಷಣಗಳು ಮತ್ತು ಮುಂದಿನ ಹಂತಗಳನ್ನು ನೋಡಿ", analysisLabel:"ಚಿತ್ರ ವಿಶ್ಲೇಷಣೆ", uploadTitle:"ಎಲೆಯ ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
      uploadCopy:"ಒಂದು ಬಾಧಿತ ಎಲೆಯ ಸ್ಪಷ್ಟವಾದ ಹತ್ತಿರದ ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ. ನೈಸರ್ಗಿಕ ಬೆಳಕು ಉತ್ತಮ.", frameHint:"ಎಲೆಯ ಫೋಟೋವನ್ನು ಇಲ್ಲಿ ಬಿಡಿ",
      dropSub:"ಅಥವಾ ನಿಮ್ಮ ಸಾಧನದಿಂದ ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ", fileTypes:"JPG, PNG ಅಥವಾ WebP · ಗರಿಷ್ಠ 8 MB", imageReady:"ವಿಶ್ಲೇಷಣೆಗೆ ಚಿತ್ರ ಸಿದ್ಧವಾಗಿದೆ",
      takePhoto:"ಫೋಟೋ ತೆಗೆಯಿರಿ", choosePhoto:"ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ", check:"ಎಲೆಯನ್ನು ವಿಶ್ಲೇಷಿಸಿ", tipsTitle:"ಉತ್ತಮ ಫಲಿತಾಂಶಕ್ಕಾಗಿ ಸಲಹೆಗಳು",
      tips:["ಒಂದು ಬಾರಿ ಒಂದು ಎಲೆಯ ಫೋಟೋ ತೆಗೆಯಿರಿ.","ಚಿತ್ರದಲ್ಲಿ ಎಲೆಯನ್ನು ದೊಡ್ಡದಾಗಿ ತೋರಿಸಿ.","ನೈಸರ್ಗಿಕ ಹಗಲು ಬೆಳಕನ್ನು ಬಳಸಿ.","ಕ್ಯಾಮೆರಾವನ್ನು ಸ್ಥಿರವಾಗಿಟ್ಟು ಎಲೆಯ ಮೇಲೆ ಫೋಕಸ್ ಮಾಡಿ."],
      resultLabel:"ನಿಮ್ಮ ವಿಶ್ಲೇಷಣೆ", resultTitle:"ಪತ್ತೆಹಚ್ಚುವ ಫಲಿತಾಂಶಗಳು", emptyTitle:"ನಿಮ್ಮ ಫಲಿತಾಂಶಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ",
      emptyCopy:"ಎಲೆಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ವಿಶ್ಲೇಷಣೆ ಪ್ರಾರಂಭಿಸಿ. ಸಂಭವನೀಯ ಸ್ಥಿತಿ ಮತ್ತು ಸಲಹೆ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.",
      privacy:"ನಿಮ್ಮ ಫೋಟೋವನ್ನು ವಿಶ್ಲೇಷಣೆಗೆ ಬಳಸಲಾಗುತ್ತದೆ; ಸಾರ್ವಜನಿಕವಾಗಿ ತೋರಿಸಲಾಗುವುದಿಲ್ಲ.", aiAssessment:"AI ಮೌಲ್ಯಮಾಪನ", confidenceLabel:"ಮಾದರಿಯ ವಿಶ್ವಾಸ ಮಟ್ಟ",
      symptoms:"ಕಾಣುವ ಲಕ್ಷಣಗಳು", treatment:"ಸೂಚಿಸಲಾದ ಮುಂದಿನ ಹಂತಗಳು", prevention:"ತಡೆಗಟ್ಟುವಿಕೆ", alsoPossible:"ಇತರ ಸಂಭವನೀಯ ಫಲಿತಾಂಶಗಳು",
      share:"ಫಲಿತಾಂಶ ಹಂಚಿಕೊಳ್ಳಿ", again:"ಮತ್ತೊಂದು ಎಲೆಯನ್ನು ಪರಿಶೀಲಿಸಿ", recent:"ಇತ್ತೀಚಿನ ಪರಿಶೀಲನೆಗಳು", historyLabel:"ನಿಮ್ಮ ಚಟುವಟಿಕೆ", footerText:"ಬೆಳೆ ಆರೈಕೆಗಾಗಿ AI ಆಧಾರಿತ ಮಾಹಿತಿ.",
      healthy:"ಆರೋಗ್ಯಕರವಾಗಿ ಕಾಣುತ್ತದೆ", sick:"ಸಂಭವನೀಯ ರೋಗ ಪತ್ತೆಯಾಗಿದೆ", unsure:"ಖಚಿತವಾಗಿ ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ",
      conf:["ಹೆಚ್ಚಿನ ವಿಶ್ವಾಸ","ಮಧ್ಯಮ ವಿಶ್ವಾಸ","ಕಡಿಮೆ ವಿಶ್ವಾಸ"], unsureMsg:"ಮಾದರಿಯು ಈ ಎಲೆಯನ್ನು ಖಚಿತವಾಗಿ ಗುರುತಿಸಲಿಲ್ಲ. ನೈಸರ್ಗಿಕ ಬೆಳಕಿನಲ್ಲಿ ಹತ್ತಿರದಿಂದ ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆದುಕೊಳ್ಳಿ.",
      pickFirst:"ಮೊದಲು ಎಲೆಯ ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ತೆಗೆಯಿರಿ.", copied:"ಫಲಿತಾಂಶ ಕ್ಲಿಪ್‌ಬೋರ್ಡ್‌ಗೆ ನಕಲಿಸಲಾಗಿದೆ.",
      errType:"ಈ ಫೈಲ್ ಪ್ರಕಾರ ಬೆಂಬಲಿತವಲ್ಲ. JPG, PNG ಅಥವಾ WebP ಆಯ್ಕೆಮಾಡಿ.", errSize:"ಚಿತ್ರವು 8 MB ಗಿಂತ ದೊಡ್ಡದಾಗಿದೆ. ಚಿಕ್ಕ ಚಿತ್ರ ಆಯ್ಕೆಮಾಡಿ.",
      errRead:"ಈ ಚಿತ್ರವನ್ನು ತೆರೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಬೇರೆ ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ.", errBad:"ಸರ್ವರ್ ಈ ಚಿತ್ರವನ್ನು ಬಳಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಫೈಲ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      errServer:"ಸರ್ವರ್‌ನಲ್ಲಿ ಸಮಸ್ಯೆ ಉಂಟಾಗಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", errNetwork:"ಸರ್ವರ್ ಸಂಪರ್ಕ ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ.",
      errTimeout:"ಉತ್ತರಿಸಲು ಹೆಚ್ಚು ಸಮಯ ತೆಗೆದುಕೊಂಡಿತು. ಸರ್ವರ್ ಪ್ರಾರಂಭವಾಗುತ್ತಿರಬಹುದು; ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", waking:"ಸರ್ವರ್ ಪ್ರಾರಂಭವಾಗುತ್ತಿದೆ. ಒಂದು ನಿಮಿಷ ಬೇಕಾಗಬಹುದು.",
      analysing:"ನಿಮ್ಮ ಎಲೆಯನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ", demo:"ಡೆಮೊ ಮೋಡ್: ನಿಜವಾದ ಮಾದರಿ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ, ಆದ್ದರಿಂದ ಇದು ನಿಜವಾದ ಫಲಿತಾಂಶವಲ್ಲ.",
      disclaimer:"ಇದು ಸ್ವಯಂಚಾಲಿತ ಮಾರ್ಗದರ್ಶನ ಮಾತ್ರ. ಯಾವುದೇ ಚಿಕಿತ್ಸೆಗೂ ಮೊದಲು ಸ್ಥಳೀಯ ಕೃಷಿ ಅಧಿಕಾರಿಯಿಂದ ದೃಢೀಕರಿಸಿ.", noShare:"ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಹಂಚಿಕೆ ಲಭ್ಯವಿಲ್ಲ."
    }
  };

  const $ = (id) => document.getElementById(id);
  const el = {
    frame:$("frame"), camera:$("camera"), gallery:$("gallery"), preview:$("preview"), hint:$("frameHint"),
    dropContent:$("dropContent"), imageOverlay:$("imageOverlay"), scan:$("scan"), status:$("status"),
    result:$("result"), emptyState:$("emptyState"), again:$("again"), share:$("share"), verdict:$("verdict"),
    disease:$("disease"), crop:$("crop"), ring:$("ring"), confWord:$("confWord"), confNum:$("confNum"),
    confBar:$("confBar"), details:$("details"), symptoms:$("symptoms"), treatBlock:$("treatBlock"),
    treatment:$("treatment"), prevention:$("prevention"), alts:$("alts"), altList:$("altList"),
    disclaimer:$("disclaimer"), tipsList:$("tipsList"), recentWrap:$("recentWrap"), recent:$("recent"),
    historyCount:$("historyCount"), toast:$("toast"), languageSelect:$("languageSelect")
  };
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch {} }
  };
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lang = storage.get("cropcare-language") || "en";
  if (!T[lang]) lang = "en";
  let selectedFile = null;
  let lastData = null;
  let thumbnail = "";
  let previewUrl = "";
  let toastTimer = null;
  let countTimer = null;
  let requestController = null;

  const t = (key) => T[lang][key] || T.en[key];

  function setStatus(message = "", className = "") {
    el.status.textContent = message;
    el.status.className = "status-message" + (className ? " " + className : "");
  }

  function setList(target, values) {
    target.replaceChildren(...(Array.isArray(values) ? values : []).map((value) => {
      const li = document.createElement("li");
      li.textContent = String(value);
      return li;
    }));
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("show"), 2400);
  }

  function applyLanguage() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.dataset.i18n;
      if (key === "heading" && lang === "en") {
        node.innerHTML = 'Healthy crops. <span>Better harvests.</span>';
      } else if (key === "heading") {
        node.textContent = t(key);
      } else {
        node.textContent = t(key);
      }
    });
    document.title = t("title");
    el.languageSelect.value = lang;
    setList(el.tipsList, t("tips"));
    if (lastData) renderResult(lastData, false);
    renderRecent();
  }

  function revokePreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = "";
    }
  }

  function clearSelectedFile() {
    selectedFile = null;
    thumbnail = "";
    revokePreview();
    el.preview.removeAttribute("src");
    el.preview.hidden = true;
    el.hint.hidden = false;
    el.dropContent.hidden = false;
    el.imageOverlay.hidden = true;
    el.scan.disabled = true;
  }

  function setFile(file) {
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      clearSelectedFile();
      setStatus(t("errType"), "error");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      clearSelectedFile();
      setStatus(t("errSize"), "error");
      return;
    }
    selectedFile = file;
    lastData = null;
    el.result.hidden = true;
    el.emptyState.hidden = false;
    revokePreview();
    previewUrl = URL.createObjectURL(file);
    el.preview.src = previewUrl;
    el.preview.hidden = false;
    el.hint.hidden = true;
    el.dropContent.hidden = true;
    el.imageOverlay.hidden = false;
    el.scan.disabled = false;
    setStatus("");
    createThumbnail(file).then((data) => {
      if (selectedFile === file) thumbnail = data;
    });
  }

  function onFileInput(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    setFile(file);
  }
  el.camera.addEventListener("change", onFileInput);
  el.gallery.addEventListener("change", onFileInput);
  el.frame.addEventListener("click", (event) => {
    if (event.target.closest("button")) return;
    el.gallery.click();
  });
  el.frame.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      el.gallery.click();
    }
  });
  ["dragenter", "dragover"].forEach((type) => el.frame.addEventListener(type, (event) => {
    event.preventDefault();
    el.frame.classList.add("drag");
  }));
  ["dragleave", "drop"].forEach((type) => el.frame.addEventListener(type, (event) => {
    event.preventDefault();
    el.frame.classList.remove("drag");
  }));
  el.frame.addEventListener("drop", (event) => {
    const file = event.dataTransfer && event.dataTransfer.files[0];
    setFile(file);
  });

  async function imageToCanvas(file, maxSide) {
    if (!("createImageBitmap" in window)) throw new Error("Image preview is not supported");
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close && bitmap.close();
    return canvas;
  }

  async function prepareUpload(file) {
    try {
      const canvas = await imageToCanvas(file, MAX_IMAGE_SIDE);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
      return blob || file;
    } catch {
      return file;
    }
  }

  async function createThumbnail(file) {
    try {
      const canvas = await imageToCanvas(file, 100);
      return canvas.toDataURL("image/jpeg", 0.72);
    } catch {
      return "";
    }
  }

  function stateOf(data) {
    if (!data || !data.disease) return "unsure";
    return data.is_healthy ? "healthy" : "sick";
  }

  async function readErrorMessage(response) {
    try {
      const body = await response.json();
      return body && body.detail ? String(body.detail) : "";
    } catch {
      return "";
    }
  }

  async function analyzeLeaf() {
    if (!selectedFile) {
      setStatus(t("pickFirst"), "error");
      return;
    }
    el.scan.disabled = true;
    el.result.hidden = true;
    el.emptyState.hidden = true;
    el.frame.classList.add("scanning");
    setStatus(t("analysing"), "working");

    const wakeTimer = setTimeout(() => setStatus(t("waking"), "working"), WAKE_HINT_MS);
    requestController = new AbortController();
    const timeout = setTimeout(() => requestController.abort(), TIMEOUT_MS);
    const started = Date.now();

    try {
      const upload = await prepareUpload(selectedFile);
      const form = new FormData();
      form.append("file", upload, "leaf.jpg");

      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        body: form,
        signal: requestController.signal
      });

      if (!response.ok) {
        const detail = await readErrorMessage(response);
        const error = new Error("http");
        error.status = response.status;
        error.detail = detail;
        throw error;
      }

      const data = await response.json();
      if (!data || typeof data !== "object" || !("confidence" in data)) {
        throw new Error("invalid-response");
      }

      const delay = Math.max(0, 650 - (Date.now() - started));
      if (delay && !reducedMotion) await new Promise((resolve) => setTimeout(resolve, delay));

      lastData = data;
      setStatus("");
      renderResult(data, true);
      saveRecent(data);
    } catch (error) {
      el.emptyState.hidden = false;
      if (error.name === "AbortError") {
        setStatus(t("errTimeout"), "error");
      } else if (error.message === "http") {
        if (error.status === 400 || error.status === 413 || error.status === 415) {
          setStatus(error.detail || t("errBad"), "error");
        } else {
          setStatus(t("errServer"), "error");
        }
      } else if (error.message === "invalid-response") {
        setStatus(t("errServer"), "error");
      } else if (error instanceof TypeError) {
        setStatus(t("errNetwork"), "error");
      } else {
        setStatus(t("errServer"), "error");
      }
    } finally {
      clearTimeout(wakeTimer);
      clearTimeout(timeout);
      requestController = null;
      el.frame.classList.remove("scanning");
      el.scan.disabled = !selectedFile;
    }
  }

  function renderResult(data, animate) {
    const state = stateOf(data);
    const uncertain = state === "unsure";
    const confidence = Math.max(0, Math.min(100, Math.round((Number(data.confidence) || 0) * 100)));

    el.result.className = state;
    el.verdict.textContent = t(state);
    el.disease.textContent = uncertain ? t("unsureMsg") : (data.disease || "");
    el.crop.textContent = uncertain ? "" : (data.crop || "");
    el.crop.hidden = uncertain || !data.crop;
    el.confWord.textContent = confidence >= 90 ? t("conf")[0] : confidence >= 75 ? t("conf")[1] : t("conf")[2];
    el.confBar.style.width = confidence + "%";
    animateConfidence(confidence, animate && !reducedMotion);
    el.details.hidden = uncertain;

    if (!uncertain) {
      el.symptoms.textContent = data.symptoms || "";
      const treatments = Array.isArray(data.treatment) ? data.treatment : [];
      el.treatBlock.hidden = treatments.length === 0;
      setList(el.treatment, treatments);
      setList(el.prevention, data.prevention);
    }

    const alternatives = Array.isArray(data.alternatives) ? data.alternatives : [];
    el.alts.hidden = alternatives.length === 0;
    setList(el.altList, alternatives.map((item) => {
      const pct = Math.round((Number(item.confidence) || 0) * 100);
      return `${item.disease || "Possible match"} (${pct}%)`;
    }));

    const disclaimer = data.disclaimer || t("disclaimer");
    el.disclaimer.textContent = data.demo_mode ? `${t("demo")} ${disclaimer}` : disclaimer;
    el.emptyState.hidden = true;
    el.result.hidden = false;
    if (animate) el.result.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
  }

  function animateConfidence(target, animate) {
    clearInterval(countTimer);
    const update = (value) => {
      el.ring.style.setProperty("--p", value);
      el.confNum.textContent = value + "%";
    };
    if (!animate) {
      update(target);
      return;
    }
    let value = 0;
    update(0);
    countTimer = setInterval(() => {
      value = Math.min(target, value + Math.max(1, Math.ceil(target / 24)));
      update(value);
      if (value >= target) clearInterval(countTimer);
    }, 24);
  }

  function loadRecent() {
    try {
      const data = JSON.parse(storage.get("cropcare-recent") || "[]");
      return Array.isArray(data) ? data.slice(0, MAX_RECENT) : [];
    } catch {
      return [];
    }
  }

  function saveRecent(data) {
    const recent = loadRecent();
    recent.unshift({
      name: data.disease || "",
      state: stateOf(data),
      pct: Math.round((Number(data.confidence) || 0) * 100),
      thumb: thumbnail,
      when: Date.now()
    });
    storage.set("cropcare-recent", JSON.stringify(recent.slice(0, MAX_RECENT)));
    renderRecent();
  }

  function renderRecent() {
    const items = loadRecent();
    el.recentWrap.hidden = items.length === 0;
    el.historyCount.textContent = items.length ? `${items.length} / ${MAX_RECENT}` : "";
    el.recent.replaceChildren(...items.map((item) => {
      const li = document.createElement("li");
      const image = document.createElement("img");
      image.alt = "";
      if (item.thumb) image.src = item.thumb;
      const content = document.createElement("div");
      content.style.minWidth = "0";
      const name = document.createElement("b");
      name.textContent = item.state === "unsure" ? t("unsure") : (item.name || t("sick"));
      const meta = document.createElement("small");
      const date = new Date(item.when);
      meta.textContent = `${item.pct}% · ${date.toLocaleDateString(lang)}`;
      content.append(name, meta);
      li.append(image, content);
      return li;
    }));
  }

  function shareText() {
    const data = lastData;
    if (!data) return "";
    const parts = [
      data.disease || t("unsure"),
      data.crop ? `(${data.crop})` : "",
      `${Math.round((Number(data.confidence) || 0) * 100)}%`,
      Array.isArray(data.treatment) && data.treatment.length
        ? `\n${t("treatment")}:\n- ${data.treatment.join("\n- ")}`
        : "",
      `\n${data.disclaimer || t("disclaimer")}`
    ];
    return parts.filter(Boolean).join(" ");
  }

  el.share.addEventListener("click", async () => {
    if (!lastData) return;
    const text = shareText();
    try {
      if (navigator.share) {
        await navigator.share({ title: t("title"), text });
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(t("copied"));
      } else {
        showToast(t("noShare"));
      }
    } catch (error) {
      if (error && error.name !== "AbortError") showToast(t("noShare"));
    }
  });

  el.scan.addEventListener("click", analyzeLeaf);
  el.again.addEventListener("click", () => {
    if (requestController) requestController.abort();
    selectedFile = null;
    lastData = null;
    thumbnail = "";
    clearSelectedFile();
    el.result.hidden = true;
    el.emptyState.hidden = false;
    setStatus("");
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });

  el.languageSelect.addEventListener("change", (event) => {
    lang = T[event.target.value] ? event.target.value : "en";
    storage.set("cropcare-language", lang);
    applyLanguage();
  });

  window.addEventListener("beforeunload", revokePreview);
  applyLanguage();
})();
