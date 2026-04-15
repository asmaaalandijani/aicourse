/* ============================================
   AI FLUENCY WORKSHOP — Slide-Based Presentation
   With Clicker / Keyboard Navigation
   ============================================ */

(function() {
  'use strict';

  // ---- STATE ----
  const state = {
    currentModule: 1,
    currentSlide: {},     // { moduleNum: slideIndex }
    checkedItems: new Set(),
    flippedCards: new Set(),
    challengeDays: new Set(),
    totalChecklistItems: 0
  };

  // Initialize slide state for each module
  document.querySelectorAll('.module-section').forEach(section => {
    const mod = parseInt(section.dataset.module);
    state.currentSlide[mod] = 0;
  });

  // ---- THEME TOGGLE ----
  (function initTheme() {
    const toggle = document.querySelector('[data-theme-toggle]');
    const root = document.documentElement;
    let theme = matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light';
    root.setAttribute('data-theme', theme);
    updateToggleUI();

    toggle && toggle.addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', theme);
      updateToggleUI();
    });

    function updateToggleUI() {
      if (!toggle) return;
      const icon = theme === 'dark'
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
      const label = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
      toggle.innerHTML = icon + '<span>' + label + '</span>';
    }
  })();

  // ---- MOBILE MENU ----
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const sidebar = document.getElementById('sidebar');
  mobileBtn && mobileBtn.addEventListener('click', () => sidebar.classList.toggle('open'));
  document.querySelector('.main-content').addEventListener('click', () => {
    if (window.innerWidth <= 768) sidebar.classList.remove('open');
  });

  // ============================================
  // SLIDE NAVIGATION SYSTEM
  // ============================================

  function getModuleSlides(modNum) {
    const section = document.getElementById('module-' + modNum);
    return section ? section.querySelectorAll('.slide') : [];
  }

  function getTotalSlides(modNum) {
    return getModuleSlides(modNum).length;
  }

  function showSlide(modNum, slideIdx) {
    const slides = getModuleSlides(modNum);
    if (!slides.length) return;

    // Clamp index
    slideIdx = Math.max(0, Math.min(slideIdx, slides.length - 1));
    state.currentSlide[modNum] = slideIdx;

    // Hide all slides, show target
    slides.forEach(s => s.classList.remove('active'));
    slides[slideIdx].classList.add('active');

    // Scroll the slide content to top
    const activeSlide = slides[slideIdx];
    activeSlide.scrollTop = 0;

    updateSlideNav();
  }

  function updateSlideNav() {
    const mod = state.currentModule;
    const total = getTotalSlides(mod);
    const current = state.currentSlide[mod] || 0;

    // Update counter
    document.getElementById('slideCounter').textContent = (current + 1) + ' / ' + total;

    // Update dots
    const dotsContainer = document.getElementById('slideDots');
    dotsContainer.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('div');
      dot.className = 'slide-dot' + (i === current ? ' active' : '');
      dot.addEventListener('click', () => showSlide(mod, i));
      dotsContainer.appendChild(dot);
    }

    // Update buttons
    document.getElementById('prevSlide').disabled = current === 0;
    document.getElementById('nextSlide').disabled = current === total - 1;
  }

  function nextSlide() {
    const mod = state.currentModule;
    const current = state.currentSlide[mod] || 0;
    const total = getTotalSlides(mod);
    if (current < total - 1) {
      showSlide(mod, current + 1);
    } else {
      // Auto-advance to next module
      if (mod < 8) {
        const nextMod = mod + 1;
        state.currentSlide[nextMod] = 0;
        showModule(nextMod);
      }
    }
  }

  function prevSlide() {
    const mod = state.currentModule;
    const current = state.currentSlide[mod] || 0;
    if (current > 0) {
      showSlide(mod, current - 1);
    } else {
      // Go back to previous module's last slide
      if (mod > 0) {
        showModule(mod - 1);
        const prevTotal = getTotalSlides(mod - 1);
        showSlide(mod - 1, prevTotal - 1);
      }
    }
  }

  // Button listeners
  document.getElementById('nextSlide').addEventListener('click', nextSlide);
  document.getElementById('prevSlide').addEventListener('click', prevSlide);

  // ---- KEYBOARD / CLICKER NAVIGATION ----
  // Presentation clickers typically send: Right, Space, PageDown (next)
  //                                       Left, PageUp, Backspace (prev)
  document.addEventListener('keydown', (e) => {
    // Don't capture keyboard when user is typing in input/textarea/select
    const tag = document.activeElement.tagName.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    switch (e.key) {
      case 'ArrowRight':
      case 'PageDown':
      case ' ':
        e.preventDefault();
        nextSlide();
        break;
      case 'ArrowLeft':
      case 'PageUp':
      case 'Backspace':
        e.preventDefault();
        prevSlide();
        break;
      case 'Home':
        e.preventDefault();
        showSlide(state.currentModule, 0);
        break;
      case 'End':
        e.preventDefault();
        showSlide(state.currentModule, getTotalSlides(state.currentModule) - 1);
        break;
      case 'f':
      case 'F':
        // Toggle fullscreen
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen();
        }
        break;
    }
  });

  // ---- MODULE NAVIGATION ----
  const sidebarModules = document.querySelectorAll('.sidebar-module');
  const moduleSections = document.querySelectorAll('.module-section');

  function showModule(num) {
    state.currentModule = num;
    moduleSections.forEach(s => s.classList.remove('active'));
    sidebarModules.forEach(s => s.classList.remove('active'));

    const target = document.getElementById('module-' + num);
    if (target) {
      target.classList.add('active');
      // Show the first slide (or remembered slide)
      const slideIdx = state.currentSlide[num] || 0;
      showSlide(num, slideIdx);
    }

    const navItem = document.querySelector(`.sidebar-module[data-module="${num}"]`);
    if (navItem) navItem.classList.add('active');
    if (window.innerWidth <= 768) sidebar.classList.remove('open');
  }

  sidebarModules.forEach(mod => {
    mod.addEventListener('click', (e) => {
      e.preventDefault();
      const modNum = parseInt(mod.dataset.module);
      state.currentSlide[modNum] = 0; // Reset to first slide when clicking sidebar
      showModule(modNum);
    });
  });

  // Next Module buttons (including intro start button)
  document.querySelectorAll('.next-module-btn, .intro-start-btn').forEach(btn => {
    btn.addEventListener('click', () => showModule(parseInt(btn.dataset.next)));
  });

  // ---- PROGRESS TRACKING ----
  function updateProgress() {
    state.totalChecklistItems = document.querySelectorAll('.checklist-item').length;
    const checked = state.checkedItems.size;
    const pct = state.totalChecklistItems > 0 ? Math.round((checked / state.totalChecklistItems) * 100) : 0;
    document.getElementById('progressBar').style.width = pct + '%';
    document.getElementById('sidebarProgress').style.width = pct + '%';
    document.getElementById('progressText').textContent = pct + '% Complete';
  }

  // ---- CHECKLISTS ----
  document.querySelectorAll('.checklist-item').forEach(item => {
    item.addEventListener('click', () => {
      const key = item.dataset.check;
      item.classList.toggle('checked');
      if (item.classList.contains('checked')) {
        item.querySelector('.checklist-check').innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M20 6L9 17l-5-5"/></svg>';
        state.checkedItems.add(key);
      } else {
        item.querySelector('.checklist-check').innerHTML = '';
        state.checkedItems.delete(key);
      }
      updateProgress();
    });
  });

  // ============================================
  // INTERACTIVE: Workshop Challenges Explorer
  // ============================================
  const challengeThemeTabs = document.getElementById('challengeThemeTabs');
  const challengeCardsContainer = document.getElementById('challengeCardsContainer');
  if (challengeThemeTabs && challengeCardsContainer) {
    const challengeThemes = [
      {
        name: 'Productivity',
        color: '#7C3AED',
        icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>',
        challenges: [
          { id: 1, text: 'No unified tool to track tasks and follow up across teams \u2014 daily manual follow-ups are draining', guide: 'Try this now: Open ChatGPT and paste: "I manage follow-ups across 4 teams. Every morning I manually check what\u2019s pending. Design me a daily follow-up template I can fill in 2 minutes that tracks: team name, task, owner, status, next action, due date. Format as a table." \u2014 Then ask it to turn that into a weekly summary format too.' },
          { id: 2, text: 'Daily and weekly reports & status updates are time-consuming to prepare and share', guide: 'Try this now: Paste your raw notes or bullet points into AI and prompt: "Turn these raw notes into a professional weekly status report. Structure: Key Accomplishments, In Progress, Blockers, Next Week Priorities. Keep it under 300 words, use bullet points, tone = professional but concise." \u2014 You just saved 45 minutes.' },
          { id: 3, text: 'Too many meetings \u2014 need a way to reduce them without losing the information they carry', guide: 'Try this now: After your next meeting, paste your notes and prompt: "From these meeting notes, extract: (1) Decisions made, (2) Action items with owners and deadlines, (3) Open questions, (4) Key discussion points in 2 sentences each." \u2014 Share this instead of scheduling a follow-up meeting.' },
          { id: 4, text: 'Communication is scattered across multiple channels (WhatsApp, email, internal apps) with no central hub', guide: 'Try this now: At end of day, dump key messages from all channels into AI and prompt: "I received these messages today across WhatsApp, email, and Slack. Organize them by: (1) Requires my action, (2) FYI only, (3) Can delegate. For each action item, draft a one-line response I can send." \u2014 Do this for one week and see the pattern.' }
        ]
      },
      {
        name: 'Data & Systems',
        color: '#2563EB',
        icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/></svg>',
        challenges: [
          { id: 5, text: 'Disconnected systems \u2014 data must be extracted and re-analyzed manually every time', guide: 'Try this now: Open AI and prompt: "I have data in [System A] and need to combine it with data from [System B] for a weekly report. I currently export both as Excel files. Give me a step-by-step workflow using Google Sheets + AI to automate this merge and generate the report." \u2014 Start with one report. Automate one thing this week.' },
          { id: 6, text: 'Need a 24/7 integration layer that connects multiple systems, syncs data, and provides real-time analysis', guide: 'Try this now: Prompt AI: "I use these systems at work: [list them]. I need them to talk to each other. Suggest 3 no-code automation tools that can connect them, and for each, give me one specific workflow I can set up in under 30 minutes." \u2014 Tools like Zapier, n8n, or Make can do this without developers.' },
          { id: 7, text: 'Managing and organizing data, presentations, and reports is chaotic and takes too much time', guide: 'Try this now: Paste a messy set of notes or data into AI and prompt: "Organize this into a clean structure. Group by theme, remove duplicates, and format as a presentation outline with slide titles and 3 bullet points per slide." \u2014 Then ask: "Now write the speaker notes for each slide."' }
        ]
      },
      {
        name: 'AI Trust',
        color: '#D97706',
        icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
        challenges: [
          { id: 8, text: 'Distrust in AI outputs \u2014 information is sometimes inaccurate and requires manual verification', guide: 'Try this now: After AI gives you any answer, follow up with: "Now play devil\u2019s advocate. What are 3 things that could be wrong in your response? What assumptions did you make? What sources would I need to verify this?" \u2014 Never use AI output as final. Treat it as a first draft that needs your expert review.' },
          { id: 9, text: 'Arabic language support in AI tools is very weak, limiting usefulness for local workflows', guide: 'Try this now: Test the same Arabic prompt across 3 tools: ChatGPT, Gemini, and Claude. Prompt: "\u0627\u0643\u062a\u0628 \u0644\u064a \u0645\u0644\u062e\u0635 \u062a\u0646\u0641\u064a\u0630\u064a \u0644\u0645\u0634\u0631\u0648\u0639 [your project] \u0628\u0627\u0644\u0644\u063a\u0629 \u0627\u0644\u0639\u0631\u0628\u064a\u0629 \u0627\u0644\u0641\u0635\u062d\u0649. \u0627\u0633\u062a\u062e\u062f\u0645 \u0644\u0647\u062c\u0629 \u0645\u0647\u0646\u064a\u0629 \u0631\u0633\u0645\u064a\u0629." Compare quality. Also try: write in English first, then ask AI to translate \u2014 often gives better results.' },
          { id: 10, text: 'Unclear how to integrate AI into existing workflows \u2014 don\'t know where to start', guide: 'Try this now: Open AI and prompt: "Here is my typical workday: [describe your day in 3-4 sentences]. Identify the top 5 tasks where AI could save me the most time. For each, give me the exact prompt I would use and estimate the time saved." \u2014 Pick the easiest one. Do it today.' },
          { id: 11, text: 'Fear of being replaced by AI \u2014 concern about long-term relevance', guide: 'Try this now: Prompt AI: "I work as a [your role]. List 5 parts of my job that AI cannot do and explain why. Then list 5 tasks AI can help me do faster. Finally, describe what a professional in my role who uses AI well looks like in 2 years." \u2014 The person who uses AI is the one who stays relevant.' }
        ]
      },
      {
        name: 'Knowledge & Research',
        color: '#059669',
        icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>',
        challenges: [
          { id: 12, text: 'No time to train staff \u2014 shortage of skilled researchers and subject matter experts', guide: 'Try this now: Take one process your expert does well. Prompt AI: "I\u2019m documenting a workflow for [task]. Here are the steps my expert follows: [paste steps]. Turn this into a training guide a new employee can follow. Include common mistakes and how to avoid them." \u2014 You just captured expert knowledge in 10 minutes.' },
          { id: 13, text: 'Reading and analyzing research takes too long \u2014 need faster insight extraction', guide: 'Try this now: Paste any long document or article into AI and prompt: "Read this and give me: (1) The 3 most important findings, (2) What methodology was used, (3) Key limitations, (4) What this means for my work in [your field]. Keep each point to 2 sentences max." \u2014 What took 2 hours now takes 5 minutes.' },
          { id: 14, text: 'Understanding complex or specialized topics requires significant time and effort', guide: 'Try this now: Prompt AI: "Explain [complex topic] to me. I\u2019m a [your role] with no background in this area. Use analogies from my field. Start with the big picture, then go deeper. After explaining, give me 3 questions I should be asking about this." \u2014 Use AI as your personal subject matter expert.' },
          { id: 15, text: 'Need an AI-powered company assistant that integrates with the team and accelerates learning', guide: 'Build this now: Go to your AI tool\u2019s settings and set up Custom Instructions with: "You are an assistant for [Company Name]. We work in [industry]. Our clients are [describe]. Our tone is [describe]. When I ask questions, always consider our company context." \u2014 Now every conversation starts with your company\u2019s DNA built in.' }
        ]
      },
      {
        name: 'Education',
        color: '#E11D48',
        icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>',
        challenges: [
          { id: 16, text: 'Students are using AI to cheat on homework \u2014 assessments measure output, not understanding', guide: 'Try this now: Prompt AI: "I\u2019m a teacher for [subject]. My students use AI to complete homework. Design 3 alternative assessment methods that test understanding, not output. Each should be AI-proof and include: the task, how to evaluate it, and why AI can\u2019t fake it." \u2014 Examples: oral explanations, live problem-solving, teaching-back sessions.' },
          { id: 17, text: 'Need an AI system that explains homework and guides students through understanding \u2014 not just giving answers', guide: 'Build this now: Give students this exact prompt to use: "I\u2019m working on [homework topic]. DO NOT give me the answer. Instead, ask me what I already know, identify where I\u2019m stuck, and guide me with hints and questions until I figure it out myself. After I solve it, explain what I got right and what I should review." \u2014 AI becomes a tutor, not a cheat sheet.' }
        ]
      }
    ];

    let activeTheme = 0;

    function renderChallengeTheme(idx) {
      activeTheme = idx;
      challengeThemeTabs.querySelectorAll('.pill-tab').forEach((t, i) => t.classList.toggle('active', i === idx));
      const theme = challengeThemes[idx];
      let html = '<div style="display:flex;flex-direction:column;gap:var(--space-2);">';
      theme.challenges.forEach(c => {
        html += '<div class="challenge-explorer-card" data-cid="' + c.id + '" style="border-left:3px solid ' + theme.color + ';background:var(--color-surface);border-radius:var(--radius-md);padding:var(--space-3);cursor:pointer;transition:all 0.2s;">';
        html += '<div style="display:flex;align-items:flex-start;gap:var(--space-2);">';
        html += '<span style="background:' + theme.color + ';color:#fff;font-size:var(--text-xs);font-weight:700;border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">' + c.id + '</span>';
        html += '<p style="font-size:var(--text-sm);margin:0;color:var(--color-text);">' + c.text + '</p>';
        html += '</div>';
        html += '<div class="challenge-guide" style="display:none;margin-top:var(--space-2);padding:var(--space-2);background:var(--color-accent-light);border-radius:var(--radius-sm);font-size:var(--text-xs);color:var(--color-text-muted);border-left:2px solid var(--color-accent);">';
        html += '<strong style="color:var(--color-accent);">\u26A1 </strong>' + c.guide;
        html += '</div>';
        html += '</div>';
      });
      html += '</div>';
      challengeCardsContainer.innerHTML = html;

      challengeCardsContainer.querySelectorAll('.challenge-explorer-card').forEach(card => {
        card.addEventListener('click', () => {
          const guide = card.querySelector('.challenge-guide');
          const isVisible = guide.style.display !== 'none';
          // Close all others
          challengeCardsContainer.querySelectorAll('.challenge-guide').forEach(g => g.style.display = 'none');
          if (!isVisible) guide.style.display = 'block';
        });
        card.addEventListener('mouseenter', () => { card.style.transform = 'translateX(4px)'; card.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'; });
        card.addEventListener('mouseleave', () => { card.style.transform = 'none'; card.style.boxShadow = 'none'; });
      });
    }

    // Render theme tabs
    challengeThemes.forEach((theme, i) => {
      const tab = document.createElement('button');
      tab.className = 'pill-tab' + (i === 0 ? ' active' : '');
      tab.innerHTML = theme.icon + ' ' + theme.name + ' <span style="opacity:0.6;font-size:var(--text-xs);">(' + theme.challenges.length + ')</span>';
      tab.addEventListener('click', () => renderChallengeTheme(i));
      challengeThemeTabs.appendChild(tab);
    });

    renderChallengeTheme(0);
  }

  // ---- ACCORDIONS ----
  document.querySelectorAll('.accordion-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const item = trigger.parentElement;
      const body = item.querySelector('.accordion-body');
      const isOpen = item.classList.contains('open');
      item.parentElement.querySelectorAll('.accordion-item').forEach(sibling => {
        sibling.classList.remove('open');
        sibling.querySelector('.accordion-body').style.maxHeight = '0';
      });
      if (!isOpen) {
        item.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
  });

  // ---- COPY BUTTON HELPER ----
  function copyToClipboard(text, btn) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => showCopied(btn)).catch(() => fallbackCopy(text, btn));
    } else { fallbackCopy(text, btn); }
  }
  function fallbackCopy(text, btn) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); showCopied(btn); } catch(e) {}
    document.body.removeChild(ta);
  }
  function showCopied(btn) {
    const orig = btn.innerHTML;
    btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> Copied!';
    setTimeout(() => btn.innerHTML = orig, 2000);
  }

  // ============================================
  // INTERACTIVE 1: AI Level Explorer
  // ============================================
  const levelData = [
    { level: 1, name: 'Rule-Based Automation', analogy: 'Like an assembly line',
      desc: 'Software that follows exact instructions a human set up. It does not think or adapt \u2014 it runs the same steps every time, perfectly and instantly.',
      example: 'When a new client fills out a form on your website, automatically create a folder in Google Drive, add them to your CRM, and send a welcome email \u2014 all without anyone clicking a button.',
      workflowImg: true,
      tools: ['Zapier (\u201Cwhen X happens in App A, do Y in App B\u201D)', 'n8n (workflow automation with branching logic)'],
      bestFor: 'Repetitive tasks that follow the same steps every time \u2014 no judgment needed.' },
    { level: 2, name: 'AI-Assisted (Copilot)', analogy: 'Like spell-check, but smarter',
      desc: 'AI that lives inside the apps you already use and offers suggestions as you work. You stay in control \u2014 it just nudges you.',
      example: 'Asking Gemini inside Google Sheets to create a formula, or Copilot in Word suggesting how to rephrase a paragraph.',
      exampleImg: { src: './gemini-sheets.jpg', alt: 'Google Gemini inside Sheets generating a formula' },
      tools: ['Grammarly', 'Microsoft Copilot', 'Google Gemini'],
      bestFor: 'Small improvements to things you are already doing \u2014 writing, formatting, summarizing.' },
    { level: 3, name: 'Generative AI', analogy: 'Like a very fast assistant you can talk to',
      desc: 'You describe what you need in plain language, and the AI creates it from scratch \u2014 text, ideas, summaries, images, code.',
      example: 'Asking ChatGPT: "Write me a professional email declining a meeting, but keep it friendly."',
      exampleScreen: { src: './chatgpt-example.jpg', alt: 'ChatGPT writing a friendly professional email' },
      tools: ['ChatGPT', 'Claude', 'Perplexity'],
      bestFor: 'First drafts, brainstorming, summarizing, and any task where you would normally start from a blank page.' },
    { level: 4, name: 'AI Agents', analogy: 'Like delegating a task to a capable colleague',
      desc: 'You give it a goal and it figures out the steps on its own \u2014 researching, planning, writing, and checking its own work.',
      example: '"Research the top 5 competitors in our market, compare their pricing, and write a one-page summary."',
      agentMock: true,
      tools: ['Manus AI', 'Claude Code', 'Perplexity Deep Research'],
      bestFor: 'Multi-step projects where you want to say what you need.' },
    { level: 5, name: 'Multi-Agent Systems', analogy: 'Like a team of specialists working together',
      desc: 'Multiple AI agents collaborate on a big task \u2014 one does research, another writes, another checks facts \u2014 all coordinated automatically.',
      example: 'An AI system that researches a topic, writes a report, designs the slides, and prepares speaker notes \u2014 all at once.',
      liveDemo: { url: 'https://manus.im/share/brWKUSp51ItvVMBpcXNCZ1?replay=1', label: 'Watch a Multi-Agent system in action (Manus AI)', img: './manus-demo.png' },
      tools: ['Manus Wide Research', 'Perplexity Computer', 'LangGraph'],
      bestFor: 'Large, complex projects that would normally require a whole team.' }
  ];

  function renderLevel(idx) {
    const d = levelData[idx];
    const tags = d.tools.map(t => '<span class="tag">' + t + '</span>').join('');
    var extraHtml = '';
    if (d.workflowImg) {
      extraHtml =
        '<div class="workflow-diagram" style="margin-top:var(--space-4);">' +
        '<div style="font-size:var(--text-xs);font-weight:700;color:var(--color-accent);text-transform:uppercase;letter-spacing:0.08em;margin-bottom:var(--space-3);">Example: Approval workflow in n8n</div>' +
        '<img src="./n8n-workflow.png" alt="n8n approval workflow example" class="workflow-img">' +
        '</div>';
    }
    if (d.exampleScreen) {
      extraHtml +=
        '<div class="screen-crop" style="margin-top:var(--space-4);">' +
        '<img src="' + d.exampleScreen.src + '" alt="' + d.exampleScreen.alt + '" class="screen-crop-img">' +
        '</div>';
    }
    if (d.agentMock) {
      extraHtml +=
        '<div class="agent-mock" style="margin-top:var(--space-4);">' +
          '<div class="agent-mock-header"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg> Perplexity Deep Research</div>' +
          '<div class="agent-mock-goal"><strong>Goal:</strong> Research top 5 competitors, compare pricing, write summary</div>' +
          '<div class="agent-mock-steps">' +
            '<div class="agent-step done"><div class="agent-step-icon">\u2713</div><span>Searching for competitors in the logistics SaaS market...</span></div>' +
            '<div class="agent-step done"><div class="agent-step-icon">\u2713</div><span>Found 12 companies \u2014 filtering to top 5 by market share...</span></div>' +
            '<div class="agent-step done"><div class="agent-step-icon">\u2713</div><span>Extracting pricing data from each competitor website...</span></div>' +
            '<div class="agent-step done"><div class="agent-step-icon">\u2713</div><span>Building comparison table with features and pricing tiers...</span></div>' +
            '<div class="agent-step active"><div class="agent-step-icon spinner"></div><span>Writing one-page executive summary with recommendations...</span></div>' +
          '</div>' +
        '</div>';
    }
    if (d.liveDemo) {
      extraHtml +=
        '<a href="' + d.liveDemo.url + '" target="_blank" rel="noopener" class="live-demo-card">' +
        '<div class="live-demo-img-wrap">' +
        '<img src="' + d.liveDemo.img + '" alt="Manus AI demo" class="live-demo-img">' +
        '<div class="live-demo-play"><svg width="32" height="32" viewBox="0 0 24 24" fill="white" stroke="none"><polygon points="5 3 19 12 5 21 5 3"/></svg></div>' +
        '</div>' +
        '<div class="live-demo-label"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg> ' + d.liveDemo.label + '</div>' +
        '</a>';
    }
    if (d.exampleImg) {
      extraHtml =
        '<div class="example-img-container" style="margin-top:var(--space-4);">' +
        '<img src="' + d.exampleImg.src + '" alt="' + d.exampleImg.alt + '" class="example-img">' +
        (d.exampleImg.caption ? '<div class="example-img-caption">' + d.exampleImg.caption + '</div>' : '') +
        '</div>';
    }
    document.getElementById('levelContent').innerHTML =
      '<div class="content-card" style="margin-bottom:0;animation:fadeSlideIn 300ms ease forwards;">' +
      '<h3>' + d.analogy + '</h3>' +
      '<p>' + d.desc + '</p>' +
      '<div style="background:var(--color-surface-2);border-radius:var(--radius-md);padding:var(--space-3) var(--space-4);margin-top:var(--space-3);">' +
      '<p style="margin:0;font-size:var(--text-sm);"><strong style="color:var(--color-accent);">Real example:</strong> ' + d.example + '</p></div>' +
      extraHtml +
      '<div class="tags" style="margin-top:var(--space-3);">' + tags + '</div>' +
      '<p style="margin-top:var(--space-3);font-size:var(--text-sm);color:var(--color-accent);font-weight:600;">Best for: ' + d.bestFor + '</p></div>';
    document.getElementById('autonomyFill').style.width = (d.level * 20) + '%';
  }

  document.querySelectorAll('#levelTabs .pill-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#levelTabs .pill-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderLevel(parseInt(tab.dataset.level) - 1);
    });
  });
  renderLevel(0);

  // ============================================
  // INTERACTIVE 2: Tool-Task Matcher
  // ============================================
  const taskData = [
    { task: 'Quick fact check', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>', tool: 'Perplexity', why: 'Cites sources from the live web; every answer is traceable.' },
    { task: 'Write first draft', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>', tool: 'ChatGPT / Claude', why: 'Strong generative capability; excellent for long-form content.' },
    { task: 'Deep document analysis', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>', tool: 'Claude', why: 'Large context window; handles hundreds of pages.' },
    { task: 'Multi-step research', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 000 20 14.5 14.5 0 000-20M2 12h20"/></svg>', tool: 'Manus AI', why: 'Autonomous agent that plans, executes, and delivers complete work.' },
    { task: 'Workflow automation', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>', tool: 'Zapier / n8n', why: 'Rule-based reliability for high-volume tasks.' },
    { task: 'Training content', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>', tool: 'NotebookLM', why: 'Audio Overviews turns documents into podcast-style explanations.' },
    { task: 'Code review', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>', tool: 'Claude Code', why: 'Works directly in your codebase.' },
    { task: 'Brainstorm ideas', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 18h6M10 22h4M12 2a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2z"/></svg>', tool: 'ChatGPT', why: 'Versatile, strong on creative and communicative tasks.' },
    { task: 'Analyze survey data', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><path d="M2 20h20"/></svg>', tool: 'Claude', why: 'Strong at thematic analysis and pattern finding.' },
    { task: 'Research with sources', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>', tool: 'Perplexity', why: 'Search-grounded with automatic citations.' }
  ];

  const flipGrid = document.getElementById('flipGrid');
  taskData.forEach((t, i) => {
    const card = document.createElement('div');
    card.className = 'flip-card';
    card.innerHTML = '<div class="flip-card-inner"><div class="flip-card-front"><div class="icon">' + t.icon + '</div><h4>' + t.task + '</h4><p>Click to reveal</p></div><div class="flip-card-back"><h4>\u2192 ' + t.tool + '</h4><p>' + t.why + '</p></div></div>';
    card.addEventListener('click', () => {
      card.classList.toggle('flipped');
      if (card.classList.contains('flipped')) state.flippedCards.add(i);
      else state.flippedCards.delete(i);
      document.getElementById('flipCounter').textContent = state.flippedCards.size + ' of ' + taskData.length + ' explored';
    });
    flipGrid.appendChild(card);
  });

  // ============================================
  // INTERACTIVE 3: Prompt Builder (AIMS)
  // ============================================
  const formatMap = { table: 'Present the results as a table.', bullets: 'Present as clear bullet points.', essay: 'Present as well-structured prose.', code: 'Present in code or JSON format.', steps: 'Present as numbered steps.' };
  let selectedFormats = new Set();

  document.querySelectorAll('#formatOptions .format-option').forEach(opt => {
    opt.addEventListener('click', () => {
      opt.classList.toggle('selected');
      if (opt.classList.contains('selected')) selectedFormats.add(opt.dataset.format);
      else selectedFormats.delete(opt.dataset.format);
      updatePromptPreview();
    });
  });

  // Auto-fill placeholder on Enter key
  ['promptContext', 'promptMission'].forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener('input', updatePromptPreview);
    el.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' && !e.shiftKey && this.value.trim() === '') {
        e.preventDefault();
        this.value = this.placeholder.replace('E.g., ', '');
        this.style.color = 'var(--color-text)';
        updatePromptPreview();
      }
    });
  });
  document.getElementById('promptRole').addEventListener('input', updatePromptPreview);
  document.getElementById('promptRole').addEventListener('change', updatePromptPreview);

  function updatePromptPreview() {
    const role = document.getElementById('promptRole').value;
    const context = document.getElementById('promptContext').value;
    const mission = document.getElementById('promptMission').value;
    const formats = Array.from(selectedFormats).map(f => formatMap[f]).join(' ');
    let prompt = '';
    if (role) prompt += role + '\n\n';
    if (context) prompt += 'Here is the context: ' + context + '\n\n';
    if (mission) prompt += mission + '\n\n';
    if (formats) prompt += formats;
    document.getElementById('promptPreview').textContent = prompt || 'Your assembled prompt will appear here as you fill in the fields above...';
  }

  document.getElementById('copyPrompt').addEventListener('click', function() {
    const text = document.getElementById('promptPreview').textContent;
    if (text && !text.startsWith('Your assembled')) copyToClipboard(text, this);
  });

  // ============================================
  // INTERACTIVE 4: Weak vs Strong
  // ============================================
  const comparisonData = {
    logistics: {
      weak: '\u201CWrite me a project status update.\u201D',
      strong: '\u201CYou are a senior project manager in logistics. Write a weekly status update for our Q2 delivery recovery plan. Audience: regional director (non-technical). Include: progress vs. last week, top 3 risks with mitigations, resource gaps, and one clear ask. Format as a one-page brief with headers. Tone: direct and professional.\u201D',
      why: 'The weak prompt gives AI no context \u2014 it will produce a generic template. The strong prompt specifies who you are, who reads it, what to include, and how to format it.'
    },
    education: {
      weak: '\u201CHelp me write a message to parents for STEM program.\u201D',
      strong: '\u201CYou are a school leader at a K\u201312 private school in Riyadh. Write a message to parents announcing a new after-school STEM program. Explain how this program builds critical thinking, problem-solving, and future-ready skills that prepare students for university and the job market. Emphasize the benefit to their child\u2019s development \u2014 not just the schedule. Tone: warm, confident, and parent-focused. Include: why we\u2019re launching this, what students will gain, schedule (Sundays and Tuesdays, 3\u20134:30 PM), age groups, registration deadline, and a short FAQ. Close with a personal note from you as the school leader about your commitment to student growth. Keep it under 350 words.\u201D',
      why: 'The weak prompt produces a generic announcement. The strong prompt positions the leader\u2019s vision, focuses on parent concerns (what does my child gain?), and delivers a message that builds trust and excitement.'
    },
    finance: {
      weak: '\u201CSummarize this financial report.\u201D',
      strong: '\u201CYou are a chief accountant. Here is our Q3 income statement [paste data]. Summarize for the board of directors \u2014 non-finance executives who need to make decisions, not read spreadsheets. Max 250 words. Structure it as: (1) One-line headline with the key takeaway, (2) Revenue vs. target with percentage gap, (3) Three biggest cost drivers in a bullet list, (4) One clear recommended action item with expected impact. Use plain language, no jargon. Format with bold headers for each section.\u201D',
      why: 'The weak prompt produces a generic analyst summary. The strong prompt specifies the audience, the exact structure, the format, and the tone \u2014 so the output is ready to present in a boardroom.'
    }
  };

  function renderComparison(pair) {
    const d = comparisonData[pair];
    document.getElementById('comparisonContent').innerHTML =
      '<div class="comparison-pair" style="animation:fadeSlideIn 300ms ease forwards;">' +
      '<div class="comparison-card weak"><div class="comparison-card-label"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg> Weak Prompt</div><blockquote>' + d.weak + '</blockquote></div>' +
      '<div class="comparison-card strong"><div class="comparison-card-label"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> Strong Prompt</div><blockquote>' + d.strong + '</blockquote></div>' +
      '<details class="comparison-explain"><summary><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 18h6M10 22h4M12 2a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2z"/></svg> Why the strong prompt works</summary><p>' + d.why + '</p></details></div>';
  }

  document.querySelectorAll('#comparisonTabs .pill-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#comparisonTabs .pill-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderComparison(tab.dataset.pair);
    });
  });
  renderComparison('logistics');

  // ============================================
  // INTERACTIVE 5: Risk Scenario Cards
  // ============================================
  const riskData = [
    { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 16v.01M12 8v5"/></svg>', name: 'Hallucination', color: '#D97706',
      short: 'AI generates convincing but completely made-up information.',
      scenario: 'A legal affairs analyst uses ChatGPT to research past court cases. The AI confidently cites three cases \u2014 two of which do not exist.',
      exampleImages: ['./hallucination-1.jpg', './hallucination-2.jpg'],
      strategies: ['Use search-grounded tools (Perplexity) for facts', 'Always verify citations against primary sources', 'Ask AI about its confidence level', 'Apply Cross-Verification before distributing'],
      quiz: 'What would you do if AI cited a specific regulation in a client memo?' },
    { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>', name: 'Sycophancy', color: '#7C3AED',
      short: 'AI tells you what you want to hear instead of what is accurate.',
      scenario: 'A product manager shares a roadmap and asks: "Does this make sense?" The AI agrees completely. A senior stakeholder immediately identifies a fundamental flaw.',
      strategies: ['Frame requests neutrally', 'Explicitly invite challenge', "Use Devil's Advocate technique", 'Start fresh conversations for objectivity'],
      quiz: 'How would you rephrase "Is this a good idea?" to get honest feedback?' },
    { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3L1 9l11 6 9-4.91V17M5 13.18v4.82l7 4 7-4v-4.82"/></svg>', name: 'Bias', color: '#E11D48',
      short: 'AI outputs reflect historical biases from training data.',
      scenario: 'An HR team uses AI to generate a scoring rubric. The rubric uses language that scores certain university types more favorably.',
      strategies: ['Double-check any AI output related to hiring or performance reviews', 'Ask AI to consider different viewpoints and backgrounds', 'Never assume AI output is fair or balanced by default', 'Always have a human make the final call on important decisions'],
      quiz: 'What prompt addition would help counteract geographic bias?' },
    { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 018.9-3.1"/><line x1="12" y1="15" x2="12" y2="18"/></svg>', name: 'Data Leakage', color: '#059669',
      short: 'Sensitive information exposed through AI tools.',
      scenario: 'A finance manager pastes a full employee compensation table into ChatGPT \u2014 including names, salaries, and performance ratings.',
      strategies: ['Never paste passwords, personnel data, or trade secrets', "Check your org's AI use policy", 'Use enterprise-tier tools with data privacy', 'Anonymize sensitive data before using AI'],
      quiz: 'What should you do before analyzing a client contract with AI?' }
  ];

  const riskGrid = document.getElementById('riskGrid');
  const riskExpanded = document.getElementById('riskExpanded');
  let selectedRisk = -1;

  riskData.forEach((r, i) => {
    const card = document.createElement('div');
    card.className = 'risk-card';
    card.dataset.index = i;
    card.innerHTML = '<div class="icon">' + r.icon + '</div><h4>' + r.name + '</h4><p>' + r.short + '</p><div class="risk-card-hint">Click to explore</div>';
    card.style.borderTop = '3px solid ' + r.color;
    card.addEventListener('click', () => toggleRiskExpand(i, r.color));
    riskGrid.appendChild(card);
  });

  function toggleRiskExpand(idx, color) {
    const cards = riskGrid.querySelectorAll('.risk-card');
    if (selectedRisk === idx) {
      selectedRisk = -1;
      cards.forEach(c => c.classList.remove('active'));
      riskExpanded.style.maxHeight = '0';
      riskExpanded.style.opacity = '0';
      riskExpanded.style.marginTop = '0';
      return;
    }
    selectedRisk = idx;
    const r = riskData[idx];
    const strats = r.strategies.map(s => '<li>' + s + '</li>').join('');
    cards.forEach((c, i) => c.classList.toggle('active', i === idx));
    var exImgs = '';
    if (r.exampleImages) {
      exImgs = '<div class="risk-section"><div class="risk-section-label">Real Example &mdash; AI Hallucination in Arabic</div><div class="risk-example-images">';
      r.exampleImages.forEach(function(src) {
        exImgs += '<img src="' + src + '" alt="Hallucination example" class="risk-example-img">';
      });
      exImgs += '</div></div>';
    }
    document.getElementById('riskExpandedContent').innerHTML =
      '<div class="risk-expanded-header" style="border-left:4px solid ' + color + '"><div class="risk-expanded-icon">' + r.icon + '</div><div><h3>' + r.name + '</h3><p class="risk-expanded-short">' + r.short + '</p></div></div>' +
      '<div class="risk-expanded-body"><div class="risk-section"><div class="risk-section-label">Workplace Scenario</div><div class="risk-scenario-text">' + r.scenario + '</div></div>' +
      '<div class="risk-section"><div class="risk-section-label">Protection Strategies</div><ul class="risk-strategies-list">' + strats + '</ul></div>' +
      exImgs +
      '<div class="risk-section"><div class="risk-section-label">Reflection</div><div class="risk-reflection">' + r.quiz + '</div></div></div>' +
      '<button class="risk-collapse-btn" onclick="document.querySelector(\'.risk-card[data-index=&quot;' + idx + '&quot;]\').click()"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg> Collapse</button>';
    riskExpanded.style.marginTop = 'var(--space-4)';
    riskExpanded.style.opacity = '1';
    riskExpanded.style.maxHeight = riskExpanded.scrollHeight + 800 + 'px';
  }

  // ============================================
  // INTERACTIVE 6: Verification Techniques
  // ============================================
  const verificationData = [
    { name: 'Chain-of-Thought', desc: 'Ask AI to show reasoning step by step.', when: 'Analytical tasks, calculations, logical arguments.', template: '"Walk me through your reasoning step by step. Show each assumption and flag uncertainty."' },
    { name: 'Extended Thinking', desc: 'Ask AI to consider multiple perspectives.', when: 'Complex strategic decisions.', template: '"Consider at least three perspectives. Weigh evidence for each. Identify what you are most and least certain about."' },
    { name: 'Clarifying Questions', desc: 'Instruct AI to ask before starting.', when: 'High-stakes tasks where precision matters.', template: '"Ask me 5 clarifying questions before starting. Do not proceed until I answer."' },
    { name: 'Assumption Surfacing', desc: 'Ask AI to list all assumptions.', when: 'Financial projections, strategic recommendations.', template: '"List all assumptions. Rate confidence (high/medium/low). Explain what changes if wrong."' },
    { name: "Devil's Advocate", desc: 'Ask AI to argue against itself.', when: 'Before committing to strategy.', template: '"Argue against everything you just said. What are the strongest counterarguments?"' },
    { name: 'Cross-Verification', desc: "Use one AI to audit another's output.", when: 'High-stakes documents, published content.', template: '"Review for: (1) factual errors, (2) logical gaps, (3) omissions, (4) biases. Score confidence."' }
  ];

  const verAccordion = document.getElementById('verificationAccordion');
  verificationData.forEach(v => {
    const item = document.createElement('div');
    item.className = 'accordion-item';
    item.innerHTML = '<button class="accordion-trigger">' + v.name + '</button><div class="accordion-body"><div class="accordion-body-inner"><p>' + v.desc + '</p><div class="when-to-use">When to use: ' + v.when + '</div><div class="template-block"><div class="template">' + v.template + '</div><div class="template-actions"><button class="copy-btn" onclick="event.stopPropagation()"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg> Copy</button></div></div></div></div>';
    item.querySelector('.accordion-trigger').addEventListener('click', () => {
      const body = item.querySelector('.accordion-body');
      const isOpen = item.classList.contains('open');
      item.parentElement.querySelectorAll('.accordion-item').forEach(s => {
        s.classList.remove('open');
        s.querySelector('.accordion-body').style.maxHeight = '0';
      });
      if (!isOpen) { item.classList.add('open'); body.style.maxHeight = body.scrollHeight + 'px'; }
    });
    item.querySelector('.copy-btn').addEventListener('click', function() {
      copyToClipboard(v.template.replace(/\\n/g, '\n'), this);
    });
    verAccordion.appendChild(item);
  });

  // ============================================
  // INTERACTIVE 7: Role Selector
  // ============================================
  const roleData = [
    { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 7h-9M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/></svg>', name: 'Management', color: '#56369B',
      cases: ['Strategic Decision Analysis', 'Competitive Intelligence Briefing', 'Organizational Communication Drafting'],
      workflow: 'Gather inputs \u2192 Frame the decision \u2192 Build AIMS prompt \u2192 Apply Devil\'s Advocate \u2192 Surface assumptions \u2192 Synthesize a one-page brief.',
      prompt: 'You are a management consultant with 20 years of experience in [industry].\\n\\nI need to decide whether to [decision]. Here is context:\\n[paste data, constraints, projections]\\n\\nAnalyze with: 3 arguments FOR, 3 AGAINST, top 5 risks with mitigations, and your final recommendation with confidence level.' },
    { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07"/></svg>', name: 'Marketing', color: '#7C3AED',
      cases: ['Content Calendar Generation', 'Content Repurposing at Scale', 'Campaign Brief Development'],
      workflow: 'Write content brief \u2192 Generate outline \u2192 Produce first draft \u2192 Elevate with OCEAN \u2192 Repurpose \u2192 Human review.',
      prompt: 'You are a senior content strategist in [industry].\\n\\nCreate a content calendar for [topic] targeting [audience].\\n\\nInclude: 4 blog topics with headlines, 12 social posts (4 LinkedIn, 4 X, 4 Instagram), and 2 email sequences.' },
    { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>', name: 'Sales', color: '#059669',
      cases: ['Personalized Outreach at Scale', 'Objection Preparation', 'Proposal Drafting'],
      workflow: 'Build prospect context \u2192 Write value proposition \u2192 Run outreach prompt \u2192 Review \u2192 Create variations.',
      prompt: 'You are a B2B sales copywriter.\\n\\nProspect: [Name], [Title] at [Company]\\nTrigger: [recent event]\\nPain point: [challenge]\\n\\nWrite a cold outreach message under 100 words. Open with the trigger. Connect to our product outcome. Close with a low-friction CTA.' },
    { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>', name: 'Operations', color: '#D97706',
      cases: ['Automated Status Reports', 'SOP Documentation', 'Process Automation Design'],
      workflow: 'Collect updates \u2192 Standardize input \u2192 Run status prompt \u2192 Review RAG ratings \u2192 Verify \u2192 Distribute.',
      prompt: 'You are an operations analyst producing a weekly executive status report.\\n\\nHere are raw project update notes:\\n[paste notes]\\n\\nCreate: Executive summary (3 sentences), Project RAG table, Top 5 risks with mitigations, Action items with owners and deadlines.' },
    { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>', name: 'HR & People', color: '#E11D48',
      cases: ['AI-Powered Recruitment', 'Employee Survey Analysis', 'Training Material Development'],
      workflow: 'Define role \u2192 Generate job description \u2192 Generate interview questions \u2192 Build rubric \u2192 Human decision.',
      prompt: 'You are an HR specialist in talent acquisition and inclusive hiring.\\n\\nWrite a job description for [role] at a [company description].\\n\\nInclude: engaging summary, 5-7 responsibilities, must-have and nice-to-have qualifications, growth opportunities. Avoid gendered language.' },
    { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="2" y1="7" x2="22" y2="7"/><line x1="2" y1="11" x2="22" y2="11"/><line x1="6" y1="15" x2="10" y2="15"/></svg>', name: 'Finance', color: '#4F46E5',
      cases: ['Budget Variance Analysis', 'Financial Report Narrative', 'Forecast Scenario Modeling'],
      workflow: 'Export data \u2192 Set context \u2192 Run analysis prompt \u2192 Verify with Chain-of-Thought \u2192 Cross-reference \u2192 Finalize.',
      prompt: 'You are a financial analyst.\\n\\nAudience: [who]\\nPeriod: [when]\\nContext: [factors]\\n\\n[paste budget vs actuals]\\n\\nProvide: Variance table (flag >10%), root cause hypotheses, trend comparison, and 3 recommendations.' },
    { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 18v-6a9 9 0 0118 0v6"/><path d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z"/></svg>', name: 'Customer Service', color: '#56369B',
      cases: ['Response Template Library', 'Knowledge Base Building', 'Sentiment Analysis'],
      workflow: 'Identify top scenarios \u2192 Gather docs \u2192 Generate templates \u2192 SME review \u2192 Create versions \u2192 Quarterly review.',
      prompt: 'You are a customer support expert.\\n\\nScenario: [describe]\\nPolicy: [what you can offer]\\nTone: [brand voice]\\n\\nWrite a response that: acknowledges frustration, states resolution, provides action steps, closes warmly. Under 150 words.' },
    { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9l3 3-3 3M13 15h3"/></svg>', name: 'Engineering', color: '#2563EB',
      cases: ['Code Review and Documentation', 'Architecture Review', 'Bug Triage and Debugging'],
      workflow: 'Prepare code \u2192 Set scope \u2192 Run review prompt \u2192 Request refactored version \u2192 Generate docs \u2192 Human review.',
      prompt: 'You are a senior engineer in [language/framework].\\n\\nContext: [system description]\\n\\nReview this code for: Bugs, Security vulnerabilities, Performance issues, Readability, Best practices.\\n\\nFor each issue: describe, explain why it matters, provide fix.' }
  ];

  const roleGrid = document.getElementById('roleGrid');
  if (roleGrid) {
    roleData.forEach((r, i) => {
      const card = document.createElement('div');
      card.className = 'role-card';
      card.innerHTML = '<div class="icon">' + r.icon + '</div><h4>' + r.name + '</h4>';
      card.addEventListener('click', () => selectRole(i));
      roleGrid.appendChild(card);
    });
  }

  function selectRole(idx) {
    if (!roleGrid) return;
    roleGrid.querySelectorAll('.role-card').forEach((c, i) => c.classList.toggle('selected', i === idx));
    const r = roleData[idx];
    const cases = r.cases.map(c => '<li>' + c + '</li>').join('');
    document.getElementById('roleDetailContainer').innerHTML =
      '<div class="role-detail active"><div class="role-detail-section"><h4><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg> Key Use Cases</h4><ul>' + cases + '</ul></div>' +
      '<div class="role-detail-section"><h4><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg> Workflow</h4><p style="font-size:var(--text-sm);color:var(--color-text-muted)">' + r.workflow + '</p></div>' +
      '<div class="role-detail-section"><h4><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg> Ready-to-Use Prompt</h4><div class="template-block"><div class="template">' + r.prompt.replace(/\\n/g, '\n') + '</div><div class="template-actions"><button class="copy-btn"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg> Copy</button></div></div></div></div>';
    document.querySelector('#roleDetailContainer .copy-btn').addEventListener('click', function() {
      copyToClipboard(r.prompt.replace(/\\n/g, '\n'), this);
    });
  }

  // ============================================
  // INTERACTIVE 8: Decision Tree
  // ============================================
  const treeNodes = [
    { id: 0, text: 'Is this task primarily about creating, summarizing, analyzing, or transforming text, data, or code?', yes: 1, no: 2 },
    { id: 1, text: 'Does this task involve sensitive, confidential, or personally identifiable information (PII)?', yes: 3, no: 4 },
    { id: 2, text: 'Does it involve real-time physical judgment, relationship management, or live human interaction?', yes: 'result-no', no: 5 },
    { id: 3, result: true, type: 'result-yellow', text: 'USE WITH CAUTION \u2014 Use only enterprise-approved AI tools. Anonymize data where possible.' },
    { id: 4, text: 'Is accuracy critical? (legal, financial, medical, or public-facing?)', yes: 6, no: 7 },
    { id: 5, text: 'Is this task highly repetitive and predictable?', yes: 'result-automate', no: 'result-maybe' },
    { id: 6, result: true, type: 'result-yellow', text: 'USE AI WITH VERIFICATION \u2014 Apply at least two verification techniques.' },
    { id: 7, result: true, type: 'result-green', text: 'USE AI \u2014 High-value use case. Use the AIMS framework.' },
    { id: 'result-no', result: true, type: 'result-red', text: 'DO NOT USE AI as the primary tool. Human judgment required. AI can help you prepare (e.g., briefing notes, talking points) but not execute.' },
    { id: 'result-automate', result: true, type: 'result-green', text: 'AUTOMATE IT \u2014 Consider rule-based automation (Zapier, n8n).' },
    { id: 'result-maybe', result: true, type: 'result-yellow', text: 'MIXED \u2014 Use AI for preparation but not execution.' }
  ];

  let currentTreeNode = 0;
  let treeHistory = [];

  function renderTree() {
    const tree = document.getElementById('decisionTree');
    tree.innerHTML = '';
    treeHistory.forEach(nodeId => {
      const node = treeNodes.find(n => n.id === nodeId);
      if (node && !node.result) {
        const el = document.createElement('div');
        el.className = 'tree-node'; el.style.opacity = '0.5';
        el.innerHTML = '<p>' + node.text + '</p>';
        tree.appendChild(el);
        const conn = document.createElement('div');
        conn.className = 'tree-connector';
        tree.appendChild(conn);
      }
    });
    const current = treeNodes.find(n => n.id === currentTreeNode);
    if (current) {
      const el = document.createElement('div');
      if (current.result) {
        el.className = 'tree-node ' + current.type;
        el.innerHTML = '<p style="font-weight:600;font-size:var(--text-base)">' + current.text + '</p>';
      } else {
        el.className = 'tree-node active';
        el.innerHTML = '<p>' + current.text + '</p><div class="tree-buttons"><button class="tree-btn" data-answer="yes">Yes</button><button class="tree-btn" data-answer="no">No</button></div>';
      }
      tree.appendChild(el);
      if (!current.result) {
        el.querySelectorAll('.tree-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            treeHistory.push(currentTreeNode);
            currentTreeNode = btn.dataset.answer === 'yes' ? current.yes : current.no;
            renderTree();
          });
        });
      } else {
        const resetBtn = document.createElement('button');
        resetBtn.className = 'tree-reset-btn'; resetBtn.textContent = '\u21BA Start Over';
        resetBtn.addEventListener('click', () => { currentTreeNode = 0; treeHistory = []; renderTree(); });
        tree.appendChild(resetBtn);
      }
    }
  }
  renderTree();

  // ============================================
  // INTERACTIVE 9: Human-AI Collaboration
  // ============================================
  const collabData = [
    { ai: 'AI as Tool', human: 'Human as Operator', result: 'Task Efficiency',
      icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg>',
      detail: 'AI executes a specific, well-defined task. Human provides inputs and reviews. Best for: single-step tasks.' },
    { ai: 'AI as Assistant', human: 'Human as Delegator', result: 'Process Efficiency',
      icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>',
      detail: 'AI handles a multi-step process. Human delegates and reviews final result. Best for: status reports, variance analysis.' },
    { ai: 'AI as Contributor', human: 'Human as Partner', result: 'Complex Problem-Solving',
      icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>',
      detail: 'AI acts as thought partner. Human guides exploration and synthesizes. Best for: strategic decisions.' },
    { ai: 'AI as Catalyst', human: 'Human as Visionary', result: 'Innovation',
      icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 00-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 012-3.95A12.88 12.88 0 0122 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 01-4 2z"/></svg>',
      detail: 'AI dramatically expands possibility space. Human provides vision and values. Best for: innovation sprints.' }
  ];

  const collabCards = document.getElementById('collabCards');
  if (collabCards) {
    collabData.forEach(c => {
      const card = document.createElement('div');
      card.className = 'collab-card';
      card.innerHTML = '<div class="collab-card-header"><div class="icon-md" style="margin-bottom:var(--space-1)">' + c.icon + '</div><div class="pairing">' + c.ai + ' + ' + c.human + '</div><h4>\u2192 ' + c.result + '</h4></div><div class="collab-card-body"><div class="collab-card-body-inner">' + c.detail + '</div></div>';
      card.addEventListener('click', () => {
        const body = card.querySelector('.collab-card-body');
        const isOpen = body.style.maxHeight && body.style.maxHeight !== '0px';
        collabCards.querySelectorAll('.collab-card-body').forEach(b => b.style.maxHeight = '0');
        if (!isOpen) body.style.maxHeight = body.scrollHeight + 'px';
      });
      collabCards.appendChild(card);
    });
  }

  // ============================================
  // INTERACTIVE 10: 7-Day Challenge
  // ============================================
  const challengeData = [
    { day: 1, icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>', title: 'Master Prompt', desc: 'Write your personal AI context document' },
    { day: 2, icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>', title: 'Replace a Task', desc: 'Use AI for one repetitive weekly task' },
    { day: 3, icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>', title: 'Test Two Tools', desc: 'Try a research tool and a writing tool' },
    { day: 4, icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>', title: 'Write 3 AIMS', desc: 'Practice AIMS on three real work tasks' },
    { day: 5, icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>', title: 'Verify Output', desc: "Apply Devil's Advocate + Assumption Surfacing" },
    { day: 6, icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>', title: 'Share a Workflow', desc: 'Teach one colleague your best AI trick' },
    { day: 7, icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>', title: 'Plan Routine', desc: 'Reflect and build your weekly AI habit' }
  ];

  const timeline = document.getElementById('challengeTimeline');
  if (timeline) {
    challengeData.forEach(d => {
      const day = document.createElement('div');
      day.className = 'challenge-day'; day.dataset.day = d.day;
      day.innerHTML = '<div class="day-number">Day ' + d.day + '</div><div class="day-icon">' + d.icon + '</div><h4>' + d.title + '</h4><p>' + d.desc + '</p><div class="check-mark"></div>';
      day.addEventListener('click', () => {
        day.classList.toggle('completed');
        if (day.classList.contains('completed')) {
          day.querySelector('.check-mark').innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M20 6L9 17l-5-5"/></svg>';
          state.challengeDays.add(d.day);
        } else { day.querySelector('.check-mark').innerHTML = ''; state.challengeDays.delete(d.day); }
        document.getElementById('challengeProgress').textContent = state.challengeDays.size + ' of 7 days completed';
      });
      timeline.appendChild(day);
    });
  }

  // ============================================
  // INTERACTIVE 11: Master Prompt Builder
  // ============================================
  // When Enter is pressed in a Master Prompt textarea, populate with placeholder text
  ['masterRole', 'masterComm', 'masterQuality', 'masterOrg', 'masterRules'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (!el.value.trim()) {
            el.value = el.placeholder;
          }
          el.style.color = 'var(--color-text)';
        }
      });
    }
  });

  document.getElementById('generateMaster').addEventListener('click', () => {
    const role = document.getElementById('masterRole').value.trim();
    const comm = document.getElementById('masterComm').value.trim();
    const quality = document.getElementById('masterQuality').value.trim();
    const org = document.getElementById('masterOrg').value.trim();
    const rules = document.getElementById('masterRules').value.trim();
    let prompt = '## My Master Prompt\n\n';
    if (role) prompt += '### Who I Am\n' + role + '\n\n';
    if (comm) prompt += '### How I Communicate\n' + comm + '\n\n';
    if (quality) prompt += '### My Quality Standards\n' + quality + '\n\n';
    if (org) prompt += '### Company Context\n' + org + '\n\n';
    if (rules) prompt += '### Behavioral Rules\n' + rules + '\n\n';
    if (!role && !comm && !quality && !org && !rules) prompt = 'Fill in the sections above to generate your Master Prompt.';
    document.getElementById('masterPreviewContainer').style.display = 'block';
    document.getElementById('masterPreview').textContent = prompt;
  });

  document.getElementById('copyMaster').addEventListener('click', function() {
    const text = document.getElementById('masterPreview').textContent;
    if (text && !text.startsWith('Fill in')) copyToClipboard(text, this);
  });

  // ============================================
  // INTERACTIVE 12: "Can I Use This Data with AI?" Wizard
  // ============================================
  const dataCheckFlow = document.getElementById('dataCheckFlow');
  if (dataCheckFlow) {
    const checkSteps = [
      {
        step: 1,
        title: 'Step 1: What type of data am I working with?',
        hint: 'Names, financial figures, client details, internal documents, public information?',
        options: [
          { label: 'Public information', value: 'public' },
          { label: 'Internal documents / meeting notes', value: 'internal' },
          { label: 'Client details / financial figures', value: 'confidential' },
          { label: 'Personal data (names + salaries, health, etc.)', value: 'restricted' }
        ]
      },
      {
        step: 2,
        title: 'Step 2: What tier does it fall into?',
        hint: 'Based on your selection, here is the data tier:',
        tierMap: { public: 'Tier 1 \u2014 Public', internal: 'Tier 2 \u2014 Internal', confidential: 'Tier 3 \u2014 Confidential', restricted: 'Tier 4 \u2014 Restricted' },
        tierColor: { public: 'var(--color-success)', internal: '#EAB308', confidential: 'var(--color-warning)', restricted: 'var(--color-error)' }
      },
      {
        step: 3,
        title: 'Step 3: Is my AI tool approved for that tier?',
        hint: 'Check the Approved Tools Framework in Section 2',
        toolMap: {
          public: 'Any approved AI tool (ChatGPT, Gemini, Claude, Copilot, etc.)',
          internal: 'Enterprise AI tools only (company account required)',
          confidential: 'Designated tools only \u2014 with manager approval',
          restricted: 'DO NOT use external AI tools'
        }
      },
      {
        step: 4,
        title: 'Step 4: Do I need approval before proceeding?',
        hint: 'Check the Approval Required column for your tool tier',
        approvalMap: {
          public: 'No approval needed \u2014 go ahead.',
          internal: 'No approval needed, but use enterprise tools only.',
          confidential: 'Yes \u2014 get department lead approval first.',
          restricted: 'STOP. Do not proceed. This data must not be used with external AI.'
        }
      }
    ];

    let wizardState = { currentStep: 0, dataType: null };

    function renderWizardStep() {
      const s = checkSteps[wizardState.currentStep];
      const resultEl = document.getElementById('dataCheckResult');
      resultEl.style.display = 'none';

      if (wizardState.currentStep === 0) {
        // Step 1: show clickable options
        let html = '<div class="classification-step active-step" style="cursor:default;"><p style="font-weight:600;font-size:var(--text-sm)">' + s.title + '</p><p style="font-size:var(--text-xs);color:var(--color-text-muted);margin-top:var(--space-2)">' + s.hint + '</p></div>';
        html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-2);margin-top:var(--space-3);">';
        s.options.forEach(opt => {
          html += '<button class="data-check-option" data-value="' + opt.value + '" style="padding:var(--space-3);border:1px solid var(--color-border);border-radius:var(--radius-md);background:var(--color-surface);cursor:pointer;font-size:var(--text-sm);transition:all 0.2s;text-align:left;">' + opt.label + '</button>';
        });
        html += '</div>';
        dataCheckFlow.innerHTML = html;

        dataCheckFlow.querySelectorAll('.data-check-option').forEach(btn => {
          btn.addEventListener('mouseenter', () => { btn.style.borderColor = 'var(--color-accent)'; btn.style.background = 'var(--color-accent-light)'; });
          btn.addEventListener('mouseleave', () => { btn.style.borderColor = 'var(--color-border)'; btn.style.background = 'var(--color-surface)'; });
          btn.addEventListener('click', () => {
            wizardState.dataType = btn.dataset.value;
            wizardState.currentStep = 1;
            renderWizardStep();
          });
        });
      } else {
        // Steps 2-4: show progressive reveal
        let html = '';
        // Show all completed steps as a trail
        for (let i = 0; i <= wizardState.currentStep; i++) {
          const step = checkSteps[i];
          const isActive = i === wizardState.currentStep;
          html += '<div class="classification-step' + (isActive ? ' active-step' : '') + '" style="cursor:default;opacity:' + (isActive ? '1' : '0.6') + ';">';
          html += '<p style="font-weight:600;font-size:var(--text-sm)">' + step.title + '</p>';

          if (i === 0) {
            const chosen = checkSteps[0].options.find(o => o.value === wizardState.dataType);
            html += '<p style="font-size:var(--text-xs);color:var(--color-accent);margin-top:var(--space-1);font-weight:600;">\u2713 ' + chosen.label + '</p>';
          } else if (i === 1) {
            const tier = step.tierMap[wizardState.dataType];
            const color = step.tierColor[wizardState.dataType];
            html += '<p style="font-size:var(--text-sm);color:' + color + ';margin-top:var(--space-1);font-weight:700;">' + tier + '</p>';
          } else if (i === 2) {
            html += '<p style="font-size:var(--text-xs);color:var(--color-text-muted);margin-top:var(--space-1)">' + step.toolMap[wizardState.dataType] + '</p>';
          } else if (i === 3) {
            const isRestricted = wizardState.dataType === 'restricted';
            const approvalColor = isRestricted ? 'var(--color-error)' : wizardState.dataType === 'confidential' ? 'var(--color-warning)' : 'var(--color-success)';
            html += '<p style="font-size:var(--text-sm);color:' + approvalColor + ';margin-top:var(--space-1);font-weight:600;">' + step.approvalMap[wizardState.dataType] + '</p>';
          }

          html += '</div>';
          if (i < wizardState.currentStep) {
            html += '<div class="tree-connector"></div>';
          }
        }

        dataCheckFlow.innerHTML = html;

        // Show next button or final result
        if (wizardState.currentStep < 3) {
          const nextBtn = document.createElement('button');
          nextBtn.className = 'generate-btn';
          nextBtn.style.marginTop = 'var(--space-3)';
          nextBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg> Next Step';
          nextBtn.addEventListener('click', () => {
            wizardState.currentStep++;
            renderWizardStep();
          });
          dataCheckFlow.appendChild(nextBtn);
        } else {
          // Show "when in doubt" + restart
          resultEl.style.display = 'block';
          resultEl.innerHTML = '<div class="content-card compact" style="margin-top:var(--space-3);border-left:3px solid var(--color-warning);"><p style="font-weight:600;font-size:var(--text-sm)">When in doubt:</p><p style="font-size:var(--text-xs);color:var(--color-text-muted);margin-top:var(--space-1)">Classify UP, ask the AI Governance Lead, and proceed only after confirmation.</p></div>' +
            '<button class="generate-btn" id="dataCheckRestart" style="margin-top:var(--space-3);background:var(--color-surface);color:var(--color-text);border:1px solid var(--color-border);"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg> Start Over</button>';
          document.getElementById('dataCheckRestart').addEventListener('click', () => {
            wizardState = { currentStep: 0, dataType: null };
            renderWizardStep();
          });
        }
      }
    }

    renderWizardStep();
  }

  // ============================================
  // Data Classification (legacy fallback)
  // ============================================
  const classFlow = document.getElementById('classificationFlow');
  if (classFlow) {
    const classSteps = [
      { step: 1, text: 'Step 1: What type of data am I working with?', detail: 'Names, financial figures, client details, internal documents, public information?' },
      { step: 2, text: 'Step 2: What tier does it fall into?', detail: 'Public / Internal / Confidential / Restricted \u2014 use the table in Section 1' },
      { step: 3, text: 'Step 3: Is my AI tool approved for that tier?', detail: 'Check the Approved Tools Framework in Section 2' },
      { step: 4, text: 'Step 4: Do I need approval before proceeding?', detail: 'Check the Approval Required column for your tool\u2019s tier' }
    ];

    classSteps.forEach((s, i) => {
      const step = document.createElement('div');
      step.className = 'classification-step' + (i === 0 ? ' active-step' : '');
      step.innerHTML = '<p style="font-weight:600;font-size:var(--text-sm)">' + s.text + '</p><p style="font-size:var(--text-xs);color:var(--color-text-muted);margin-top:var(--space-2)">' + s.detail + '</p>';
      step.addEventListener('click', () => {
        classFlow.querySelectorAll('.classification-step').forEach(c => c.classList.remove('active-step'));
        step.classList.add('active-step');
        const next = classFlow.children[i + 1];
        if (next) setTimeout(() => {
          classFlow.querySelectorAll('.classification-step').forEach(c => c.classList.remove('active-step'));
          next.classList.add('active-step');
        }, 300);
      });
      classFlow.appendChild(step);
      if (i < classSteps.length - 1) {
        const conn = document.createElement('div');
        conn.className = 'tree-connector';
        classFlow.appendChild(conn);
      }
    });

    const doubtNote = document.createElement('div');
    doubtNote.className = 'content-card compact';
    doubtNote.style.marginTop = 'var(--space-4)';
    doubtNote.style.borderLeft = '3px solid var(--color-warning)';
    doubtNote.innerHTML = '<p style="font-weight:600;font-size:var(--text-sm)">When in doubt:</p><p style="font-size:var(--text-xs);color:var(--color-text-muted);margin-top:var(--space-1)">Classify UP, ask the AI Governance Lead, and proceed only after confirmation.</p>';
    classFlow.parentNode.appendChild(doubtNote);
  }

  // Scenario cards
  const scenarioData = [
    { scenario: 'Brainstorm marketing slogans with ChatGPT', tier: 'Tier 1 (Public)', action: 'Go ahead \u2014 any approved tool is fine', color: 'var(--color-success)' },
    { scenario: 'Summarize internal meeting notes', tier: 'Tier 2 (Internal)', action: 'Use enterprise AI tools with your company account only', color: '#EAB308' },
    { scenario: 'Analyze client feedback data', tier: 'Tier 3 (Confidential)', action: 'Get manager approval; use designated tools only', color: 'var(--color-warning)' },
    { scenario: 'Analyze employee salary data with names and performance ratings', tier: 'Tier 4 (Restricted)', action: 'Do NOT use external AI tools', color: 'var(--color-error)' },
    { scenario: 'Not sure how to classify this data', tier: 'Treat as Tier 3', action: 'Consult the AI Governance Lead', color: 'var(--color-warning)' }
  ];

  const scenarioCardsEl = document.getElementById('scenarioCards');
  if (scenarioCardsEl) {
    scenarioData.forEach(s => {
      const card = document.createElement('div');
      card.className = 'scenario-card';
      card.innerHTML = '<h4>' + s.scenario + '</h4><p>Click to reveal classification</p><div class="answer" style="color:' + s.color + '"><p style="margin-bottom:var(--space-1)">' + s.tier + '</p><p style="font-weight:400;color:var(--color-text-muted)">' + s.action + '</p></div>';
      card.addEventListener('click', () => {
        card.classList.toggle('revealed');
        card.querySelector('p').textContent = card.classList.contains('revealed') ? 'Click to hide' : 'Click to reveal classification';
      });
      scenarioCardsEl.appendChild(card);
    });
  }

  // ---- INIT ----
  showModule(0);
  updateProgress();

})();
