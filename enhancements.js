(() => {
  "use strict";
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => Array.from(root.querySelectorAll(selector));

  // Timeline era filters
  const filters = $$(".timeline-filter");
  const timelineItems = $$(".history-item[data-era]");
  filters.forEach(filter => filter.addEventListener("click", () => {
    filters.forEach(item => item.classList.toggle("is-active", item === filter));
    const era = filter.dataset.era;
    timelineItems.forEach(item => {
      item.hidden = era !== "all" && item.dataset.era !== era;
    });
  }));

  // Selectable discovery map stories
  const mapStories = {
    egypt: ["DISCOVERY 01 / NORTH AFRICA", "Ancient Egyptian medical papyri", "Texts such as the Ebers Papyrus preserve records of remedies, observations and medical practices from ancient Egypt."],
    greece: ["DISCOVERY 02 / SOUTHERN EUROPE", "Observation in ancient Greek medicine", "Hippocratic writings helped promote careful observation and natural explanations of illness, although ancient medical ideas differed greatly from modern science."],
    baghdad: ["DISCOVERY 03 / WEST ASIA", "Medical scholarship in Baghdad", "During the Abbasid era, Baghdad became an important center for translating, collecting and extending medical and scientific knowledge. Scholars such as al-Razi and Ibn Sina influenced medicine across regions."],
    uk: ["DISCOVERY 04 / UNITED KINGDOM", "Vaccination and penicillin milestones", "Edward Jenner's smallpox vaccination work in the late 18th century and Alexander Fleming's 1928 observation of penicillin are two landmark moments in the history of modern medicine."],
    usa: ["DISCOVERY 05 / UNITED STATES", "Modern biomedical research", "Research institutions and public-health programs in the United States contributed to major advances in vaccines, imaging, genetics and biomedical technology during the 20th and 21st centuries."]
  };
  function showMapStory(key) {
    const story = mapStories[key];
    if (!story) return;
    const panel = $("#mapStory");
    panel.innerHTML = "";
    const kicker = document.createElement("span");
    kicker.className = "map-story-kicker";
    kicker.textContent = story[0];
    const title = document.createElement("h3");
    title.textContent = story[1];
    const body = document.createElement("p");
    body.textContent = story[2];
    panel.append(kicker, title, body);
    $$(".map-pin").forEach(pin => pin.classList.toggle("is-active", pin.dataset.discovery === key));
  }
  $$(".map-pin").forEach(pin => {
    pin.addEventListener("click", () => showMapStory(pin.dataset.discovery));
    pin.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showMapStory(pin.dataset.discovery);
      }
    });
  });

  // Curated, plain-language disease learning library
  const diseaseData = {
    asthma: {
      category:"RESPIRATORY CONDITION", name:"Asthma",
      summary:"Asthma is a long-term condition in which the airways can become inflamed and narrowed, sometimes producing variable breathing symptoms.",
      features:"Wheezing, coughing, chest tightness or shortness of breath can occur; patterns vary.",
      assessment:"A clinician considers symptoms and history and may use lung-function testing such as spirometry.",
      caution:"Symptoms can have different causes. This summary cannot diagnose a condition or guide treatment. Seek medical advice for personal concerns; urgent breathing difficulty needs emergency care."
    },
    diabetes: {
      category:"METABOLIC CONDITION", name:"Type 2 diabetes",
      summary:"Type 2 diabetes is a condition in which the body does not use insulin effectively and blood glucose levels can become higher than normal.",
      features:"Some people notice increased thirst, frequent urination, fatigue or blurred vision; others may have no obvious symptoms.",
      assessment:"Healthcare professionals use blood tests such as A1C or fasting blood glucose, interpreted in clinical context.",
      caution:"Only a qualified healthcare professional can assess and diagnose diabetes. This page is not a screening tool or treatment plan."
    },
    hypertension: {
      category:"CARDIOVASCULAR CONDITION", name:"Hypertension",
      summary:"Hypertension means blood pressure is persistently higher than recommended levels. It often has no noticeable symptoms, which is why measurement matters.",
      features:"Most people feel well. Very high blood pressure with symptoms such as chest pain, severe headache, weakness or breathing difficulty needs urgent medical attention.",
      assessment:"Diagnosis generally requires properly taken blood-pressure measurements over time, sometimes including home or ambulatory readings.",
      caution:"A single reading may not establish a diagnosis. Do not change medication based on this educational summary; discuss readings with a clinician."
    },
    migraine: {
      category:"NEUROLOGICAL CONDITION", name:"Migraine",
      summary:"Migraine is a neurological disorder involving recurrent attacks that can include moderate or severe headache and other symptoms.",
      features:"Attacks may include nausea, sensitivity to light or sound, and in some people visual or sensory aura.",
      assessment:"A clinician usually evaluates the pattern, symptoms and medical history; other causes may need to be ruled out.",
      caution:"A sudden, unusually severe headache or headache with new weakness, confusion, fever or vision loss needs urgent medical assessment."
    },
    infection: {
      category:"INFECTIOUS DISEASE", name:"Bacterial infection",
      summary:"A bacterial infection occurs when disease-causing bacteria enter or multiply in the body. Different bacteria can affect different body sites.",
      features:"Possible features depend on the site and may include fever, pain, redness, swelling, cough or urinary symptoms.",
      assessment:"Clinicians consider symptoms and examination and may use laboratory tests or cultures to identify the cause.",
      caution:"Not every infection is bacterial, and antibiotics do not treat viral infections. A clinician decides whether testing or treatment is appropriate."
    },
    anemia: {
      category:"BLOOD CONDITION", name:"Anemia",
      summary:"Anemia is a condition in which the blood has a reduced capacity to carry oxygen, often because hemoglobin or red blood cells are low.",
      features:"Tiredness, weakness, pale skin, dizziness or shortness of breath can occur, depending on severity and cause.",
      assessment:"A blood count is commonly used; additional tests may help identify causes such as iron deficiency, vitamin deficiency or other conditions.",
      caution:"Anemia has many possible causes. Do not self-treat with supplements without discussing appropriate testing and advice with a healthcare professional."
    }
  };
  const diseaseButtons = $$(".disease-topic");
  const diseaseSearch = $("#diseaseLibrarySearch");
  const diseaseDetail = $("#diseaseDetail");
  function selectDisease(key) {
    const item = diseaseData[key];
    if (!item) return;
    diseaseButtons.forEach(button => button.classList.toggle("is-selected", button.dataset.topic === key));
    diseaseDetail.innerHTML = "";
    const category = document.createElement("span");
    category.className = "detail-label";
    category.textContent = item.category;
    const title = document.createElement("h3");
    title.textContent = item.name;
    const summary = document.createElement("p");
    summary.textContent = item.summary;
    const facts = document.createElement("div");
    facts.className = "disease-facts";
    [["COMMON FEATURES", item.features], ["HOW IT IS ASSESSED", item.assessment]].forEach(([label, value]) => {
      const block = document.createElement("div");
      const heading = document.createElement("b");
      heading.textContent = label;
      const body = document.createElement("span");
      body.textContent = value;
      block.append(heading, body);
      facts.append(block);
    });
    const caution = document.createElement("p");
    caution.className = "disease-caution";
    caution.textContent = item.caution;
    diseaseDetail.append(category, title, summary, facts, caution);
  }
  diseaseButtons.forEach(button => button.addEventListener("click", () => selectDisease(button.dataset.topic)));
  diseaseSearch?.addEventListener("input", () => {
    const term = diseaseSearch.value.trim().toLowerCase();
    let firstVisible = null;
    diseaseButtons.forEach(button => {
      const matches = button.textContent.toLowerCase().includes(term);
      button.hidden = !matches;
      if (matches && !firstVisible) firstVisible = button;
    });
    if (firstVisible && term.length > 1) selectDisease(firstVisible.dataset.topic);
  });

  // Mobile navigation: keep the same links accessible in a compact drawer
  const nav = $(".top-nav");
  const header = $(".site-header");
  if (nav && header) {
    const menuButton = document.createElement("button");
    menuButton.className = "mobile-menu-toggle";
    menuButton.type = "button";
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
    menuButton.textContent = "☰";
    header.insertBefore(menuButton, nav);
    menuButton.addEventListener("click", () => {
      const open = nav.classList.toggle("is-mobile-open");
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      menuButton.textContent = open ? "×" : "☰";
    });
    nav.addEventListener("click", event => {
      if (event.target.closest("a")) {
        nav.classList.remove("is-mobile-open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.textContent = "☰";
      }
    });
  }

  // Installable PWA. Browser install prompts require HTTPS (or localhost).
  let deferredInstallPrompt = null;
  const installButton = $("#installAppButton");
  const nudge = $("#installNudge");
  const nudgeButton = $("#installNudgeButton");
  const dismissNudge = $("#dismissInstallNudge");
  const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  function showInstallControls() {
    if (standalone) return;
    if (installButton) installButton.hidden = false;
    if (nudge) nudge.hidden = false;
  }
  async function installApp() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      if (installButton) installButton.hidden = true;
      if (nudge) nudge.hidden = true;
      return;
    }
    const isAppleMobile = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (isAppleMobile) {
      alert("To add this website to your iPhone or iPad: open it in Safari, tap Share, then choose “Add to Home Screen”.");
    } else {
      alert("Open your browser menu (⋮) and choose “Install app” or “Add to Home screen”. If that option is missing, make sure the site is hosted on HTTPS and try Chrome.");
    }
  }
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredInstallPrompt = event;
    showInstallControls();
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    if (installButton) installButton.hidden = true;
    if (nudge) nudge.hidden = true;
  });
  installButton?.addEventListener("click", installApp);
  nudgeButton?.addEventListener("click", installApp);
  dismissNudge?.addEventListener("click", () => { nudge.hidden = true; });
  if (!standalone) {
    window.setTimeout(() => {
      if (deferredInstallPrompt || /android|iphone|ipad|ipod/i.test(navigator.userAgent)) showInstallControls();
    }, 2200);
  }
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js?v=4").catch(() => {}));
  }
})();
