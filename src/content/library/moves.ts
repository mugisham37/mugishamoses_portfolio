// Moves: how to use ONE tool for one result (PLAYS_PLAN §2.1). Keyed by Library slug; shown on the tool's page.
// Import-free. confidence: stated = as the reel says it · strengthened = reel + docs · researched = docs/practice · tested = you ran it.
// Every move cites its reels; research (PLAYS_PLAN §2.2) upgrades confidence and adds URLs, nothing is marked higher without a source.

export type Move = {
  goal: string;
  steps: string[];
  prompt?: string;
  pitfalls?: string[];
  time?: string;
  reels: string[];
  urls?: string[];
  confidence: "stated" | "strengthened" | "researched" | "tested";
};

export const MOVES: Record<string, Move[]> = {
  "google-search-console": [
    {
      goal: "Lift a page's ranking with the words people already find it for",
      steps: [
        "Performance → Pages → open the page you want to rank higher.",
        "Turn on Average position; sort queries by Impressions.",
        "Copy queries and synonyms with many impressions but few clicks.",
        "Copy the page's full text.",
        "Paste both into Claude and ask where those words fit naturally.",
        "Publish, then compare position for those queries after 2–4 weeks.",
      ],
      prompt: "Here is my page copy and the search queries it already shows up for with few clicks: [QUERIES]. Suggest exactly where each fits naturally in [PAGE COPY]. Don't stuff; keep my voice.",
      pitfalls: ["Keyword stuffing reads badly and can hurt ranking.", "Give changes weeks, not days."],
      time: "30 minutes",
      reels: ["DeuVHlIAqBu"],
      confidence: "stated",
    },
    {
      goal: "Get a new site indexed",
      steps: ["Verify the domain.", "Submit sitemap.xml.", "Request indexing for the key public pages."],
      time: "15 minutes",
      reels: ["DaSpPVGsu-o", "Dgcvs7csT5L"],
      confidence: "stated",
    },
  ],
  resend: [
    {
      goal: "Send app and marketing mail from separate subdomains",
      steps: [
        "Add two sending domains, e.g. mail.example.com (signups, billing) and news.example.com (marketing).",
        "Add the SPF, DKIM and DMARC records Resend shows to your DNS.",
        "Wait for verification, then point app mail and marketing mail at their own subdomain.",
      ],
      pitfalls: ["If marketing mail gets flagged as spam, app mail on its own subdomain keeps landing."],
      time: "20 minutes plus DNS wait",
      reels: ["DaSpPVGsu-o"],
      confidence: "stated",
    },
  ],
  "google-analytics-ga4": [
    {
      goal: "Know whether your site gets visitors at all",
      steps: ["Install the tag on every page.", "Check real-time reports while you browse your own site.", "Link it to Search Console."],
      reels: ["Dgcvs7csT5L"],
      confidence: "stated",
    },
  ],
  "llms-txt": [
    {
      goal: "Give AI assistants a summary of your business",
      steps: [
        "Ask an assistant who's best at what you do in your town; note the answer.",
        "Ask Claude to read your website and write /llms.txt: what you do, who for, why pick you.",
        "Publish it at the site root.",
        "Ask the same question again in a few weeks.",
      ],
      prompt: "Read [SITE URL] and write an llms.txt that explains what this business does, who it serves, where, and why someone should choose it.",
      pitfalls: ["No major assistant has confirmed it reads llms.txt; reviews and listings matter more."],
      time: "5 minutes",
      reels: ["pasted-llms-txt-chatgpt-recommendations"],
      confidence: "stated",
    },
  ],
  capacitor: [
    {
      goal: "Wrap an existing web app for the app stores",
      steps: [
        "Have your agent add Capacitor to the web project and generate the iOS and Android shells.",
        "Add the native features stores expect (push notifications, share, offline screen).",
        "Connect store purchases to the same user accounts as web payments.",
      ],
      pitfalls: ["Stores reject thin webview wrappers.", "Digital goods sold in-app go through store billing, not Stripe."],
      time: "2–4 days",
      reels: ["DdzyjjWP5Ww"],
      confidence: "stated",
    },
  ],
  supabase: [
    {
      goal: "Stop your app polling the server",
      steps: [
        "Find loops that fetch data every few seconds.",
        "Replace each with a realtime subscription to the table or channel.",
        "Unsubscribe when the screen closes.",
      ],
      prompt: "Find every place this app polls the server on a timer and replace it with a Supabase realtime subscription. No fallbacks: replace the old code and delete it.",
      pitfalls: ["Polling drains battery and frame rate on phones."],
      reels: ["Dc_n_JQR3LQ"],
      confidence: "stated",
    },
  ],
  convex: [
    {
      goal: "Push data to the app when it changes",
      steps: ["Move data reads to reactive queries.", "Delete the polling timers.", "Check the UI updates when data changes elsewhere."],
      reels: ["Dc_n_JQR3LQ"],
      confidence: "stated",
    },
  ],
  strix: [
    {
      goal: "Review every pull request for security issues",
      steps: ["Install Strix in the repo.", "Run it on each PR before merging.", "Apply the fix prompt it gives for each issue."],
      pitfalls: ["Check the network tab for keys like sk- in requests yourself too: that's how attackers find them."],
      reels: ["DgmI0MnufuV"],
      confidence: "stated",
    },
  ],
  "sapper-v2": [
    {
      goal: "Pentest your own app with an agent swarm",
      steps: [
        "Install it in Claude Code or Codex.",
        "Point it at a staging copy of your app.",
        "A commander agent plans; a swarm attacks in parallel; a verifier drops false positives.",
        "Fix the confirmed list.",
      ],
      pitfalls: ["Only on apps you own or are authorised to test."],
      reels: ["DgqvpD9h90U"],
      confidence: "stated",
    },
  ],
  setapp: [
    {
      goal: "Add bundle revenue to an app you already sell",
      steps: ["Find bundles without an app like yours.", "Polish the app.", "Apply; keep selling it directly too."],
      reels: ["DdmSti7R_lJ"],
      confidence: "stated",
    },
  ],
  trustmrr: [
    {
      goal: "List an app with verified revenue for sale",
      steps: ["Connect Stripe so revenue is verified.", "Create the listing.", "Also list on SideProjectors."],
      reels: ["DcVXKcgOwLh"],
      confidence: "stated",
    },
  ],
  sideprojectors: [
    { goal: "Sell a hackathon or side project", steps: ["Write what it does and who'd buy it.", "List it.", "Answer buyer questions fast."], reels: ["DcVXKcgOwLh"], confidence: "stated" },
  ],
  posthog: [
    {
      goal: "Find the visitor types on your landing page",
      steps: [
        "Have your agent install PostHog on the page.",
        "Wait about two weeks for data.",
        "Ask an agent to break visitors into archetypes by clicks, pages and company type.",
        "Write one follow-up email per archetype.",
      ],
      pitfalls: ["Only email visitors who opted in."],
      reels: ["Dd_7b41RsOx"],
      confidence: "stated",
    },
  ],
  kev: [
    {
      goal: "Sort messages in half a second each",
      steps: [
        "Open Kev's demo on Hugging Face.",
        "Paste a message; ask narrow questions (which team? urgent? how angry?).",
        "Use the percentage: auto-route the sure answers, send the unsure ones to a person.",
      ],
      pitfalls: ["It decides; it can't chat or look things up."],
      time: "10 minutes to try",
      reels: ["DgnAPfgt0eq"],
      confidence: "stated",
    },
  ],
  colibri: [
    { goal: "Run a big open model on an 8 GB machine", steps: ["Install it.", "Let it check your PC and pick a model.", "Use it daily: it learns which parts to keep loaded."], pitfalls: ["Speed depends on your SSD."], reels: ["Dgd1_8aOP1P"], confidence: "stated" },
  ],
  apify: [
    { goal: "Give your agent the web", steps: ["Connect Apify to your agent.", "Pick ready-made scrapers (Instagram profiles, YouTube transcripts, Reddit posts).", "Ask the agent for the data; it runs the scraper."], pitfalls: ["Respect each site's terms."], reels: ["DgmDqqyhOmW"], confidence: "stated" },
  ],
  "amazon-bedrock": [
    { goal: "Get API access to top models through AWS", steps: ["Create an AWS account.", "Console → Bedrock → API keys → generate a long-term key.", "Model catalog → pick a model → open playground."], pitfalls: ["The 'free for six months' claim is unverified: set a billing alarm first."], reels: ["DcXo-odRnkZ"], confidence: "stated" },
  ],
  "nod-n8n": [
    { goal: "Run an open-source background agent on your own machine", steps: ["Install it.", "Pick the model (local works).", "Connect apps one by one.", "Use the vault for secrets instead of pasting them."], reels: ["DgdOr_uMw6t"], confidence: "stated" },
  ],
  arcads: [
    {
      goal: "Generate UGC video ads from a product photo",
      steps: [
        "Install the Arcads skill in Claude Code from its GitHub link.",
        "Upload the product photo.",
        "Ask: 'make a UGC ad for this'. Claude writes scripts and picks avatars.",
        "Videos render in Arcads and download to your folder.",
      ],
      pitfalls: ["Disclose AI actors where required."],
      reels: ["DezcAMJsi2x"],
      confidence: "stated",
    },
  ],
  "higgsfield-ai": [
    {
      goal: "Make a Vox-style explainer inside Claude",
      steps: ["Connect Higgsfield to Claude in settings.", "Add a Vox-style skill.", "Give the topic and length.", "Claude researches, scripts, generates cut-outs, animates, captions and adds sound."],
      reels: ["Dgj4benBOgW"],
      confidence: "stated",
    },
    {
      goal: "Keep characters consistent across episodes",
      steps: ["Three-panel sheet per character (front, back, face).", "Generate each location once.", "One master prompt holds characters, locations and rules.", "Add a short story per episode; redo broken shots only."],
      reels: ["DgnT-7MTteB"],
      confidence: "stated",
    },
  ],
  "make-the-film": [
    {
      goal: "Turn one line into a short film with no video model",
      steps: ["Install the skill with one command.", "Ask: 'make a fast-paced 10-second film of …, with a twist'.", "Claude writes the story, codes every shot, composes music, checks frames and exports."],
      pitfalls: ["Best on a strong NVIDIA GPU."],
      reels: ["DgjxikLvLWK", "DgkOi52IGVe"],
      confidence: "stated",
    },
  ],
  "mixamo-llm-mocap": [
    { goal: "Animate a character from a phone video", steps: ["Film with a locked camera.", "Run it through the tool.", "Retarget onto a Mixamo character; the agent runs the loop."], reels: ["Dgc9KO2xCIL"], confidence: "stated" },
  ],
  "sculta-formerly-forma-the-reel-s-sculptr": [
    { goal: "Model a prop by describing it", steps: ["Install the AI-first modeler.", "Give short commands: box, cut a hole, round the edges.", "Export for the rest of the pipeline."], pitfalls: ["Modeling only: no rendering, rigging or materials."], reels: ["pasted-sculptr-blender-for-ai"], confidence: "stated" },
  ],
  "fonts-in-use": [
    { goal: "Feed your agent real typography taste", steps: ["Browse by context (menus, covers, posters).", "Collect 10 examples you like.", "Give them to Claude and ask it to write the rules behind them."], prompt: "Here are 10 designs I like. Write the typographic rules they share: families, pairing, scale, spacing, case. Then apply them to [PROJECT].", reels: ["Dgk67ChKghn"], confidence: "stated" },
  ],
  "are-na": [
    { goal: "Turn a mood board into design rules", steps: ["Make a channel of references.", "Drop 10 images into a Claude project.", "Ask it to write the rules behind them."], reels: ["Dgk67ChKghn"], confidence: "stated" },
  ],
  "unslop-anything": [
    {
      goal: "Strip the AI look from a finished site",
      steps: ["Run it on the project.", "Check against the 20 rules: one accent, solid text colour, one primary action, specific copy, no vanity metrics, no decorative icons, no purple gradient.", "Fix screen by screen."],
      reels: ["DgcWRzLzk7E", "pasted-six-claude-code-skills"],
      confidence: "stated",
    },
  ],
  "gather-by-dao": [
    { goal: "Turn a photo into a movable 3D point cloud", steps: ["Drag in up to four photos.", "It estimates depth.", "Adjust depth, drift and the scan effect; drag to rotate."], reels: ["Dgk7sDFtwG3"], confidence: "stated" },
  ],
  teardown: [
    { goal: "Build an interactive exploded 3D machine", steps: ["Install the skill.", "Describe the device in one sentence.", "Play with the result in the browser; embed it."], reels: ["DgswaiZB3As"], confidence: "stated" },
  ],
  postiz: [
    { goal: "Schedule posts across platforms from one place", steps: ["Self-host or use the hosted version.", "Connect accounts.", "Queue the week's posts and hook variants."], reels: ["DfKsItXOmwT"], confidence: "stated" },
  ],
  "ppt-master": [
    { goal: "Turn a doc or PDF into an editable deck", steps: ["Give it the Word doc or PDF.", "Review the generated deck.", "Edit in PowerPoint."], reels: ["DfKsItXOmwT"], confidence: "stated" },
  ],
  // Written from each tool's card (COMBINATIONS_PLAN §5); confidence says how far to trust them.
  "drawio-design": [{"goal": "Turn a brief or findings into an editable draw.io diagram", "steps": ["Collect the brief or findings as plain bullet points.", "Ask your agent (with the skill loaded) to produce a draw.io diagram from them.", "Open the generated .drawio file in draw.io (desktop or web).", "Fix labels and layout by hand, then export PNG or SVG for the doc."], "prompt": "Using the drawio-design skill, turn these points into a clear draw.io diagram with labelled boxes and arrows: [POINTS]. Save as a .drawio file.", "pitfalls": ["Too many nodes in one diagram; split into several."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "gestalt-ai-design-model": [{"goal": "Get a first wireframe from an idea or reference image", "steps": ["Write the idea in 2-3 sentences: who it is for and the main screen.", "Add a reference image or moodboard if you have one.", "Generate a wireframe and pick the closest variant.", "Iterate with short, specific change requests.", "Hand the result to your UI code tool to build the page."], "pitfalls": ["Vague prompts give generic layouts."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "birefnet": [{"goal": "Cut the background out of an image cleanly", "steps": ["Pick the image with a clear subject.", "Run BiRefNet (its demo or the open-source model) on the image.", "Download the mask or transparent PNG.", "Check edges like hair and fine detail; retry at higher resolution if rough."], "pitfalls": ["Low-res input gives jagged edges.", "Busy, low-contrast backgrounds confuse the mask."], "time": "5 minutes", "reels": [], "confidence": "strengthened"}],
  "free-faces-gallery": [{"goal": "Pick a free display font for a brand or page", "steps": ["Browse the gallery and shortlist 3 faces that fit the brand tone.", "Check each font's license on its source page.", "Download and test the headline and body text in your real layout.", "Keep one display face and pair it with a plain body font."], "pitfalls": ["License terms differ per font; check before commercial use."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "noise-getnoise-com": [{"goal": "Use Noise to shape a brand direction from an idea", "steps": ["Write the brand idea and audience in a few lines.", "Gather references or a moodboard.", "Use Noise to explore directions and pick one.", "Write down the chosen colors, type and tone for the next tool."], "pitfalls": ["Card info is thin; check the site for what it currently offers."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "openai-whisper": [{"goal": "Transcribe a recording into text or subtitles", "steps": ["pip install -U openai-whisper and install ffmpeg.", "Run: whisper recording.mp3 --model small (or medium for accuracy).", "Add --language en if you know it, to skip detection.", "Use the .txt for documents or the .srt/.vtt for subtitles.", "Skim and fix names and jargon."], "pitfalls": ["Large models are slow without a GPU.", "Can hallucinate text on silence; trim dead air."], "time": "10 minutes plus run time", "reels": [], "confidence": "strengthened"}],
  "ghost-downloader-3": [{"goal": "Bulk-download reference images for a moodboard", "steps": ["Collect the image or file URLs you want.", "Add them to Ghost Downloader 3 as download tasks.", "Set the output folder to your moodboard folder.", "Sort and delete weak picks after download."], "pitfalls": ["Respect the source sites' terms and copyright."], "time": "10 minutes", "reels": [], "confidence": "strengthened"}],
  "arctic-digital-nomads-grant": [{"goal": "Apply for the grant with your CV", "steps": ["Read the official eligibility rules and deadline.", "Tailor your CV to the grant's stated goals.", "Prepare any required statement or proof of remote work.", "Submit before the deadline and note the confirmation."], "pitfalls": ["Verify the program is current on the official site before investing time."], "time": "2 hours", "reels": [], "confidence": "strengthened"}],
  "21st-dev": [{"goal": "Drop a ready-made React component into a page", "steps": ["Search 21st.dev for the component you need (e.g. pricing, hero).", "Open it and check the preview and dependencies.", "Copy the install command or code into your project.", "Adjust props, text and styles to your design system.", "Render it in the page and check mobile."], "pitfalls": ["Components may pull extra deps; check before installing.", "Match its Tailwind setup to yours."], "time": "15 minutes", "reels": [], "confidence": "strengthened"}],
  "giphy": [{"goal": "Add a reaction GIF or sticker to a cut", "steps": ["Search GIPHY for the reaction or sticker.", "Download it (MP4 or GIF) or copy the link.", "Place it on a layer in your video editor.", "Trim and size it so it doesn't cover key content."], "pitfalls": ["Check usage rights for commercial videos."], "time": "5 minutes", "reels": [], "confidence": "strengthened"}],
  "openreply": [{"goal": "Draft replies to grow audience on your posts", "steps": ["Connect the social account per the project's README.", "Pick the posts or threads to reply to.", "Generate reply drafts.", "Edit each draft in your own voice before sending."], "pitfalls": ["Auto-posting can break platform rules; review before sending."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "awesome-rive": [{"goal": "Find a Rive animation or runtime example for a page", "steps": ["Open the awesome-rive list and scan the section you need.", "Pick an example close to your effect.", "Check which runtime it uses (web, React).", "Copy the .riv and runtime setup into your page and test."], "pitfalls": ["Curated links go stale; check last update."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "laya": [{"goal": "Run a local model and use it from an agent", "steps": ["Install Laya per its README.", "Download a model that fits your RAM/VRAM.", "Start it and test one prompt locally.", "Point your agent at its local endpoint."], "pitfalls": ["Model too large for your hardware will be very slow."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "behavioral-interview-star": [{"goal": "Turn your experience into STAR interview answers", "steps": ["List 5 real projects or incidents from your CV.", "For each, write Situation, Task, Action, Result in 4 lines.", "Put a number in each Result where possible.", "Practice aloud and keep each answer under 2 minutes."], "prompt": "Turn this experience into a STAR answer under 150 words, with a measurable result: [EXPERIENCE].", "pitfalls": ["Too much Situation, too little Action."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "scantrader-warning-entry": [{"goal": "Check this entry before trusting it with money", "steps": ["Read why the library flags it with a warning.", "Search for independent reviews and regulator notices.", "Do not deposit funds or share keys until verified."], "pitfalls": ["Flagged as a warning entry; treat claims as unverified."], "time": "15 minutes", "reels": [], "confidence": "strengthened"}],
  "gltf-blender-io": [{"goal": "Export a Blender scene as glTF for web or games", "steps": ["Apply transforms and check materials use Principled BSDF.", "File > Export > glTF 2.0.", "Choose .glb (single file) and include only what you need.", "Load the .glb in a glTF viewer or your engine to check."], "pitfalls": ["Node-based shader tricks don't export; bake them.", "Unapplied scale causes wrong size."], "time": "15 minutes", "reels": [], "confidence": "strengthened"}],
  "bitnet": [{"goal": "Run a 1-bit LLM locally on CPU", "steps": ["Clone the BitNet repo and install requirements per README.", "Download a supported BitNet model.", "Run the setup script to build the kernels.", "Run inference with the provided script and test a prompt."], "pitfalls": ["Only supported BitNet models work; ordinary models don't."], "time": "45 minutes", "reels": [], "confidence": "strengthened"}],
  "stripe": [{"goal": "Take your first payment on a site", "steps": ["Create a Stripe account and stay in test mode.", "Create a product and price in the Dashboard.", "Create a Payment Link or Checkout session for it.", "Pay with a test card, then confirm it shows in the Dashboard.", "Switch to live keys after activating the account."], "pitfalls": ["Never expose secret keys in front-end code.", "Use webhooks, not the redirect, to confirm payment."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "logiaweb-vibe-coded-legal-audit": [{"goal": "Check a vibe-coded app for missing legal pieces", "steps": ["List what your app collects (emails, payments, cookies).", "Run the audit on your app or site.", "Fix gaps like privacy policy, terms and cookie notice.", "Have a lawyer review anything high risk."], "pitfalls": ["Not legal advice."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "walmart-marketplace-walmart-fulfillment-services": [{"goal": "List a product and let Walmart fulfill it", "steps": ["Apply as a seller and get approved.", "Create the product listing with images and specs.", "Enroll the item in Walmart Fulfillment Services.", "Send inventory per Walmart's inbound instructions.", "Watch orders and fees in Seller Center."], "pitfalls": ["Approval is not guaranteed; fees eat thin margins."], "time": "Days to weeks", "reels": [], "confidence": "strengthened"}],
  "emergent-sh": [{"goal": "Build a full-stack app from a prompt", "steps": ["Write what the app does, who uses it, and the main screens.", "Start a new project in Emergent and paste it.", "Review the generated app and test each flow.", "Ask for fixes one at a time.", "Export or deploy the code when it works."], "prompt": "Build [APP]: users can [CORE ACTIONS]. Screens: [LIST]. Keep it minimal; no extra features.", "pitfalls": ["Big asks in one prompt produce broken flows.", "Check auth and data rules yourself."], "time": "2 hours", "reels": [], "confidence": "strengthened"}],
  "nvidia-simready-assets-hugging-face": [{"goal": "Get a sim-ready 3D asset for a game or simulation", "steps": ["Browse the dataset on Hugging Face for the object you need.", "Check the license on the dataset page.", "Download the asset files.", "Import into your engine or Isaac Sim and check scale and physics."], "pitfalls": ["Formats are USD-centric; conversion may be needed for other engines."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "rebrand-gallery": [{"goal": "Gather rebrand references before designing a brand", "steps": ["Search the gallery for brands in your industry.", "Save 5-10 before/after examples you like.", "Note what changed: logo, color, type.", "Put them on a moodboard for your brand work."], "pitfalls": ["Copying a single rebrand too closely."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "hallmark": [{"goal": "Use the Hallmark skill to go from idea to wireframe", "steps": ["Load the skill in your coding agent.", "Describe the page and add a moodboard if you have one.", "Let it produce the wireframe or page.", "Review and request specific changes."], "pitfalls": ["Card info is thin; read the skill's own instructions first."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "api-anything": [{"goal": "Wrap a service as an API your agent can call", "steps": ["Install per the README.", "Point it at the target service or data.", "Generate the API and test one call.", "Register it as a tool in your agent."], "pitfalls": ["Check terms of the service you wrap."], "time": "45 minutes", "reels": [], "confidence": "strengthened"}],
  "2025-cbsystems-tirado": [{"goal": "Use this robotics control repo as a reference build", "steps": ["Read the README for the hardware and goal.", "Install dependencies as listed.", "Run the provided examples or simulation.", "Adapt the control code to your own hardware."], "pitfalls": ["Academic repo; may be unmaintained."], "time": "2 hours", "reels": [], "confidence": "strengthened"}],
  "bloom-trybloom-ai": [{"goal": "Generate on-brand ads from your brand", "steps": ["Set up your brand (logo, colors, fonts) in Bloom.", "Describe the ad: product, offer, audience.", "Generate variants and pick the best.", "Edit text and export the sizes you need."], "pitfalls": ["Check claims and text in generated ads."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "seedance-2-5-bytedance": [{"goal": "Generate a short clip from an image and prompt", "steps": ["Pick a clean starting image.", "Write a prompt: subject, action, camera move.", "Generate a short clip.", "Re-run with one change at a time until it works.", "Download and edit in your cutter."], "prompt": "[SUBJECT] [ACTION], camera slowly [MOVE], [LIGHTING], realistic motion.", "pitfalls": ["Too many actions in one prompt."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "voicestudio": [{"goal": "Turn a script into voice-over", "steps": ["Clean the script: short sentences, spell out numbers.", "Pick a voice.", "Generate and listen through.", "Regenerate lines that sound off, then export audio."], "pitfalls": ["Only clone voices you have rights to."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "browser-use": [{"goal": "Have an agent pull data from a website", "steps": ["pip install browser-use and install the browser it needs per README.", "Set your LLM API key.", "Write a task: site, what to extract, output format.", "Run the agent and watch the first run.", "Save results to CSV/JSON."], "prompt": "Go to [URL], collect [FIELDS] for each [ITEM], return JSON.", "pitfalls": ["Respect site terms and rate limits.", "Logins and captchas break runs."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "ffmpeg": [{"goal": "Trim and convert a clip for upload", "steps": ["Install ffmpeg.", "Trim: ffmpeg -ss 00:00:05 -to 00:00:20 -i in.mp4 -c copy out.mp4", "Re-encode for web: ffmpeg -i out.mp4 -c:v libx264 -crf 23 -c:a aac web.mp4", "Play the result to check."], "pitfalls": ["-c copy cuts on keyframes, so cuts can be off; re-encode for exact cuts."], "time": "5 minutes", "reels": [], "confidence": "strengthened"}],
  "freemocap": [{"goal": "Capture motion from webcams into Blender", "steps": ["Install freemocap per its docs.", "Set up and calibrate your cameras.", "Record the motion.", "Process the recording.", "Export to Blender and retarget onto a rig."], "pitfalls": ["Bad calibration ruins 3D data.", "Good lighting and full-body framing matter."], "time": "1-2 hours", "reels": [], "confidence": "strengthened"}],
  "heygen-hyperframes": [{"goal": "Make a short video from HTML with an agent", "steps": ["Install the HyperFrames CLI per its docs.", "Scaffold a project.", "Ask your agent to write the scenes in HTML.", "Preview, fix, then render to MP4."], "pitfalls": ["Check frames before full render."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "project-quiver": [{"goal": "Use the repo as a starting point for a hardware build", "steps": ["Read the README and parts list.", "Source the parts.", "Flash the firmware as described.", "Test one subsystem at a time."], "pitfalls": ["Card info is thin; confirm the repo's scope first."], "time": "Hours", "reels": [], "confidence": "strengthened"}],
  "m-film": [{"goal": "Assemble clips into a cut from the command line", "steps": ["Install per the README.", "Put clips and photos in one folder.", "Run the tool to build the cut.", "Watch and adjust order or timing."], "pitfalls": ["Card info is thin; check supported inputs."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "openai-gpt-6-astra-and-family": [{"goal": "Turn a rough idea into a tight brief", "steps": ["Write the idea in a few lines.", "Ask the model for a brief: goal, audience, scope, constraints.", "Cut anything you won't do.", "Use the brief as the input for the next tool."], "prompt": "Turn this idea into a one-page brief with goal, audience, scope, out of scope, and success measure: [IDEA].", "pitfalls": ["Verify model name and availability on the official site."], "time": "15 minutes", "reels": [], "confidence": "strengthened"}],
  "google-business-profile": [{"goal": "Get a local business showing in Maps and local search", "steps": ["Create or claim the profile and verify it.", "Fill in category, hours, address or service area, and site link.", "Add real photos.", "Ask customers for reviews and reply to them.", "Check the performance stats monthly."], "pitfalls": ["Inconsistent name/address across the web hurts ranking."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "concat": [{"goal": "Join clips into one video", "steps": ["Gather clips with matching format if possible.", "Add them in order.", "Join and export.", "Watch the joins for glitches."], "pitfalls": ["Mixed resolutions or frame rates may need re-encoding."], "time": "10 minutes", "reels": [], "confidence": "strengthened"}],
  "ats-compatibility-check": [{"goal": "Make sure your CV passes applicant tracking systems", "steps": ["Export the CV as a simple PDF or DOCX.", "Run the check against the job description.", "Add missing keywords that are true for you.", "Remove tables, columns and images that break parsing.", "Re-check."], "pitfalls": ["Don't stuff keywords you can't back up."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "fontshare": [{"goal": "Pick and install a free font for a brand", "steps": ["Browse Fontshare and shortlist fonts.", "Test with your own text in the preview.", "Download or copy the CSS embed.", "Apply to headings and body and check readability."], "pitfalls": ["Check the license for your use."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "oil-slide": [{"goal": "Turn findings into a slide deck with an agent", "steps": ["Load the skill in your agent.", "Give it the findings or brief.", "Generate the deck.", "Edit titles to state the point of each slide."], "pitfalls": ["Card info is thin; read the skill's instructions."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "rokoko-studio-live-for-blender": [{"goal": "Stream Rokoko mocap onto a rig in Blender", "steps": ["Install the add-on in Blender.", "Start streaming from Rokoko Studio.", "Receive the stream in the add-on.", "Map the data to your character's rig.", "Record the animation."], "pitfalls": ["Rig bone naming must map correctly."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "day-trader-skill": [{"goal": "Get a structured market note from an agent", "steps": ["Load the skill in your agent.", "Give it the tickers and timeframe.", "Read the output as research only.", "Verify numbers against a real data source."], "pitfalls": ["Not financial advice; agents can be wrong."], "time": "15 minutes", "reels": [], "confidence": "strengthened"}],
  "legal-templates": [{"goal": "Start a legal document from a template", "steps": ["Pick the template you need (e.g. privacy policy, NDA).", "Fill in names, jurisdiction and specifics.", "Remove clauses that don't apply.", "Have a lawyer review before use."], "pitfalls": ["Templates aren't legal advice."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "orca": [{"goal": "Code a feature with Orca from a prompt", "steps": ["Install and open your project in Orca.", "Describe the feature in a short prompt.", "Review each change before accepting.", "Run tests."], "pitfalls": ["Card info is thin; check the README for setup."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "sideshift-ai": [{"goal": "Swap one crypto for another without an account", "steps": ["Pick the coins to swap from and to.", "Enter your receiving address.", "Send the deposit to the address shown.", "Wait for confirmation and check your wallet."], "pitfalls": ["Double-check addresses and networks; mistakes are irreversible.", "Check availability in your country."], "time": "15 minutes", "reels": [], "confidence": "strengthened"}],
  "aigc3d": [{"goal": "Use aigc3d research code to get motion from video", "steps": ["Find the specific project in the repo/org.", "Install per its README.", "Run on a sample video.", "Export results to your 3D tool."], "pitfalls": ["Research code; GPU often required."], "time": "2 hours", "reels": [], "confidence": "strengthened"}],
  "langflow": [{"goal": "Build an agent visually and call it via API", "steps": ["Install Langflow (pip install langflow) and run langflow run.", "Start from a template flow.", "Add your model key and tools.", "Test in the playground.", "Call the flow from your app via its API."], "pitfalls": ["Keep API keys out of shared flows."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "skyfi": [{"goal": "Order satellite imagery of a location", "steps": ["Search the area on the map.", "Pick archive imagery or order a new capture.", "Check resolution, date and price.", "Order and download."], "pitfalls": ["New tasking costs more and takes time."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "cutaway": [{"goal": "Make a cutaway render from a 3D model", "steps": ["Load the skill in your agent.", "Give it the mesh.", "Generate the cutaway view.", "Render and check."], "pitfalls": ["Card info is thin; read the skill's instructions."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "letterform-archive": [{"goal": "Find type references for a moodboard", "steps": ["Search the online archive by era or style.", "Save the pieces that fit your brand.", "Note the type traits you like.", "Find a matching usable font."], "pitfalls": ["Archive images aren't fonts; check usage rights."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "artemis": [{"goal": "Build an agent with the artemis SDK", "steps": ["Install per README.", "Run the example.", "Add your prompt and tools.", "Test with real inputs."], "pitfalls": ["Card info is thin; confirm the right repo."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "jolteon": [{"goal": "Render a 3D scene with jolteon", "steps": ["Install per README.", "Load your mesh or scene.", "Set camera and lighting.", "Render and export."], "pitfalls": ["Card info is thin; check supported formats."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}, {"goal": "Render a mesh or scene into a finished still", "steps": ["Open the tool's README and install it as described there.", "Load your mesh, scene or rig file.", "Set camera, lighting and output size as the README describes.", "Run the render and save the image.", "Check the edges and shadows at 100% zoom before you use it."], "pitfalls": ["Low sample counts give noisy renders."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "tinycharts": [{"goal": "Turn a brief into a simple chart for a deck", "steps": ["Pull the 3-10 numbers that make the brief's main point.", "Pick one chart type that fits: bar to compare, line for change over time.", "Enter the data and label the axes in plain words.", "Write a title that states the takeaway, not just the topic.", "Export it and drop it on the slide."], "prompt": "From this brief, pick the single number comparison that best supports the main point and give it as a two-column table with a one-line takeaway title: [BRIEF]", "pitfalls": ["One message per chart.", "Don't use pie charts for more than 4 slices."], "time": "15 minutes", "reels": [], "confidence": "strengthened"}],
  "fewchat": [{"goal": "Schedule one piece of content as posts across channels", "steps": ["Connect your social accounts in the settings.", "Upload the image or cut and write the base caption.", "Adjust the caption for each channel's length and tone.", "Pick a posting time and schedule.", "Check engagement after 48 hours and reuse what worked."], "prompt": "Rewrite this caption for [PLATFORMS], keeping my voice, fitting each platform's length and norms: [CAPTION]", "pitfalls": ["Identical posts on every platform underperform."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "yogurt": [{"goal": "Turn a meeting recording into notes and action items", "steps": ["Connect it to your calendar or upload the recording.", "Let it transcribe and summarize.", "Read the summary against the transcript for names and numbers.", "Copy action items with owners and dates into your task list.", "Send the notes to attendees the same day."], "pitfalls": ["Ask attendees before recording.", "AI summaries miss nuance; check decisions."], "time": "10 minutes", "reels": [], "confidence": "strengthened"}],
  "prolific": [{"goal": "Earn side income taking paid research studies", "steps": ["Sign up as a participant and complete your 'About you' profile fully.", "Wait for account approval.", "Check the studies list often; good studies fill fast.", "Read the reward and estimated time before starting.", "Answer honestly and pass attention checks to keep your approval rate high."], "pitfalls": ["Rejections lower your access to future studies.", "Rushing gets flagged."], "time": "Ongoing, 10-60 minutes per study", "reels": [], "confidence": "strengthened"}],
  "couponbirds": [{"goal": "Find a working discount before buying a tool or product", "steps": ["Search the store name.", "Sort or scan for recently verified codes.", "Try codes at checkout, highest discount first.", "Compare with the store's own newsletter or student discount."], "pitfalls": ["Many listed codes are expired.", "Don't install extra browser extensions just for one purchase."], "time": "5 minutes", "reels": [], "confidence": "strengthened"}],
  "plfm-radar": [{"goal": "Study an open radar hardware design to build or adapt it", "steps": ["Read the repo README for the system overview and parts list.", "Open the schematics and PCB files in the tools the README names.", "Map each block (RF, processing, firmware) to its folder.", "Pick one block to build or modify first.", "Note open questions as a brief before ordering parts."], "prompt": "Here is the README of an open hardware radar project: [README]. Explain the signal chain block by block and list what I need to build the first block.", "pitfalls": ["RF hardware may be regulated where you live; check transmit rules.", "Order parts only after checking the BOM is current."], "time": "Half a day", "reels": [], "confidence": "strengthened"}],
  "circuitdigest-esp32-projects": [{"goal": "Learn ESP32 by building one tutorial project end to end", "steps": ["Pick a project that matches parts you have.", "Copy the circuit diagram and wire it on a breadboard.", "Install the board support and libraries the tutorial names.", "Flash the code, open the serial monitor, and confirm it works.", "Change one thing (pin, sensor, output) to make it yours."], "pitfalls": ["ESP32 pins are 3.3V; 5V signals can damage them.", "Some pins are reserved at boot."], "time": "1-3 hours", "reels": [], "confidence": "strengthened"}],
  "openproject": [{"goal": "Plan a project as work packages on a timeline", "steps": ["Create a project.", "Add work packages for each deliverable with owner and dates.", "Link dependencies between them.", "Open the Gantt view to check the timeline.", "Review progress weekly and update statuses."], "prompt": "Break this project into work packages with rough durations and dependencies, as a table: [PROJECT]", "pitfalls": ["Too many tiny tasks make the plan unmaintainable."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "asciline": [{"goal": "Turn an image or idea into an ASCII-style web visual", "steps": ["Open the tool and load your image.", "Adjust density, characters and colors until the shape reads.", "Preview it at the size it will appear on the page.", "Export and embed it in your page."], "pitfalls": ["Fine detail disappears at low density.", "Check contrast for readability."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "autosprite": [{"goal": "Turn a character image into game-ready sprites", "steps": ["Upload a clean character image on a plain background.", "Choose the animations you need.", "Generate and preview the sprite sheet.", "Export in the format your game engine uses.", "Import into the engine and check frame timing."], "pitfalls": ["Busy backgrounds produce messy sprites.", "Keep one consistent art style across characters."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "dbx": [{"goal": "Work with your database from inside the editor", "steps": ["Install it as the README describes.", "Add a connection to your database.", "Browse tables and run a query to check the data.", "Save useful queries next to your code."], "pitfalls": ["Use a read-only user for production databases."], "time": "15 minutes", "reels": [], "confidence": "strengthened"}],
  "iconsax": [{"goal": "Add a consistent icon set to a UI", "steps": ["Pick one style (e.g. linear or bold) for the whole product.", "Search for the icons you need.", "Copy the SVG or install the package for your framework.", "Set size and color from your design tokens.", "Add an accessible label to icons used as buttons."], "pitfalls": ["Mixing styles looks unfinished.", "Icon-only buttons need aria-labels."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "playwright": [{"goal": "Catch broken pages with an automated browser test", "steps": ["Run npm init playwright@latest in your project.", "Write a test that opens your key page and checks the main heading and button.", "Run npx playwright test.", "Open the HTML report to see failures, with traces.", "Add it to CI so it runs on every push."], "prompt": "Write a Playwright test in TypeScript that visits [URL], checks [ELEMENTS] are visible, and completes [FLOW]. Use role-based locators.", "pitfalls": ["Prefer getByRole locators over CSS selectors.", "Don't use fixed waits; rely on auto-waiting."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "manim": [{"goal": "Animate a concept as a short explainer clip", "steps": ["Install manim (Community edition) per its install guide.", "Write a Scene class with the objects and animations.", "Render a low-quality preview with manim -pql file.py SceneName.", "Fix timing, then render high quality with -pqh.", "Drop the video into your editor."], "prompt": "Write a Manim Community scene that visually explains [CONCEPT] in under 30 seconds, step by step.", "pitfalls": ["Community and ManimGL APIs differ.", "LaTeX must be installed for math text."], "time": "1-2 hours", "reels": [], "confidence": "strengthened"}],
  "foodiesfeed": [{"goal": "Get free food photos for a page or post", "steps": ["Search the dish or mood you need.", "Pick photos with matching light and color.", "Download the high-res file.", "Crop to your layout and check the license."], "pitfalls": ["Popular free photos appear on many sites."], "time": "10 minutes", "reels": [], "confidence": "strengthened"}],
  "antialgorithm": [{"goal": "Give your AI agent a non-generic brand/design skill", "steps": ["Install the skill into your agent's skills folder as the README says.", "Describe the brand or print piece you need.", "Let the agent produce options and pick one.", "Ask for revisions on specific elements."], "pitfalls": ["Give real references; vague prompts produce generic output."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "gsap": [{"goal": "Add scroll-driven animation to a page section", "steps": ["Install gsap and register ScrollTrigger.", "Pick one section and one property to animate (opacity, transform).", "Create a timeline with a scrollTrigger on that section.", "Use markers: true while tuning start and end.", "Respect prefers-reduced-motion and remove markers before shipping."], "prompt": "Write GSAP + ScrollTrigger code (React useGSAP) that reveals [SECTION] on scroll with [EFFECT], and disables it for prefers-reduced-motion.", "pitfalls": ["Animate transforms and opacity, not layout.", "Clean up animations on unmount in React."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "arcads-claude-code-mrpaidsocial": [{"goal": "Make UGC-style ad clips from a script with an agent", "steps": ["Install the skill per the README and set the required API key.", "Write a short ad script with a hook in the first line.", "Ask the agent to generate clips from the script.", "Review clips and pick the strongest hooks.", "Assemble the ad and test several hooks."], "prompt": "Write 5 hooks and one 20-second UGC ad script for [PRODUCT] aimed at [AUDIENCE].", "pitfalls": ["Generation costs credits; test short scripts first.", "Follow ad platform rules on AI disclosure."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "edge-drop": [{"goal": "Move a file or note quickly between your devices", "steps": ["Install or open it on both devices as the README says.", "Drop the file or text on one device.", "Pick it up on the other."], "pitfalls": ["Don't send secrets through tools you haven't checked."], "time": "5 minutes", "reels": [], "confidence": "strengthened"}],
  "jev-typesafe": [{"goal": "Build a type-safe AI agent from a prompt and data", "steps": ["Install the SDK per its README.", "Define the output shape as a type.", "Write the prompt and wire in your data.", "Run it and check outputs against the type.", "Add tests for edge cases."], "pitfalls": ["Validate model output at runtime, not only by type."], "time": "1-2 hours", "reels": [], "confidence": "strengthened"}],
  "awesome-reverse-engineering": [{"goal": "Pick the right reverse-engineering tool for a target", "steps": ["Find the section that matches your target (binary, web, mobile).", "Shortlist 2-3 tools that are maintained.", "Install one and try it on a sample you own.", "Write down findings as you go."], "pitfalls": ["Only analyze software you own or are allowed to test."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "book-to-skill": [{"goal": "Turn a book or long document into an agent skill", "steps": ["Install per the README.", "Provide the book or document you have rights to use.", "Run the conversion.", "Read the generated skill and cut anything vague.", "Test it on a real task."], "pitfalls": ["Respect copyright.", "Generated skills need editing to be useful."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "elevenlabs": [{"goal": "Turn a script into a voice-over", "steps": ["Paste your script into text to speech.", "Pick or design a voice that fits.", "Generate and listen through once.", "Fix mispronunciations by rewording or spelling phonetically.", "Download and drop into your edit."], "prompt": "Rewrite this script for voice-over: short sentences, natural pauses, numbers spelled out: [SCRIPT]", "pitfalls": ["Only clone voices you have permission to use.", "Check the plan's commercial use terms."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "pymc-labs": [{"goal": "Use their published work to scope a Bayesian analysis brief", "steps": ["Read their blog or case studies close to your problem.", "Note the model type and data they used.", "Write a one-page brief: question, data, decision it informs.", "Decide whether to build it yourself with PyMC or ask for help."], "pitfalls": ["Bayesian models need clear priors; write them down."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "react-three-fiber": [{"goal": "Put a 3D model on a web page", "steps": ["Install three, @react-three/fiber and @react-three/drei.", "Add a Canvas with lights and OrbitControls.", "Load your .glb with useGLTF.", "Wrap it in Suspense with a fallback.", "Check performance on a phone."], "prompt": "Write a React Three Fiber component that loads [MODEL].glb, centers it, adds soft lighting and gentle auto-rotation.", "pitfalls": ["Compress models; big .glb files load slowly.", "Canvas must render client-side in Next.js."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "branding-style-guides": [{"goal": "Study real brand guidelines before making your own", "steps": ["Browse guides from brands similar to yours.", "Note how they structure logo, color, type and voice.", "Copy the section outline you like.", "Fill it in for your brand."], "pitfalls": ["Borrow structure, not their look."], "time": "45 minutes", "reels": [], "confidence": "strengthened"}],
  "alison": [{"goal": "Learn a business skill with a free course", "steps": ["Search the skill you need.", "Check course length and outline before enrolling.", "Complete modules and pass the assessment.", "Apply one lesson to a real task that week."], "pitfalls": ["Certificates may cost money; learning is free."], "time": "Several hours", "reels": [], "confidence": "strengthened"}],
  "design-systems-surf": [{"goal": "Find a reference design system for a component", "steps": ["Search the component you're designing.", "Compare how 3-4 systems handle states and spacing.", "Note patterns that repeat across them.", "Sketch your version from those patterns."], "pitfalls": ["Don't copy one system wholesale."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "leadfeeder": [{"goal": "See which companies visit your site and follow up", "steps": ["Add the tracking script to your site.", "Wait for visit data to build up.", "Filter to companies that viewed key pages.", "Find a contact and send a short, relevant email."], "pitfalls": ["Check privacy law and update your cookie notice."], "time": "30 minutes setup", "reels": [], "confidence": "strengthened"}],
  "cobalt-tools": [{"goal": "Save a public video or image for reference", "steps": ["Paste the media link.", "Choose video or audio.", "Download the file.", "Save it to your moodboard folder."], "pitfalls": ["Only reuse content you have rights to."], "time": "2 minutes", "reels": [], "confidence": "strengthened"}],
  "astryx-meta": [{"goal": "Use a reference design system to build components", "steps": ["Open the docs for the component you need.", "Read its states and usage rules.", "Build your component following those rules.", "Check it against their accessibility notes."], "pitfalls": ["Check the license before reusing code."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "check-if-email-exists-reacher": [{"goal": "Clean a lead list before sending outreach", "steps": ["Run it locally or use the hosted version per the README.", "Feed in your list of emails.", "Keep only addresses marked safe.", "Send from your outreach tool."], "pitfalls": ["Some servers block checks; 'unknown' isn't 'invalid'.", "Follow anti-spam law."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "andela": [{"goal": "Get matched with remote engineering work", "steps": ["Apply with your profile and skills.", "Complete the assessments.", "Keep your profile and availability current.", "Interview for matched roles."], "pitfalls": ["Assessments take time; prepare."], "time": "Weeks", "reels": [], "confidence": "strengthened"}],
  "earshot": [{"goal": "Generate sound effects for a clip", "steps": ["Install or open it per the README.", "Describe the sound in plain words.", "Generate several options.", "Pick one and trim it in your editor."], "prompt": "List the sound effects this scene needs with timing: [SCENE]", "pitfalls": ["Check commercial use terms."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "google-whisk": [{"goal": "Remix images into a new image concept", "steps": ["Add images for subject, scene and style.", "Add a short text note if needed.", "Generate and pick the closest result.", "Refine the prompt and regenerate."], "pitfalls": ["It captures the gist, not exact likeness."], "time": "15 minutes", "reels": [], "confidence": "strengthened"}],
  "crt-sh": [{"goal": "Find a domain's subdomains from certificate logs", "steps": ["Search %.yourdomain.com.", "List the unique hostnames.", "Check which still resolve and are live.", "Note forgotten or unexpected ones as findings."], "pitfalls": ["Only test domains you're allowed to.", "Wildcard certs hide subdomains."], "time": "15 minutes", "reels": [], "confidence": "strengthened"}],
  "blueprint": [{"goal": "Let an agent build a 3D mesh from an image or idea", "steps": ["Install the skill per the README.", "Give a reference image or a clear description.", "Let the agent build the mesh.", "Inspect it in your 3D app and ask for fixes."], "pitfalls": ["Simple shapes work best."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "recordly": [{"goal": "Record a polished screen demo of your site", "steps": ["Install it and allow screen recording.", "Record the flow once, slowly.", "Add zooms and trim dead time.", "Export and share."], "pitfalls": ["Hide private tabs and notifications."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "bonedry-the-reel-s-bone-dry": [{"goal": "Rig a mesh for posing", "steps": ["Install per the README.", "Load a clean mesh.", "Run the rig step.", "Test poses and fix bad weights."], "pitfalls": ["Apply transforms before rigging."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "anima": [{"goal": "Turn a design into code with an agent", "steps": ["Install the skill per the README.", "Point it at your design or describe the page.", "Generate code.", "Review and fit it into your codebase."], "pitfalls": ["Generated code needs cleanup."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "vibevoice": [{"goal": "Generate a multi-speaker voice track from a script", "steps": ["Set it up per the README.", "Write the script with speaker labels.", "Run generation.", "Listen and fix lines that sound off."], "pitfalls": ["Needs a capable GPU.", "Don't imitate real people's voices."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "hairline": [{"goal": "Add fine-line animated details to a page", "steps": ["Install per the README.", "Pick one component to enhance.", "Apply the effect and tune it.", "Respect prefers-reduced-motion."], "pitfalls": ["Too many effects distract."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "blenrig-6-the-reel-s-blendrig": [{"goal": "Rig a character in Blender", "steps": ["Install the addon.", "Fit the rig to your character's mesh.", "Bind and check deformations.", "Pose and render a test."], "pitfalls": ["Learning curve is steep; follow its docs."], "time": "Half a day", "reels": [], "confidence": "strengthened"}],
  "graphic-pear": [{"goal": "Put your design on a realistic mockup", "steps": ["Find a mockup that fits.", "Download the file.", "Replace the smart object with your design.", "Export."], "pitfalls": ["Check license terms."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "google-pomelli": [{"goal": "Generate on-brand marketing posts from your site", "steps": ["Enter your website.", "Review the extracted brand profile.", "Generate campaign ideas and assets.", "Edit and download."], "pitfalls": ["Check all copy before posting."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "free-mockup-video": [{"goal": "Show your design in a video mockup", "steps": ["Pick a video mockup.", "Download it.", "Replace the screen with your design.", "Export."], "pitfalls": ["Match your design's aspect ratio."], "time": "30 minutes", "reels": [], "confidence": "strengthened"}],
  "animate-ui": [{"goal": "Add animated components to a React page", "steps": ["Find the component.", "Install it as the docs show.", "Use it in your page.", "Check reduced-motion."], "pitfalls": ["Keep animations purposeful."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "anidoodle": [{"goal": "Animate a doodle or illustration", "steps": ["Upload or draw your illustration.", "Describe the motion.", "Generate and preview.", "Export for your edit."], "pitfalls": ["Simple drawings animate best."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
  "claude-red": [{"goal": "Run an agent-assisted security check on your own app", "steps": ["Install per the README.", "Point it at a site or codebase you own.", "Run the check.", "Verify each finding by hand and fix."], "pitfalls": ["Only test what you're authorized to.", "Expect false positives."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "100school": [{"goal": "Learn a programming skill with free lessons", "steps": ["Pick a track.", "Work through lessons in order.", "Build a small project.", "Share it."], "pitfalls": ["Build, don't just watch."], "time": "Ongoing", "reels": [], "confidence": "strengthened"}],
  "n8n": [{"goal": "Automate a repeated task as a workflow", "steps": ["Start a new workflow.", "Add a trigger (schedule, webhook, or app event).", "Add nodes for each step.", "Run it and check each node's output.", "Activate it."], "prompt": "Design an n8n workflow for [TASK]: list trigger and nodes in order.", "pitfalls": ["Store credentials in n8n's credentials, not in nodes.", "Add error handling."], "time": "1 hour", "reels": [], "confidence": "strengthened"}],
  "humaaans": [{"goal": "Add people illustrations to a page", "steps": ["Open the library.", "Mix poses, clothes and skin tones.", "Export as SVG.", "Recolor to your brand."], "pitfalls": ["Keep the style consistent."], "time": "20 minutes", "reels": [], "confidence": "strengthened"}],
};
