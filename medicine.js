(() => {
  "use strict";
  const form = document.getElementById("medicineSearchForm");
  if (!form) return;
  const input = document.getElementById("diseaseInput");
  const status = document.getElementById("medicineStatus");
  const results = document.getElementById("medicineResults");
  const chips = Array.from(document.querySelectorAll("[data-condition]"));
  const clean = value => value.trim().replace(/[^a-zA-Z0-9 -]/g, " ").replace(/\s+/g, " ").slice(0, 60);
  const excerpt = value => {
    const text = Array.isArray(value) ? value.join(" ") : (value || "");
    const normalized = text.replace(/\s+/g, " ").trim();
    return normalized.length > 360 ? normalized.slice(0, 357) + "…" : normalized;
  };
  const first = value => Array.isArray(value) ? (value[0] || "") : (value || "");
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
      setStatus("No clearly matched medicine-label records were returned for “" + condition + "”. Try a broader or more specific condition name, or consult the source database.", "error");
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
    const term = clean(condition);
    if (term.length < 3) {
      setStatus("Please enter at least 3 letters for a condition.", "error");
      results.innerHTML = "";
      return;
    }
    input.value = term;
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