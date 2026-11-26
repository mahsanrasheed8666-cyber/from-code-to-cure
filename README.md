# From Code to Cure — Medical Evolution & AI Discovery Explorer

A responsive educational website about the history of medicine, AI in healthcare, drug discovery, and a source-linked medicine-label search.

## Run locally

1. Open D:\Development\Projects in File Explorer.
2. Double-click index.html to open the website.
3. An internet connection is required for the live FDA medicine-label lookup.

The website uses plain HTML, CSS and JavaScript. No paid API key, npm package or build step is required.

## Website experience

- Interactive medical-history timeline with era filters.
- Selectable world discovery map with short historical stories.
- Searchable disease-learning library with plain-language summaries.
- AI in medical imaging, biological data, drug discovery and protein science.
- AlphaFold explainer and limitations.
- Medicine finder using the public openFDA drug-label API.
- Five-stage interactive drug-discovery workflow.
- Fictional molecule-ranking lab simulation with adjustable teaching weights.
- Four-question quiz with instant feedback.
- Five-speaker presentation run sheet and optional 11-slide presentation mode.
- Responsive mobile navigation and a soft ivory, sage and muted-teal visual theme.

## Install on a phone (PWA)

The project includes a web app manifest, app icon, service worker and browser install controls.

**Important:** browser installation and offline caching require the website to be served from HTTPS (or localhost). Opening index.html directly as a file:// page will not show the install prompt. Once hosted on a secure HTTPS address, supported Android browsers can show the install prompt; on iPhone/iPad, visitors can use Safari's Share menu → Add to Home Screen. The service worker caches the website shell for repeat/offline opening; live FDA medicine search still needs internet.

## Medicine search scope and safety

The medicine finder displays matching U.S. FDA product-label records. It is **not** a complete worldwide medicine directory and does not establish current availability or approval in Pakistan or any other country. Product-label records may be incomplete or duplicated. FDA documentation explains that submitted label information is not independently verified by the agency.

The search is educational only. It does not diagnose, recommend a medicine, calculate a dose, or replace a qualified clinician or pharmacist. Visitors are advised to seek professional medical advice before medication decisions.

Source: https://open.fda.gov/apis/drug/label/

## Scientific note

The molecule names and scores in the virtual bench are fictional and illustrative. They are not experimental measurements, clinical evidence, or medical advice. AI predictions do not replace laboratory validation, preclinical evaluation, clinical trials, or regulatory review.

## Presentation controls

- Right / Left arrow or Page Down / Page Up: next / previous slide.
- Home / End: first / last slide.
- Escape: close presentation mode.
- Speaker notes appear beside each slide.

## References

- Jumper et al. (2021), “Highly accurate protein structure prediction with AlphaFold,” *Nature*: https://www.nature.com/articles/s41586-021-03819-2
- AlphaFold Protein Structure Database (EMBL-EBI): https://alphafold.ebi.ac.uk/
- U.S. FDA, Artificial Intelligence and Machine Learning in Drug Development: https://www.fda.gov/science-research/science-and-research-special-topics/artificial-intelligence-and-machine-learning-aiml-drug-development
- openFDA Drug Labeling API: https://open.fda.gov/apis/drug/label/
- Mak & Pichika (2019), “Artificial intelligence in drug development: present status and future prospects,” *Drug Discovery Today*, 24(3), 773–780: https://pmc.ncbi.nlm.nih.gov/articles/PMC6989241/
