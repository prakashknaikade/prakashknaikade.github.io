---
# Leave the homepage title empty to use the site title
title: ""
date: 2022-10-24
type: landing

design:
  # Default section spacing
  spacing: "2rem"

sections:

  - block: resume-biography-3
    content:
      # Choose a user profile to display (a folder name within `content/authors/`)
      username: admin
      text: ""
      # Show a call-to-action button under your biography? (optional)
      button:
        text: Download CV
        url: uploads/resume.pdf
    design:
      # Styled in assets/css/custom.css (theme-aware gradient + particles)
      css_class: hero-section
      spacing:
        padding: ["0", "0", "0", "0"]

  - block: markdown
    design:
      # Optional: Control the width of the block content
      columns: '1'
      # Optional: Use custom CSS classes (see assets/css/custom.css)
      css_class: 'section-research'
    content:
      title: '📚 My Research'
      subtitle: ''
      text: |-
          <div style="font-size: 1.1rem;">

          I am a Doctoral Fellow at Aalborg University, working on XRAI4AEC, under the supervision of <a href=https://vbn.aau.dk/en/persons/anmo>Prof. Andreas Møgelmose</a>, <a href=https://vbn.aau.dk/en/persons/elm>Prof. Kasper Elmholdt</a> and <a href=https://vbn.aau.dk/en/persons/tbm>Prof. Thomas Moeslund</a>.

          Previously, I completed my Master’s in Media Computer Science from the Faculty of Mathematics and Computer Science, Saarland University, Germany, where my focus was on (3D) computer vision, machine learning, HCI, and computational multimedia. I worked on my master thesis at Max Planck Institute for Informatics. During my masters, I was junior researcher at August-Wilhelm Scheer Institute and also interned as computer vision engineer in BASF and Fenris GmbH. Before moving to Europe, I received my bachelor’s degree in Computer Engineering from the Pune University in India.  

          My research interests span in the broad areas of 3D-Reconstruction, Neural Rendering, Radiance Field Methods, Novel View Synthesis, Motion Capture, Scene Understanding, Scene Interaction, LLMs, VLMs, Digital Twins, AR/VR, and generally (3D) Computer Vision, GenAI, XR, HCI, Data Science, and Deep/Machine Learning, to solve complex problems with impactful AI-driven solutions.  
          
          Currently driving XRAI4AEC towards sustainability.  
          Please reach out to collaborate 😃
          </div>

          <div class="logo-section" aria-label="Affiliations">
            <div class="logo-row">
              <a href="https://www.en.aix.aau.dk/" target="_blank" rel="noopener"><img src="/uploads/AX_Logo.png" class="logo-ax" alt="AI Xpertise Lab" width="600" height="324" loading="lazy" decoding="async"></a>
              <a href="https://vap.aau.dk/" target="_blank" rel="noopener"><img src="/uploads/vap.png" class="logo-vap" alt="VAP Lab" width="663" height="500" loading="lazy" decoding="async"></a>
              <a href="https://www.en.aau.dk/" target="_blank" rel="noopener"><img src="/uploads/aau.png" class="logo-aau" alt="Aalborg University" width="1500" height="1500" loading="lazy" decoding="async"></a>
              <a href="https://www.aicentre.dk/" target="_blank" rel="noopener"><img src="/uploads/PCAI.png" class="logo-pcai" alt="PCAI" width="805" height="219" loading="lazy" decoding="async"></a>
            </div>

            <div class="logo-row">
              <a href="https://www.unipune.ac.in/" target="_blank" rel="noopener"><img src="/uploads/logo_SPPU.png" class="logo-sppu" alt="Pune University" width="320" height="288" loading="lazy" decoding="async"></a>
              <a href="https://www.uni-saarland.de/" target="_blank" rel="noopener"><img src="/uploads/Logo_UDS.svg" class="logo-uds" alt="Saarland University" width="780" height="342" loading="lazy" decoding="async"></a>
              <a href="https://www.mpi-inf.mpg.de/" target="_blank" rel="noopener"><img src="/uploads/mpi_logo.svg" class="logo-mpi" alt="Max Planck Institute" width="1528" height="300" loading="lazy" decoding="async"></a>
              <a href="https://www.aws-institut.de/" target="_blank" rel="noopener"><img src="/uploads/Logo_AWSi.svg" class="logo-awsi" alt="August-Wilhelm Scheer Institute" width="319" height="112" loading="lazy" decoding="async"></a>
            </div>
          </div>

  - block: collection
    id: papers
    content:
      title: 📜 Publications
      text: ""
      filters:
        folders:
          - publications
    design:
      view: article-cite-grid
      

  - block: collection
    id: news
    content:
      title: 📰 Recent News
      subtitle: ''
      text: ""
      # Page type to display. E.g. post, talk, publication...
      page_type: post
      # Choose how many pages you would like to display (0 = all pages)
      count: 5
      # Filter on criteria
      filters:
        author: ""
        category: ""
        tag: ""
        exclude_featured: false
        exclude_future: false
        exclude_past: false
        publication_type: ""
      # Choose how many pages you would like to offset by
      offset: 0
      # Page order: descending (desc) or ascending (asc) date.
      order: desc
      archive:
        enable: true
        text: All news
        link: post/
    design:
      # Choose a layout view
      view: date-title-summary
      # Reduce spacing
      spacing:
        padding: ""

  - block: markdown
    id: ama
    design:
      columns: '1'
    content:
      title: '💬 Ask Me Anything'
      subtitle: ''
      text: |-
        <div class="ama-card embed-lazy" data-src="https://prakashknaikade-ask-about-me.hf.space" data-title="Ask About Me: Prakash's AI assistant" data-theme-param="__theme" data-pagefind-ignore>
          <div class="embed-stage">
            <p class="ama-lead">Questions about my research, papers or experience? Ask my AI assistant.</p>
            <div class="ama-actions">
              <button type="button" class="btn btn-primary" data-embed-load>Start chat</button>
              <a class="btn btn-secondary" href="https://prakashknaikade-ask-about-me.hf.space" target="_blank" rel="noopener">Open in a new tab</a>
            </div>
            <p class="ama-note">It answers only from this website and can make mistakes, so check the pages it links. It runs on Hugging Face and loads when you start it; your questions are processed by third-party AI providers (Groq, Google, OpenRouter).</p>
          </div>
        </div>

---
