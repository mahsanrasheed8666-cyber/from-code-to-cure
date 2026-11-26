(() => {
  "use strict";

  const form = document.getElementById("medicineSearchForm");
  if (!form) return;

  const input = document.getElementById("diseaseInput");
  const status = document.getElementById("medicineStatus");
  const results = document.getElementById("medicineResults");
  const suggestionBox = document.getElementById("conditionSuggestions");
  const chips = Array.from(document.querySelectorAll("[data-condition]"));

  // Curated spelling and wording help for common conditions.
  // Suggestions guide the search; they are not a diagnosis.
  const conditions = [
    { label: "Asthma", value: "asthma", aliases: ["asthma", "asthama", "asthma"] },
    { label: "Type 2 diabetes", value: "type 2 diabetes", aliases: ["type 2 diabetes", "type two diabetes", "diabetes", "diabeties", "diabities", "diabetis", "sugar"] },
    { label: "High blood pressure (hypertension)", value: "hypertension", aliases: ["hypertension", "hypertention", "hyper tension", "high blood pressure", "blood pressure"] },
    { label: "Migraine", value: "migraine", aliases: ["migraine", "migrane", "migrain", "migren"] },
    { label: "Bacterial infection", value: "bacterial infection", aliases: ["bacterial infection", "bacteria infection", "bacterial", "infection"] },
    { label: "Anemia", value: "anemia", aliases: ["anemia", "anaemia", "aneamia"] },
    { label: "Arthritis", value: "arthritis", aliases: ["arthritis", "arthritus", "arthiritis"] },
    { label: "Acid reflux", value: "acid reflux", aliases: ["acid reflux", "acidity", "heartburn", "gerd"] },
    { label: "Allergies", value: "allergy", aliases: ["allergy", "allergies", "allergys"] },
    { label: "Pneumonia", value: "pneumonia", aliases: ["pneumonia", "numonia", "pnuemonia"] },
    { label: "Depression", value: "depression", aliases: ["depression", "depresion"] },
    { label: "High cholesterol", value: "high cholesterol", aliases: ["high cholesterol", "cholesterol", "cholestrol"] },
    { label: "Epilepsy", value: "epilepsy", aliases: ["epilepsy", "epilepsi"] },
    { label: "Thyroid disease", value: "thyroid", aliases: ["thyroid", "thyriod", "thyroid disease"] },
    { label: "Influenza (flu)", value: "influenza", aliases: ["influenza", "influenza flu", "flu", "influenzae"] },
    { label: "Common cold", value: "common cold", aliases: ["common cold", "cold", "common colds"] },
    { label: "Urinary tract infection (UTI)", value: "urinary tract infection", aliases: ["urinary tract infection", "urinary infection", "uti", "urinery tract infection"] },
    { label: "Gout", value: "gout", aliases: ["gout", "gaut"] },
    { label: "Eczema", value: "eczema", aliases: ["eczema", "ecsema", "exzema"] }
  ];

  const clean = value => value.trim().replace(/[^a-zA-Z0-9 -]/g, " ").replace(/\s+/g, " ").slice(0, 60);
  const excerpt = value => {
    const text = Array.isArray(value) ? value.join(" ") : (value || "");
    const normalized = text.replace(/\s+/g, " ").trim();
    return normalized.length > 360 ? normalized.slice(0, 357) + "…" : normalized;
  };
  const first = value => Array.isArray(value) ? (value[0] || "") : (value || "");

  function editDistance(a, b) {
    const row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let previous = row[0];
      row[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const old = row[j];
        row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
        previous = old;
      }
    }
    return row[b.length];
  }

  function matchScore(query, alias) {
    if (alias === query) return 1;
    if (alias.startsWith(query) || query.startsWith(alias)) return 0.92;
    if (alias.includes(query) || query.includes(alias)) return 0.84;
    const distance = editDistance(query, alias);
    const longest = Math.max(query.length, alias.length);
    return longest ? 1 - distance / longest : 0;
  }

  function suggestionsFor(raw) {
    const query = clean(raw).toLowerCase();
    if (query.length < 2) return [];
    return conditions.map(item => ({
      item,
      score: Math.max(...item.aliases.map(alias => matchScore(query, alias)))
    }))
      .filter(result => result.score >= 0.58)
      .sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label))
      .slice(0, 5)
      .map(result => result.item);
  }

  function canonicalCondition(raw) {
    const query = clean(raw).toLowerCase();
    if (!query) return "";
    const exact = conditions.find(item => item.aliases.includes(query));
    if (exact) return exact.value;
    const best = conditions
      .map(item => ({ item, score: Math.max(...item.aliases.map(alias => matchScore(query, alias))) }))
      .sort((a, b) => b.score - a.score)[0];
    return best && best.score >= 0.68 ? best.item.value : clean(raw);
  }

  let visibleSuggestions = [];
  let activeSuggestion = -1;

  function hideSuggestions() {
    if (!suggestionBox) return;
    suggestionBox.hidden = true;
    suggestionBox.replaceChildren();
    visibleSuggestions = [];
    activeSuggestion = -1;
    input.setAttribute("aria-expanded", "false");
  }

  function chooseSuggestion(item) {
    input.value = item.value;
    hideSuggestions();
    input.focus();
  }

  function showSuggestions() {
    if (!suggestionBox) return;
    const matches = suggestionsFor(input.value);
    visibleSuggestions = matches;
    activeSuggestion = -1;
    suggestionBox.replaceChildren();
    if (!matches.length) {
      hideSuggestions();
      return;
    }
    matches.forEach((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "condition-suggestion";
      button.id = "condition-suggestion-" + index;
      button.setAttribute("role", "option");
      button.setAttribute("aria-selected", "false");
      button.textContent = item.label;
      button.addEventListener("mousedown", event => event.preventDefault());
      button.addEventListener("click", () => chooseSuggestion(item));
      suggestionBox.append(button);
    });
    suggestionBox.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }

  function highlightSuggestion(index) {
    activeSuggestion = index;
    Array.from(suggestionBox.querySelectorAll(".condition-suggestion")).forEach((button, i) => {
      const active = i === index;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
    });
    if (index >= 0) input.setAttribute("aria-activedescendant", "condition-suggestion-" + index);
    else input.removeAttribute("aria-activedescendant");
  }

  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", "conditionSuggestions");
  input.setAttribute("aria-expanded", "false");
  input.addEventListener("input", showSuggestions);
  input.addEventListener("focus", showSuggestions);
  input.addEventListener("keydown", event => {
    if (suggestionBox && !suggestionBox.hidden && visibleSuggestions.length) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        highlightSuggestion((activeSuggestion + 1) % visibleSuggestions.length);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        highlightSuggestion(activeSuggestion <= 0 ? visibleSuggestions.length - 1 : activeSuggestion - 1);
      } else if (event.key === "Enter" && activeSuggestion >= 0) {
        event.preventDefault();
        chooseSuggestion(visibleSuggestions[activeSuggestion]);
      } else if (event.key === "Escape") {
        hideSuggestions();
      }
    }
  });
  document.addEventListener("click", event => {
    if (suggestionBox && !suggestionBox.contains(event.target) && event.target !== input) hideSuggestions();
  });

  function setStatus(message, kind = "") {
    status.className = "medicine-status" + (kind ? " " + kind : "");
    status.textContent = message;
  }

  function render(records, condition) {
    const seen = new Set();
    const items = [];
    records.forEach(record => {
      const f = record.openfda || {};
      const generic = first(f.generic_name) || first(f.substance_name);
      const brand = first(f.brand_name);
      const name = generic || brand;
      if (!name) return;
      const key = (generic + "|" + brand).toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      const indication = excerpt(record.indications_and_usage);
      const maker = first(f.manufacturer_name);
      const route = first(f.route);
      const formName = first(f.dosage_form);
      const setId = first(f.spl_set_id) || record.set_id || "";
      const link = setId ? "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=" + encodeURIComponent(setId) : "https://open.fda.gov/apis/drug/label/";
      items.push({name, brand, maker, route, formName, indication, link});
    });
    if (!items.length) {
      setStatus("No clearly matched medicine-label records were returned for “" + condition + "”. Try a broader or more specific condition name, or choose a suggested condition.", "error");
      return;
    }
    setStatus("Showing " + items.length + " distinct medicine label result(s) matching “" + condition + "”. These are U.S. label records, not a global medicine list.");
    results.innerHTML = items.slice(0, 10).map(item => {
      const safe = value => String(value || "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
      const meta = [item.route, item.formName, item.maker].filter(Boolean).map(v => "<span>" + safe(v) + "</span>").join("");
      return "<article class='medicine-result'><div class='medicine-result-top'><div><h3>" + safe(item.name) + "</h3>" + (item.brand ? "<div class='medicine-brand'>Brand name listed: " + safe(item.brand) + "</div>" : "") + "</div><span class='medicine-source-tag'>FDA LABEL RECORD</span></div><div class='medicine-meta'>" + meta + "</div><p><b>Label information:</b> " + safe(item.indication || "The record did not provide a readable indication excerpt.") + "</p><a href='" + safe(item.link) + "' target='_blank' rel='noopener noreferrer'>Open source label ↗</a></article>";
    }).join("");
  }

  async function search(condition) {
    const term = canonicalCondition(condition);
    if (term.length < 3) {
      setStatus("Please enter at least 3 letters for a condition.", "error");
      results.innerHTML = "";
      return;
    }
    input.value = term;
    hideSuggestions();
    results.innerHTML = "";
    setStatus("Searching public FDA drug-label records…", "loading");
    const query = 'indications_and_usage:"' + term + '"';
    const url = "https://api.fda.gov/drug/label.json?search=" + encodeURIComponent(query) + "&limit=40";
    try {
      const response = await fetch(url, {headers: {"Accept":"application/json"}});
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 404) {
          setStatus("No matching label records were found for “" + term + "”. Try a different wording or one of the suggested topics.", "error");
          return;
        }
        throw new Error("The source returned status " + response.status);
      }
      render(data.results || [], term);
    } catch (error) {
      setStatus("We couldn't reach the FDA data service right now. Check your internet connection and try again. This search needs an internet connection.", "error");
    }
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    search(input.value);
  });
  chips.forEach(chip => chip.addEventListener("click", () => search(chip.dataset.condition)));
})();
