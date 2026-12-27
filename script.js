/**
 * Tanzim Rahman Portfolio — Interactive SQA Engineering Suite
 * Powers the Live Test Lab, Terminal Simulator, JMeter Benchmark,
 * API Inspector, Jira Ticket Viewer, Filter Systems & Dynamic Micro-Interactions.
 */

document.addEventListener('DOMContentLoaded', () => {

  // =========================================================================
  // 1. Toast Notification System
  // =========================================================================
  const toast = document.getElementById('toastNotification');
  const toastMsg = document.getElementById('toastMsg');
  let toastTimer;

  function showToast(message, iconClass = 'fa-solid fa-check text-cyan-400') {
    if (!toast || !toastMsg) return;
    toastMsg.innerHTML = `<i class="${iconClass}"></i> <span>${message}</span>`;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2800);
  }
  window.showToast = showToast;

  // =========================================================================
  // 2. Dynamic Headline Typewriter / Rotator
  // =========================================================================
  const typewriterEl = document.getElementById('typewriterText');
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typewriterEl && !prefersReducedMotion) {
    const roles = [
      "Full Stack SQA Engineer",
      "Playwright & Python SDET",
      "API & Performance Testing Specialist",
      "Defect Hunter & Quality Gatekeeper",
      "Certified Security & Network Associate"
    ];
    let roleIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let typeDelay = 90;

    function tickTypewriter() {
      const currentRole = roles[roleIdx];
      
      if (isDeleting) {
        typewriterEl.textContent = currentRole.substring(0, charIdx - 1);
        charIdx--;
        typeDelay = 45;
      } else {
        typewriterEl.textContent = currentRole.substring(0, charIdx + 1);
        charIdx++;
        typeDelay = 90;
      }

      if (!isDeleting && charIdx === currentRole.length) {
        isDeleting = true;
        typeDelay = 2200; // Pause at end of text
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        typeDelay = 450;
      }

      setTimeout(tickTypewriter, typeDelay);
    }
    setTimeout(tickTypewriter, 3000);
  }

  // =========================================================================
  // 3. Mobile Navigation Drawer
  // =========================================================================
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileMenuLinks = document.querySelectorAll('.mobile-nav-link');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isExpanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      mobileMenuBtn.setAttribute('aria-expanded', !isExpanded);
      mobileMenu.classList.toggle('hidden');
      
      const icon = mobileMenuBtn.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-xmark');
      }
    });

    mobileMenuLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        const icon = mobileMenuBtn.querySelector('i');
        if (icon) {
          icon.classList.add('fa-bars');
          icon.classList.remove('fa-xmark');
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileMenu.classList.contains('hidden')) {
        mobileMenu.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        const icon = mobileMenuBtn.querySelector('i');
        if (icon) {
          icon.classList.add('fa-bars');
          icon.classList.remove('fa-xmark');
        }
        mobileMenuBtn.focus();
      }
    });
  }

  // =========================================================================
  // 4. Scrollspy, Telemetry Progress Bar & Circular Back-to-Top Ring
  // =========================================================================
  const backToTopBtn = document.getElementById('backToTopBtn');
  const scrollProgressBar = document.getElementById('scrollProgressBar');
  const scrollRingCircle = document.getElementById('scrollRingCircle');
  const navLinks = document.querySelectorAll('.desktop-nav-link');
  const sections = document.querySelectorAll('section[id], footer[id]');
  const ringCircumference = 125.66;
  let scrollTicking = false;

  const siteHeader = document.getElementById('siteHeader');
  function updateScrollTelemetry() {
    const scrollPos = window.scrollY;
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollPos > 24);
    }
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollPos / maxScroll));

    if (scrollProgressBar) {
      scrollProgressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    document.documentElement.style.setProperty('--scroll-y-pct', ratio.toFixed(4));
    if (!prefersReducedMotion) {
      const parallaxY = Math.min(84, scrollPos * 0.14);
      document.documentElement.style.setProperty('--hero-parallax-y', `${parallaxY.toFixed(1)}px`);
    }

    if (scrollRingCircle) {
      scrollRingCircle.style.strokeDashoffset = (ringCircumference * (1 - ratio)).toFixed(2);
    }

    // Back to top visibility
    if (backToTopBtn) {
      if (scrollPos > 400) {
        backToTopBtn.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-4');
        backToTopBtn.classList.add('opacity-100', 'translate-y-0');
      } else {
        backToTopBtn.classList.add('opacity-0', 'pointer-events-none', 'translate-y-4');
        backToTopBtn.classList.remove('opacity-100', 'translate-y-0');
      }
    }

    // Scrollspy for active nav link (using viewport getBoundingClientRect so nested sections never skew offsetTop)
    let currentId = '';
    let bestTop = -Infinity;
    const triggerY = 175;
    sections.forEach(sec => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= triggerY && rect.bottom > 90 && rect.top > bestTop) {
        bestTop = rect.top;
        currentId = sec.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      const isMatch = link.getAttribute('href') === `#${currentId}`;
      link.classList.toggle('active', isMatch);
      link.classList.toggle('text-cyan-400', isMatch);
      link.classList.toggle('font-semibold', isMatch);
      link.classList.toggle('text-slate-300', !isMatch);
    });

    document.querySelectorAll('.rail-dot').forEach(dot => {
      dot.classList.toggle('active', dot.getAttribute('data-rail-target') === currentId);
    });

    scrollTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollTelemetry);
      scrollTicking = true;
    }
  }, { passive: true });
  window.addEventListener('load', updateScrollTelemetry);
  window.addEventListener('hashchange', updateScrollTelemetry);
  updateScrollTelemetry();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // =========================================================================
  // 5. One-Click Copy Actions (Email & Credential IDs)
  // =========================================================================
  document.querySelectorAll('.copy-email-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const email = 'tanzimsqa@gmail.com';
      navigator.clipboard.writeText(email).then(() => {
        showToast('Email copied to clipboard! (tanzimsqa@gmail.com)', 'fa-solid fa-envelope text-cyan-400');
      }).catch(() => {
        showToast('tanzimsqa@gmail.com', 'fa-solid fa-envelope text-cyan-400');
      });
    });
  });

  document.querySelectorAll('.copy-cred-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const credId = btn.getAttribute('data-cred-id');
      if (credId) {
        navigator.clipboard.writeText(credId).then(() => {
          const originalHtml = btn.innerHTML;
          btn.innerHTML = '<i class="fa-solid fa-check text-emerald-400"></i> Copied';
          showToast(`Credential ID copied: ${credId}`, 'fa-solid fa-award text-emerald-400');
          setTimeout(() => {
            btn.innerHTML = originalHtml;
          }, 1800);
        });
      }
    });
  });

  // =========================================================================
  // 6. Skills Search & Filter Architecture
  // =========================================================================
  const skillSearch = document.getElementById('skillSearch');
  const skillCards = document.querySelectorAll('.skill-card');
  const skillMatchCount = document.getElementById('skillMatchCount');
  const compFilterBtns = document.querySelectorAll('.comp-filter-btn');

  let activeCompFilter = 'all';

  function applySkillFilters() {
    const term = skillSearch ? skillSearch.value.toLowerCase().trim() : '';
    let visibleCount = 0;

    skillCards.forEach(card => {
      const group = card.getAttribute('data-group');
      const text = card.textContent.toLowerCase();

      const matchesGroup = (activeCompFilter === 'all' || group === activeCompFilter);
      const matchesSearch = (!term || text.includes(term));

      if (matchesGroup && matchesSearch) {
        card.style.display = '';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    if (skillMatchCount) {
      skillMatchCount.textContent = `Showing ${visibleCount} competencies`;
    }
    const skillsEmptyState = document.getElementById('skillsEmptyState');
    if (skillsEmptyState) {
      skillsEmptyState.classList.toggle('hidden', visibleCount > 0);
    }
  }

  const btnResetSkills = document.getElementById('btnResetSkills');
  if (btnResetSkills) {
    btnResetSkills.addEventListener('click', () => {
      if (skillSearch) skillSearch.value = '';
      const allBtn = document.querySelector('.comp-filter-btn[data-filter="all"]');
      if (allBtn) allBtn.click();
      else applySkillFilters();
    });
  }

  if (skillSearch) {
    skillSearch.addEventListener('input', applySkillFilters);
  }

  compFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      compFilterBtns.forEach(b => {
        b.classList.remove('active', 'bg-gradient-to-r', 'from-cyan-500', 'to-blue-600', 'text-white', 'shadow-md', 'shadow-cyan-500/20');
        b.classList.add('bg-slate-900', 'text-slate-300', 'border-slate-800');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active', 'bg-gradient-to-r', 'from-cyan-500', 'to-blue-600', 'text-white', 'shadow-md', 'shadow-cyan-500/20');
      btn.classList.remove('bg-slate-900', 'text-slate-300', 'border-slate-800');
      btn.setAttribute('aria-pressed', 'true');

      activeCompFilter = btn.getAttribute('data-filter') || 'all';
      applySkillFilters();
    });
  });

  // =========================================================================
  // 7. Certifications Search, Category Filter & Expandable Grid
  // =========================================================================
  const certFilterBtns = document.querySelectorAll('.cert-filter-btn');
  const certCards = Array.from(document.querySelectorAll('.cert-card'));
  const certSearch = document.getElementById('certSearch');
  const certMatchCount = document.getElementById('certMatchCount');
  const btnToggleAllCerts = document.getElementById('btnToggleAllCerts');

  let activeCertFilter = 'all';
  let certExpanded = false;

  function applyCertFilters() {
    const query = certSearch ? certSearch.value.trim().toLowerCase() : '';
    const isUnfilteredAll = activeCertFilter === 'all' && query === '';
    const limit = isUnfilteredAll && !certExpanded ? 9 : Infinity;

    let matchingTotal = 0;
    let shownCount = 0;

    certCards.forEach(card => {
      const category = card.getAttribute('data-cert-category') || '';
      const matchesCat = activeCertFilter === 'all' || category === activeCertFilter;
      const matchesQuery = !query || card.textContent.toLowerCase().includes(query);

      if (matchesCat && matchesQuery) {
        matchingTotal++;
        if (shownCount < limit) {
          card.style.display = '';
          shownCount++;
        } else {
          card.style.display = 'none';
        }
      } else {
        card.style.display = 'none';
      }
    });

    if (certMatchCount) {
      certMatchCount.textContent = `Showing ${shownCount} of ${matchingTotal} badges`;
    }
    const certEmptyState = document.getElementById('certEmptyState');
    if (certEmptyState) {
      certEmptyState.classList.toggle('hidden', matchingTotal > 0);
    }
    if (btnToggleAllCerts) {
      btnToggleAllCerts.style.display = isUnfilteredAll && matchingTotal > 9 ? '' : 'none';
      const label = btnToggleAllCerts.querySelector('span');
      if (label) {
        label.textContent = certExpanded
          ? 'Show Top 9 Featured Certifications'
          : `Show All ${matchingTotal} Certifications`;
      }
    }
  }

  const btnResetCerts = document.getElementById('btnResetCerts');
  if (btnResetCerts) {
    btnResetCerts.addEventListener('click', () => {
      if (certSearch) certSearch.value = '';
      const allBtn = document.querySelector('.cert-filter-btn[data-cert-filter="all"]');
      if (allBtn) allBtn.click();
      else applyCertFilters();
    });
  }

  certFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      certFilterBtns.forEach(b => {
        b.classList.remove('active', 'bg-gradient-to-r', 'from-purple-500', 'to-indigo-600', 'text-white', 'shadow-md', 'shadow-purple-500/20');
        b.classList.add('bg-slate-900', 'text-slate-300', 'border-slate-800');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active', 'bg-gradient-to-r', 'from-purple-500', 'to-indigo-600', 'text-white', 'shadow-md', 'shadow-purple-500/20');
      btn.classList.remove('bg-slate-900', 'text-slate-300', 'border-slate-800');
      btn.setAttribute('aria-pressed', 'true');

      activeCertFilter = btn.getAttribute('data-cert-filter') || 'all';
      applyCertFilters();
    });
  });

  if (certSearch) {
    certSearch.addEventListener('input', applyCertFilters);
  }
  if (btnToggleAllCerts) {
    btnToggleAllCerts.addEventListener('click', () => {
      certExpanded = !certExpanded;
      applyCertFilters();
    });
  }
  if (certCards.length > 0) {
    applyCertFilters();
  }

  // =========================================================================
  // 7B. SQA Taxonomy Guides Search, Topic Filter & Expandable Grid (77 Guides)
  // =========================================================================
  const taxonomyGrid = document.getElementById('taxonomyGrid');
  const articleSearch = document.getElementById('articleSearch');
  const articleMatchCount = document.getElementById('articleMatchCount');
  const btnToggleAllArticles = document.getElementById('btnToggleAllArticles');
  const taxFilterBtns = document.querySelectorAll('.taxonomy-filter-btn');

  if (taxonomyGrid) {
    const taxCards = Array.from(taxonomyGrid.querySelectorAll('article'));
    const topicRules = {
      playwright: /\b(playwright|browser|e2e|dom|css|aria|a11y|accessibility|visual|shadow|iframe|viewport|mobile|responsive|layout|scroll|focus|keyboard|locator|storagestate)\b/i,
      api: /\b(api|rest|graphql|grpc|webhook|websocket|postman|newman|jmeter|load|latency|performance|rate limit|http|sse|stream|idempotency|pagination)\b/i,
      ai: /\b(ai|llm|rag|vector|hnsw|embedding|prompt|agent|mcp|eval|hallucination|token|semantic|retrieval|recall@k|pgvector|rerank)\b/i,
      security: /\b(auth|oauth|jwt|csrf|xss|cors|rbac|security|csp|session|cookie|tls|ssl|ssrf|injection|crypt|pentest|secret|sanitiz)\b/i,
      data: /\b(ci\/cd|github actions|docker|postgres|sql|redis|database|migration|cache|schema|queue|kafka|cron|backup|observability|telemetry|transaction|index)\b/i
    };

    let activeTaxFilter = 'all';
    let articlesExpanded = false;

    function applyArticleFilters() {
      const query = articleSearch ? articleSearch.value.trim().toLowerCase() : '';
      const isUnfilteredAll = activeTaxFilter === 'all' && query === '';
      const limit = isUnfilteredAll && !articlesExpanded ? 9 : Infinity;

      let matchingTotal = 0;
      let shownCount = 0;

      taxCards.forEach(card => {
        const text = card.textContent || '';
        const matchesTopic = activeTaxFilter === 'all' || (topicRules[activeTaxFilter] && topicRules[activeTaxFilter].test(text));
        const matchesQuery = !query || text.toLowerCase().includes(query);

        if (matchesTopic && matchesQuery) {
          matchingTotal++;
          if (shownCount < limit) {
            card.style.display = '';
            shownCount++;
          } else {
            card.style.display = 'none';
          }
        } else {
          card.style.display = 'none';
        }
      });

      if (articleMatchCount) {
        articleMatchCount.textContent = `Showing ${shownCount} of ${matchingTotal} guides`;
      }
      const articlesEmptyState = document.getElementById('articlesEmptyState');
      if (articlesEmptyState) {
        articlesEmptyState.classList.toggle('hidden', matchingTotal > 0);
      }
      if (btnToggleAllArticles) {
        btnToggleAllArticles.style.display = isUnfilteredAll && matchingTotal > 9 ? '' : 'none';
        const label = btnToggleAllArticles.querySelector('span');
        if (label) {
          label.textContent = articlesExpanded
            ? 'Collapse to Top 9 Featured Guides'
            : `Expand All ${matchingTotal} Taxonomy Guides`;
        }
      }
    }

    const btnResetArticles = document.getElementById('btnResetArticles');
    if (btnResetArticles) {
      btnResetArticles.addEventListener('click', () => {
        if (articleSearch) articleSearch.value = '';
        const allBtn = document.querySelector('.taxonomy-filter-btn[data-tax-filter="all"]');
        if (allBtn) allBtn.click();
        else applyArticleFilters();
      });
    }

    taxFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        taxFilterBtns.forEach(b => {
          b.classList.remove('active', 'bg-gradient-to-r', 'from-cyan-500', 'to-blue-600', 'text-white', 'shadow-md', 'shadow-cyan-500/20');
          b.classList.add('bg-slate-900', 'text-slate-300', 'border-slate-800');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active', 'bg-gradient-to-r', 'from-cyan-500', 'to-blue-600', 'text-white', 'shadow-md', 'shadow-cyan-500/20');
        btn.classList.remove('bg-slate-900', 'text-slate-300', 'border-slate-800');
        btn.setAttribute('aria-pressed', 'true');

        activeTaxFilter = btn.getAttribute('data-tax-filter') || 'all';
        applyArticleFilters();
      });
    });

    if (articleSearch) {
      articleSearch.addEventListener('input', applyArticleFilters);
    }
    if (btnToggleAllArticles) {
      btnToggleAllArticles.addEventListener('click', () => {
        articlesExpanded = !articlesExpanded;
        applyArticleFilters();
      });
    }
    applyArticleFilters();
  }

  // =========================================================================
  // 7C. Smooth FAQ Accordion
  // =========================================================================
  document.querySelectorAll('.faq-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (!item) return;
      const willOpen = !item.classList.contains('is-open');
      item.classList.toggle('is-open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  });

  // =========================================================================
  // 8. Interactive Live Engineering Lab (5 Tabs + CI/CD Pipeline Gate)
  // =========================================================================
  const labTabs = [
    { btnId: 'btnTabPlaywright', panelId: 'panelPlaywright', title: 'saucedemo-e2e-suite :: pytest v9.1.1 (Python 3.11)' },
    { btnId: 'btnTabApi', panelId: 'panelApi', title: 'railway-api-assertions :: newman CLI v6.1 & Postman v12' },
    { btnId: 'btnTabJmeter', panelId: 'panelJmeter', title: 'concurrency-stress-test :: apache jmeter v5.6' },
    { btnId: 'btnTabJira', panelId: 'panelJira', title: 'stlc-defect-lifecycle :: jira software enterprise' },
    { btnId: 'btnTabComponent', panelId: 'panelComponent', title: 'component-isolation-gate :: SpringBootTest / Jest / RTL' }
  ];

  const terminalTitle = document.getElementById('terminalTitle');
  const activeTabClasses = ['active', 'bg-gradient-to-r', 'from-[#00FFF0]', 'to-[#02ABB5]', 'text-[#03232E]', 'shadow-md', 'shadow-cyan-500/25'];

  labTabs.forEach((tab, idx) => {
    const btn = document.getElementById(tab.btnId);
    const panel = document.getElementById(tab.panelId);

    if (panel) {
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.btnId);
    }

    if (btn && panel) {
      const activateTab = (moveFocus = false) => {
        labTabs.forEach(t => {
          const b = document.getElementById(t.btnId);
          const p = document.getElementById(t.panelId);
          if (b) {
            b.classList.remove(...activeTabClasses);
            b.classList.add('text-slate-400');
            b.setAttribute('aria-selected', 'false');
            b.setAttribute('tabindex', '-1');
          }
          if (p) {
            p.classList.add('hidden');
            p.classList.remove('lab-panel-enter');
          }
        });

        btn.classList.add(...activeTabClasses);
        btn.classList.remove('text-slate-400');
        btn.setAttribute('aria-selected', 'true');
        btn.setAttribute('tabindex', '0');
        panel.classList.remove('hidden');
        panel.classList.add('lab-panel-enter');
        if (moveFocus) btn.focus();

        if (terminalTitle) terminalTitle.textContent = tab.title;

        if (tab.btnId === 'btnTabJmeter') {
          renderJmeterChart();
        }
      };

      btn.addEventListener('click', () => activateTab(false));

      btn.addEventListener('keydown', (e) => {
        let nextIdx = null;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % labTabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + labTabs.length) % labTabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = labTabs.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          const targetBtn = document.getElementById(labTabs[nextIdx].btnId);
          if (targetBtn) {
            targetBtn.click();
            targetBtn.focus();
          }
        }
      });
    }
  });

  function setPipelineStageState(stageIdx, state) {
    const stageEl = document.getElementById(`pipeStage${stageIdx}`);
    if (!stageEl) return;
    stageEl.classList.remove('is-running', 'is-passed', 'is-failed');
    if (state) stageEl.classList.add(state);
    const icon = stageEl.querySelector('i');
    if (!icon) return;
    if (state === 'is-running') {
      icon.className = 'fa-solid fa-spinner fa-spin text-[9px]';
    } else if (state === 'is-failed') {
      icon.className = 'fa-solid fa-xmark text-[9px]';
    } else {
      icon.className = 'fa-solid fa-check text-[9px]';
    }
  }

  function animatePipelineSequence(failStage = null) {
    [1, 2, 3, 4, 5].forEach(idx => setPipelineStageState(idx, 'is-running'));
    [1, 2, 3, 4, 5].forEach((idx, pos) => {
      setTimeout(() => {
        if (failStage && idx === failStage) {
          setPipelineStageState(idx, 'is-failed');
        } else if (failStage && idx > failStage) {
          setPipelineStageState(idx, '');
        } else {
          setPipelineStageState(idx, 'is-passed');
        }
      }, 220 * (pos + 1));
    });
  }

  // -------------------------------------------------------------------------
  // 8A. Tab 1: Playwright Test Suite Simulator
  // -------------------------------------------------------------------------
  const btnRunTests = document.getElementById('btnRunTests');
  const btnRunTestsText = document.getElementById('btnRunTestsText');
  const testOutputLog = document.getElementById('testOutputLog');
  const testProgressBar = document.getElementById('testProgressBar');
  const testProgressPercent = document.getElementById('testProgressPercent');
  const testResultSummary = document.getElementById('testResultSummary');
  const testSuiteSelect = document.getElementById('testSuiteSelect');

  const suiteCatalog = {
    full: [
      { text: '$ pytest tests/ -v --browser=chromium --headless', color: 'text-slate-400 font-semibold' },
      { text: 'rootdir: D:\\Automation testing\\saucedemo-playwright, configfile: pytest.ini', color: 'text-slate-500' },
      { text: 'plugins: playwright-0.9.0, html-4.2.0, base-url-2.1.0', color: 'text-slate-500' },
      { text: 'collected 56 items across 10 test modules', color: 'text-cyan-300 font-bold' },
      { text: 'tests/test_auth.py::test_standard_user_successful_login PASSED [  12% ]', color: 'text-emerald-400' },
      { text: 'tests/test_auth.py::test_locked_out_user_banner_assert PASSED [  22% ]', color: 'text-emerald-400' },
      { text: 'tests/test_auth.py::test_empty_credentials_validation PASSED [  32% ]', color: 'text-emerald-400' },
      { text: 'tests/test_inventory.py::test_six_items_present_and_visible PASSED [  44% ]', color: 'text-emerald-400' },
      { text: 'tests/test_inventory.py::test_sort_price_low_to_high PASSED [  54% ]', color: 'text-emerald-400' },
      { text: 'tests/test_cart.py::test_badge_count_increment_on_add PASSED [  66% ]', color: 'text-emerald-400' },
      { text: 'tests/test_checkout.py::test_dynamic_tax_8_percent_exact_math PASSED [  78% ]', color: 'text-emerald-400' },
      { text: 'tests/test_checkout.py::test_complete_order_dispatch_message PASSED [  88% ]', color: 'text-emerald-400' },
      { text: 'tests/test_edge_cases.py::test_unauthenticated_cart_block PASSED [ 100% ]', color: 'text-emerald-400' },
      { text: '==================== 56 passed in 14.82s (100% Reliability) ====================', color: 'text-emerald-300 font-bold bg-emerald-950/40 p-1.5 rounded border border-emerald-800/60' }
    ],
    smoke: [
      { text: '$ pytest tests/ -m smoke --browser=chromium --headless', color: 'text-slate-400 font-semibold' },
      { text: 'collected 12 items matching "smoke"', color: 'text-cyan-300 font-bold' },
      { text: 'tests/test_auth.py::test_standard_user_smoke PASSED [ 25% ]', color: 'text-emerald-400' },
      { text: 'tests/test_inventory.py::test_catalog_smoke PASSED [ 50% ]', color: 'text-emerald-400' },
      { text: 'tests/test_cart.py::test_cart_flow_smoke PASSED [ 75% ]', color: 'text-emerald-400' },
      { text: 'tests/test_checkout.py::test_checkout_smoke PASSED [ 100% ]', color: 'text-emerald-400' },
      { text: '==================== 12 passed in 3.14s ====================', color: 'text-emerald-300 font-bold bg-emerald-950/40 p-1 rounded' }
    ],
    tax: [
      { text: '$ pytest tests/test_checkout.py -k "tax" -v', color: 'text-slate-400 font-semibold' },
      { text: 'collected 8 items matching "tax"', color: 'text-cyan-300 font-bold' },
      { text: 'tests/test_checkout.py::test_single_item_tax_calculation PASSED [ 25% ]', color: 'text-emerald-400' },
      { text: 'tests/test_checkout.py::test_multi_item_tax_calculation PASSED [ 50% ]', color: 'text-emerald-400' },
      { text: 'tests/test_checkout.py::test_high_value_tax_rounding PASSED [ 75% ]', color: 'text-emerald-400' },
      { text: 'tests/test_checkout.py::test_zero_item_boundary_assert PASSED [ 100% ]', color: 'text-emerald-400' },
      { text: '==================== 8 passed in 2.05s ====================', color: 'text-emerald-300 font-bold bg-emerald-950/40 p-1 rounded' }
    ]
  };

  let testRunningInterval = null;

  if (btnRunTests) {
    btnRunTests.addEventListener('click', () => {
      if (testRunningInterval) clearInterval(testRunningInterval);

      const suiteKey = testSuiteSelect ? testSuiteSelect.value : 'full';
      const steps = suiteCatalog[suiteKey] || suiteCatalog.full;
      animatePipelineSequence();

      btnRunTests.disabled = true;
      btnRunTestsText.textContent = 'Running Playwright...';
      btnRunTests.classList.add('opacity-50', 'cursor-not-allowed');
      testOutputLog.innerHTML = '';
      testProgressBar.style.width = '0%';
      if (testProgressPercent) testProgressPercent.textContent = '0%';
      testResultSummary.innerHTML = '<span class="text-amber-400"><i class="fa-solid fa-spinner fa-spin"></i> Executing browser workers in headless mode...</span>';

      let stepIdx = 0;
      testRunningInterval = setInterval(() => {
        if (stepIdx < steps.length) {
          const item = steps[stepIdx];
          const div = document.createElement('div');
          div.className = `test-pass-item ${item.color} leading-relaxed`;
          div.textContent = item.text;
          testOutputLog.appendChild(div);
          testOutputLog.scrollTop = testOutputLog.scrollHeight;

          const progress = Math.min(100, Math.round(((stepIdx + 1) / steps.length) * 100));
          testProgressBar.style.width = `${progress}%`;
          if (testProgressPercent) testProgressPercent.textContent = `${progress}%`;

          stepIdx++;
        } else {
          clearInterval(testRunningInterval);
          btnRunTests.disabled = false;
          btnRunTestsText.textContent = 'Re-Run Suite';
          btnRunTests.classList.remove('opacity-50', 'cursor-not-allowed');
          testResultSummary.innerHTML = '<span class="text-emerald-400 font-bold"><i class="fa-solid fa-circle-check"></i> All Tests Passed (0 Flaky / 0 Failed)</span>';
          showToast('Playwright suite execution finished with 100% pass rate!', 'fa-solid fa-circle-check text-emerald-400');
        }
      }, 150);
    });
  }

  // -------------------------------------------------------------------------
  // 8B. Tab 2: Postman API Inspector & Mock Assertions
  // -------------------------------------------------------------------------
  const apiEndpointSelect = document.getElementById('apiEndpointSelect');
  const apiMethodBadge = document.getElementById('apiMethodBadge');
  const apiEndpointUrl = document.getElementById('apiEndpointUrl');
  const btnSendApiRequest = document.getElementById('btnSendApiRequest');
  const apiResponseCode = document.getElementById('apiResponseCode');
  const apiResponseTime = document.getElementById('apiResponseTime');
  const apiResponseJson = document.getElementById('apiResponseJson');
  const apiAssertionsContainer = document.getElementById('apiAssertionsContainer');

  const apiMockEndpoints = {
    railway: {
      method: 'GET',
      badgeClass: 'bg-emerald-950 text-emerald-400 border-emerald-800',
      url: 'https://eticket.railway.gov.bd/api/v1/trains/search?from=Dhaka&to=Chittagong&date=2026-10-15',
      time: '38ms',
      assertions: [
        'Status code is 200 OK (38ms)',
        'Response Content-Type contains application/json',
        'Available seats > 0 for AC_B berth',
        'Train timetable schema conforms to IEEE spec'
      ],
      json: {
        status: "success",
        route: "Dhaka - Chittagong",
        query_date: "2026-10-15",
        trains_count: 2,
        trains: [
          { name: "Suborno Express", train_id: 702, departure: "07:00", arrival: "12:15", ac_seats: 42, fare_bdt: 950 },
          { name: "Mahanagar Provati", train_id: 704, departure: "07:45", arrival: "14:00", ac_seats: 18, fare_bdt: 775 }
        ],
        audit_note: "Verified by Tanzim Rahman with 225 IEEE 829 test cases"
      }
    },
    taxEngine: {
      method: 'POST',
      badgeClass: 'bg-cyan-950 text-cyan-400 border-cyan-800',
      url: 'https://api.saucedemo.com/v1/checkout/tax-engine',
      time: '45ms',
      assertions: [
        'Status code is 200 OK (45ms)',
        'Calculated tax exactly matches 8.00% rate',
        'Total sum = Subtotal ($39.98) + Tax ($3.20) = $43.18',
        'Zero cents rounding drift confirmed'
      ],
      json: {
        currency: "USD",
        items_subtotal: 39.98,
        tax_rate: 0.08,
        tax_amount: 3.20,
        order_total: 43.18,
        precision_check: "PASS (IEEE 754 Floating point safe)",
        verified_by: "Tanzim Rahman Automated Checkout Engine"
      }
    },
    auth: {
      method: 'POST',
      badgeClass: 'bg-purple-950 text-purple-400 border-purple-800',
      url: 'https://auth.koyjabo.com/oauth/token',
      time: '62ms',
      assertions: [
        'Status code is 200 OK (62ms)',
        'JWT token contains valid signature & exp header',
        'User roles include ["sqa_engineer", "qa_lead"]',
        'HTTPOnly secure cookie flag asserted'
      ],
      json: {
        token_type: "Bearer",
        expires_in: 86400,
        access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        user: {
          username: "tanzimsqa",
          role: "SQA Engineer",
          company: "Koy Jabo",
          status: "Active"
        }
      }
    }
  };

  function updateApiView(key) {
    const config = apiMockEndpoints[key] || apiMockEndpoints.railway;
    if (apiMethodBadge) {
      apiMethodBadge.textContent = config.method;
      apiMethodBadge.className = `px-2.5 py-1 rounded font-bold border text-[11px] ${config.badgeClass}`;
    }
    if (apiEndpointUrl) apiEndpointUrl.value = config.url;
    if (apiResponseCode) apiResponseCode.textContent = '200 OK';
    if (apiResponseTime) apiResponseTime.textContent = config.time;
    if (apiResponseJson) {
      apiResponseJson.textContent = JSON.stringify(config.json, null, 2);
    }
    if (apiAssertionsContainer) {
      apiAssertionsContainer.innerHTML = '';
      config.assertions.forEach(assertText => {
        const item = document.createElement('div');
        item.className = 'text-emerald-400 flex items-center gap-1.5';
        item.innerHTML = `<i class="fa-solid fa-check text-[11px]"></i> <span>${assertText}</span>`;
        apiAssertionsContainer.appendChild(item);
      });
    }
  }

  if (apiEndpointSelect) {
    apiEndpointSelect.addEventListener('change', (e) => {
      updateApiView(e.target.value);
    });
  }

  if (btnSendApiRequest) {
    btnSendApiRequest.addEventListener('click', () => {
      btnSendApiRequest.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-[10px]"></i> Asserting...';
      btnSendApiRequest.disabled = true;

      setTimeout(() => {
        const key = apiEndpointSelect ? apiEndpointSelect.value : 'railway';
        updateApiView(key);
        btnSendApiRequest.disabled = false;
        btnSendApiRequest.innerHTML = '<i class="fa-solid fa-check text-[10px] text-[#03232E]"></i> Passed (200 OK)';
        showToast('API Assertion Passed: 4/4 test criteria met!', 'fa-solid fa-network-wired text-emerald-400');
        setTimeout(() => {
          btnSendApiRequest.innerHTML = '<i class="fa-solid fa-paper-plane text-[10px]"></i> Send & Assert';
        }, 1500);
      }, 350);
    });
  }

  // -------------------------------------------------------------------------
  // 8C. Tab 3: JMeter Concurrency & Load Benchmark
  // -------------------------------------------------------------------------
  const sliderUsers = document.getElementById('sliderUsers');
  const valUsers = document.getElementById('valUsers');
  const valTps = document.getElementById('valTps');
  const valLatency = document.getElementById('valLatency');
  const valStability = document.getElementById('valStability');
  const jmeterBarContainer = document.getElementById('jmeterBarContainer');

  function renderJmeterChart() {
    if (!jmeterBarContainer) return;
    jmeterBarContainer.innerHTML = '';
    const users = parseInt(sliderUsers ? sliderUsers.value : 250);
    const barsCount = 28;

    for (let i = 0; i < barsCount; i++) {
      const bar = document.createElement('div');
      bar.className = 'jmeter-bar';
      
      const factor = Math.sin((i / (barsCount - 1)) * Math.PI);
      const randomNoise = (Math.random() * 0.12) - 0.06;
      let heightPercent = Math.max(12, Math.min(96, ((users / 1500) * 85 * (factor + 0.25)) + (randomNoise * 15)));

      if (users > 1000) {
        bar.classList.add('danger');
      } else if (users > 600) {
        bar.classList.add('warning');
      }

      bar.style.height = `${heightPercent}%`;
      jmeterBarContainer.appendChild(bar);
    }
  }

  if (sliderUsers) {
    sliderUsers.addEventListener('input', (e) => {
      const users = parseInt(e.target.value);
      if (valUsers) valUsers.textContent = `${users} Virtual Users`;
      
      const tps = Math.round(users * 2.15);
      if (valTps) valTps.textContent = `${tps} req/sec`;

      const latency = Math.round(35 + (users * 0.22) + ((users > 800) ? (users - 800) * 0.35 : 0));
      if (valLatency) {
        valLatency.textContent = `${latency} ms`;
        if (latency > 350) {
          valLatency.className = 'text-xl font-bold text-rose-400';
        } else if (latency > 180) {
          valLatency.className = 'text-xl font-bold text-amber-400';
        } else {
          valLatency.className = 'text-xl font-bold text-emerald-400';
        }
      }

      if (valStability) {
        if (users > 1000) {
          valStability.innerHTML = '<span class="text-rose-400"><i class="fa-solid fa-triangle-exclamation"></i> Heavy Load (95th percentile &gt; 350ms)</span>';
        } else if (users > 600) {
          valStability.innerHTML = '<span class="text-amber-400"><i class="fa-solid fa-gauge-high"></i> Sustained Peak (Safe Threshold)</span>';
        } else {
          valStability.innerHTML = '<span class="text-emerald-400"><i class="fa-solid fa-circle-check"></i> Optimal SLA Response Time</span>';
        }
      }

      renderJmeterChart();
    });
    renderJmeterChart();
  }

  // -------------------------------------------------------------------------
  // 8D. Tab 4: Jira Bug Defect Lifecycle Viewer
  // -------------------------------------------------------------------------
  const jiraTicketSelect = document.getElementById('jiraTicketSelect');
  const jiraBugId = document.getElementById('jiraBugId');
  const jiraBugTitle = document.getElementById('jiraBugTitle');
  const jiraBugSeverity = document.getElementById('jiraBugSeverity');
  const jiraBugPriority = document.getElementById('jiraBugPriority');
  const jiraBugEnvironment = document.getElementById('jiraBugEnvironment');
  const jiraStepsList = document.getElementById('jiraStepsList');
  const jiraExpected = document.getElementById('jiraExpected');
  const jiraActual = document.getElementById('jiraActual');

  const jiraTicketsData = {
    railway: {
      id: "RAIL-104",
      title: "Passenger Berth Race Condition during Simultaneous Seat Locking",
      severity: "High (Severity 1)",
      severityClass: "bg-rose-500/10 text-rose-400 border-rose-500/20",
      priority: "P1 - Blocker",
      env: "Production & Staging · Chrome 129 / Windows 11 · Latency 45ms",
      steps: [
        "1. Open Bangladesh Railway e-Ticketing Portal (eticket.railway.gov.bd).",
        "2. Search Dhaka to Chittagong with two concurrent authenticated user sessions.",
        "3. Simultaneously select the last remaining AC_B seat (Seat #18) in coach 'GA'.",
        "4. Click 'Purchase Ticket' within < 200ms delta from both browser sessions."
      ],
      expected: "Backend distributed lock triggers 409 Conflict with clear UI toast: 'Seat is currently reserved by another passenger. Please select another seat.'",
      actual: "Both sessions receive 200 OK and proceed to checkout, resulting in duplicate payment authorization for a single seat inventory entry."
    },
    sauce: {
      id: "SAUCE-082",
      title: "Dynamic 8% Tax Rounding Drift for High-Value Multi-Cart Items",
      severity: "Medium (Severity 2)",
      severityClass: "bg-amber-500/10 text-amber-400 border-amber-500/20",
      priority: "P2 - Major",
      env: "SauceDemo Staging · Python Playwright Automated Runner · Pytest v9.1",
      steps: [
        "1. Authenticate with standard_user credentials.",
        "2. Add 'Sauce Labs Fleece Jacket' ($49.99) and 'Sauce Labs Backpack' ($29.99) to cart.",
        "3. Proceed to Checkout Step Two (Overview Page).",
        "4. Inspect Item total ($79.98) and Tax calculation ($6.40)."
      ],
      expected: "Tax formula Math.round(79.98 * 0.08 * 100) / 100 strictly outputs $6.40, totaling $86.38.",
      actual: "Passed in Playwright automated assertion: verified zero floating point precision drift."
    },
    auth: {
      id: "AUTH-019",
      title: "Unauthenticated Cart Checkout Route Bypass via Direct URL Navigation",
      severity: "Critical (Security Audit)",
      severityClass: "bg-rose-500/20 text-rose-300 border-rose-500/40",
      priority: "P0 - Critical",
      env: "Koy Jabo Staging API & Frontend Web Client",
      steps: [
        "1. Launch browser in Incognito mode with zero stored localStorage or cookies.",
        "2. Navigate directly to https://app.target.com/checkout-step-one.html.",
        "3. Observe route guard redirection logic."
      ],
      expected: "Middleware immediately redirects to /login.html?redirect=checkout and flushes state.",
      actual: "Intercepted in manual STLC audit: Redirection properly verified by Tanzim's automation suite."
    }
  };

  function updateJiraTicket(key) {
    const data = jiraTicketsData[key] || jiraTicketsData.railway;
    if (jiraBugId) jiraBugId.textContent = data.id;
    if (jiraBugTitle) jiraBugTitle.textContent = data.title;
    if (jiraBugSeverity) {
      jiraBugSeverity.textContent = data.severity;
      jiraBugSeverity.className = `px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold border ${data.severityClass}`;
    }
    if (jiraBugPriority) jiraBugPriority.textContent = data.priority;
    if (jiraBugEnvironment) jiraBugEnvironment.textContent = data.env;
    if (jiraStepsList) {
      jiraStepsList.innerHTML = '';
      data.steps.forEach(step => {
        const li = document.createElement('li');
        li.textContent = step;
        jiraStepsList.appendChild(li);
      });
    }
    if (jiraExpected) jiraExpected.textContent = data.expected;
    if (jiraActual) jiraActual.textContent = data.actual;
  }

  if (jiraTicketSelect) {
    jiraTicketSelect.addEventListener('change', (e) => {
      updateJiraTicket(e.target.value);
    });
  }

  // -------------------------------------------------------------------------
  // 8E. Tab 5: Automated Component Testing & In-Memory Isolation Gate
  // -------------------------------------------------------------------------
  const compStackSelect = document.getElementById('compStackSelect');
  const compFaultSelect = document.getElementById('compFaultSelect');
  const btnRunComponentGate = document.getElementById('btnRunComponentGate');
  const compModuleTitle = document.getElementById('compModuleTitle');
  const compModuleMeta = document.getElementById('compModuleMeta');
  const compMockList = document.getElementById('compMockList');
  const compGateVerdict = document.getElementById('compGateVerdict');
  const compGateSub = document.getElementById('compGateSub');
  const compTraceLog = document.getElementById('compTraceLog');

  const componentScenarios = {
    spring: {
      title: 'CheckoutController + TaxService',
      meta: 'Real DI wiring, DTO serialization & Bean Validation',
      mocks: ['Mockito: PaymentGatewayClient', 'In-Memory: H2 Ledger Repository'],
      healthyLogs: [
        { text: '$ mvn test -Dtest=CheckoutComponentTest # In-memory SpringBootTest context', cls: 'text-cyan-300' },
        { text: '[MOCK] PaymentGatewayClient stubbed via Mockito (0ms network overhead)', cls: 'text-slate-400' },
        { text: 'PASSED shouldCalculate8PercentTaxAndEmitOrderReceipt (11ms)', cls: 'text-emerald-400' },
        { text: 'PASSED shouldRejectInvalidCouponCodeWith400ValidationError (7ms)', cls: 'text-emerald-400' }
      ],
      faultLogs: [
        { text: '$ mvn test -Dtest=CheckoutComponentTest # Fault Injection: 503 Timeout', cls: 'text-cyan-300' },
        { text: '[FAULT] PaymentGatewayClient mock returning HTTP 503 Service Unavailable', cls: 'text-amber-300' },
        { text: 'CAUGHT BOUNDARY DEFECT: CircuitBreaker fallback returned 500 instead of 503 Retry-After (14ms)', cls: 'text-rose-400 font-bold' },
        { text: 'BLOCKED MERGE: Defect isolated in-memory before staging deployment.', cls: 'text-rose-300' }
      ],
      healthyTime: '18ms',
      faultTime: '14ms'
    },
    jest: {
      title: 'SessionTokenService + RetryQueue',
      meta: 'Async promise resolution, backoff timers & state stores',
      mocks: ['jest.mock: Auth0 OAuth Client', 'Fake Timers: jest.useFakeTimers()'],
      healthyLogs: [
        { text: '$ npx jest src/services/__tests__/session.component.test.ts', cls: 'text-cyan-300' },
        { text: '[MOCK] Auth0 client isolated via jest.mock; fake timers armed', cls: 'text-slate-400' },
        { text: 'PASS shouldRefreshExpiringJwtWithoutDuplicateRequests (9ms)', cls: 'text-emerald-400' },
        { text: 'PASS shouldFlushQueuedMutationsInFifoOrder (6ms)', cls: 'text-emerald-400' }
      ],
      faultLogs: [
        { text: '$ npx jest src/services/__tests__/session.component.test.ts # Fault: 503', cls: 'text-cyan-300' },
        { text: '[FAULT] Mocked Auth0 refresh endpoint throwing 503 Gateway Timeout', cls: 'text-amber-300' },
        { text: 'CAUGHT BOUNDARY DEFECT: Token mutex failed to unlock after 3rd retry (12ms)', cls: 'text-rose-400 font-bold' },
        { text: 'BLOCKED MERGE: Prevented production infinite spin-loop in milliseconds.', cls: 'text-rose-300' }
      ],
      healthyTime: '15ms',
      faultTime: '12ms'
    },
    rtl: {
      title: '<SeatCheckoutForm /> Component Tree',
      meta: 'Accessible DOM queries (getByRole), userEvent & state transitions',
      mocks: ['MSW Handler: POST /api/v1/seats/lock', 'Virtual DOM: jsdom Isolated Env'],
      healthyLogs: [
        { text: '$ npx vitest run SeatCheckoutForm.test.tsx', cls: 'text-cyan-300' },
        { text: '[MOCK] MSW intercepting POST /api/v1/seats/lock in-memory', cls: 'text-slate-400' },
        { text: 'PASS renders total fare and disables duplicate submit on click (21ms)', cls: 'text-emerald-400' },
        { text: 'PASS announces accessible validation errors via aria-live (14ms)', cls: 'text-emerald-400' }
      ],
      faultLogs: [
        { text: '$ npx vitest run SeatCheckoutForm.test.tsx # Fault: 503 Timeout', cls: 'text-cyan-300' },
        { text: '[FAULT] MSW returning 503 on POST /api/v1/seats/lock', cls: 'text-amber-300' },
        { text: 'CAUGHT BOUNDARY DEFECT: Submit spinner stayed locked; retry button unreachable (19ms)', cls: 'text-rose-400 font-bold' },
        { text: 'BLOCKED MERGE: UI resilience regression caught locally in jsdom.', cls: 'text-rose-300' }
      ],
      healthyTime: '35ms',
      faultTime: '19ms'
    }
  };

  function runComponentSimulation() {
    const stackKey = compStackSelect ? compStackSelect.value : 'spring';
    const isFault = compFaultSelect && compFaultSelect.value === 'timeout';
    const cfg = componentScenarios[stackKey] || componentScenarios.spring;

    if (compModuleTitle) compModuleTitle.textContent = cfg.title;
    if (compModuleMeta) compModuleMeta.textContent = cfg.meta;
    if (compMockList) {
      compMockList.innerHTML = cfg.mocks.map(m => {
        const parts = m.split(':');
        return `<div><span class="text-amber-300">${parts[0]}:</span>${parts.slice(1).join(':')}</div>`;
      }).join('');
    }
    if (compGateVerdict) {
      if (isFault) {
        compGateVerdict.textContent = `CAUGHT · ${cfg.faultTime}`;
        compGateVerdict.className = 'text-xl font-extrabold text-rose-400';
      } else {
        compGateVerdict.textContent = `PASS · ${cfg.healthyTime}`;
        compGateVerdict.className = 'text-xl font-extrabold text-emerald-400';
      }
    }
    if (compGateSub) {
      compGateSub.textContent = isFault
        ? 'Mock fault trapped at component boundary'
        : 'Zero live network or DB calls';
    }
    if (compTraceLog) {
      compTraceLog.innerHTML = '';
      const lines = isFault ? cfg.faultLogs : cfg.healthyLogs;
      lines.forEach(item => {
        const line = document.createElement('div');
        line.className = `test-pass-item ${item.cls}`;
        line.textContent = item.text;
        compTraceLog.appendChild(line);
      });
    }
    animatePipelineSequence(isFault ? 2 : null);
    showToast(
      isFault ? 'Component Gate caught mocked 503 boundary defect!' : 'In-memory Component Gate passed with 0ms network overhead!',
      isFault ? 'fa-solid fa-shield-halved text-rose-400' : 'fa-solid fa-cubes text-emerald-400'
    );
  }

  if (btnRunComponentGate) {
    btnRunComponentGate.addEventListener('click', runComponentSimulation);
  }
  if (compStackSelect) {
    compStackSelect.addEventListener('change', runComponentSimulation);
  }
  if (compFaultSelect) {
    compFaultSelect.addEventListener('change', runComponentSimulation);
  }

  // =========================================================================
  // 9. Contact Message Form
  // =========================================================================
  const contactForm = document.getElementById('contactForm');
  const contactFeedback = document.getElementById('contactFeedback');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('senderName').value;
      const email = document.getElementById('senderEmail').value;
      const msg = document.getElementById('senderMsg').value;

      const mailtoUrl = `mailto:tanzimsqa@gmail.com?subject=SQA Opportunity from ${encodeURIComponent(name)}&body=${encodeURIComponent(msg + "\n\nFrom: " + name + "\nEmail: " + email)}`;

      if (contactFeedback) {
        contactFeedback.innerHTML = `✓ Thank you, ${name}! Launching your email client... (Or message directly on WhatsApp: <a href="https://wa.me/8801992321575" target="_blank" class="underline text-cyan-300 font-semibold">+880 1992-321575</a>)`;
        contactFeedback.classList.remove('hidden');
      }

      showToast(`Thank you, ${name}! Redirecting to email...`, 'fa-solid fa-paper-plane text-cyan-400');

      setTimeout(() => {
        window.location.href = mailtoUrl;
      }, 700);
    });
  }

  // =========================================================================
  // 10. Interactive Spotlight Card Cursor Tracking + Subtle 3D Tilt
  // =========================================================================
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const spotlightCards = document.querySelectorAll('.spotlight-card');
  spotlightCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);

      if (!prefersReducedMotion && finePointer && rect.width < 680 && rect.height < 680) {
        const nx = (x / rect.width) - 0.5;
        const ny = (y / rect.height) - 0.5;
        card.setAttribute('data-tilt-active', 'true');
        card.style.setProperty('--tilt-x', `${(-ny * 5.5).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(nx * 5.5).toFixed(2)}deg`);
      }
    });

    card.addEventListener('mouseleave', () => {
      card.removeAttribute('data-tilt-active');
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });

  // =========================================================================
  // 11. Scroll Reveal Observer (Safe, non-blocking, zero-threshold)
  // =========================================================================
  const revealElements = document.querySelectorAll('.reveal-init');
  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visible');
          entry.target.classList.remove('reveal-pending');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0,
      rootMargin: '120px 0px 60px 0px'
    });

    revealElements.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight + 80) {
        el.classList.add('reveal-pending');
      } else {
        el.classList.add('reveal-visible');
      }
      revealObserver.observe(el);
    });

    // Fallback: ensure all elements are visible on scroll or after 600ms
    const revealAll = () => {
      revealElements.forEach(el => {
        el.classList.add('reveal-visible');
        el.classList.remove('reveal-pending');
      });
    };
    window.addEventListener('scroll', () => {
      revealElements.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 120) {
          el.classList.add('reveal-visible');
          el.classList.remove('reveal-pending');
        }
      });
    }, { passive: true });
    setTimeout(revealAll, 600);
  }

  // =========================================================================
  // 12. Live ParrotOS UTC Clock & Lab Copy Actions
  // =========================================================================
  const labUtcClock = document.getElementById('labUtcClock');
  function updateLabClock() {
    if (!labUtcClock) return;
    const now = new Date();
    const hh = String(now.getUTCHours()).padStart(2, '0');
    const mm = String(now.getUTCMinutes()).padStart(2, '0');
    const ss = String(now.getUTCSeconds()).padStart(2, '0');
    labUtcClock.textContent = `${hh}:${mm}:${ss} UTC`;
  }
  if (labUtcClock) {
    updateLabClock();
    setInterval(updateLabClock, 1000);
  }

  const btnCopyLabLog = document.getElementById('btnCopyLabLog');
  if (btnCopyLabLog && testOutputLog) {
    btnCopyLabLog.addEventListener('click', () => {
      const text = testOutputLog.innerText.trim();
      navigator.clipboard.writeText(text).then(() => {
        showToast('Pytest terminal log copied to clipboard!', 'fa-solid fa-terminal text-cyan-400');
      }).catch(() => {
        showToast('Unable to copy terminal output', 'fa-solid fa-triangle-exclamation text-amber-400');
      });
    });
  }

  const btnCopyApiJson = document.getElementById('btnCopyApiJson');
  if (btnCopyApiJson && apiResponseJson) {
    btnCopyApiJson.addEventListener('click', () => {
      const jsonText = apiResponseJson.textContent.trim();
      navigator.clipboard.writeText(jsonText).then(() => {
        showToast('API JSON payload copied to clipboard!', 'fa-solid fa-code text-emerald-400');
      }).catch(() => {
        showToast('Unable to copy JSON payload', 'fa-solid fa-triangle-exclamation text-amber-400');
      });
    });
  }

  // =========================================================================
  // 13. Animated Telemetry Metric Counters
  // =========================================================================
  const counterNodes = document.querySelectorAll('[data-count-target]');
  if (!prefersReducedMotion && 'IntersectionObserver' in window && counterNodes.length > 0) {
    const countObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        obs.unobserve(el);

        const target = parseFloat(el.getAttribute('data-count-target') || '0');
        const decimals = parseInt(el.getAttribute('data-count-decimals') || '0', 10);
        const prefix = el.getAttribute('data-count-prefix') || '';
        const suffix = el.getAttribute('data-count-suffix') || '';
        const duration = 900;
        const startTime = performance.now();

        function tick(now) {
          const progress = Math.max(0, Math.min(1, (now - startTime) / duration));
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = (target * eased).toFixed(decimals);
          el.textContent = `${prefix}${current}${suffix}`;
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
          }
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.25 });

    counterNodes.forEach(node => countObserver.observe(node));
  }

  // =========================================================================
  // 14. Ambient Interactive Telemetry Constellation Canvas
  // =========================================================================
  const canvas = document.getElementById('heroTelemetryCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let width = 0;
      let height = 0;
      const pointer = { x: -9999, y: -9999 };
      const nodes = [];

      const stars = [];
      let timeTick = 0;

      function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const targetCount = width < 640 ? 18 : 36;
        nodes.length = 0;
        for (let i = 0; i < targetCount; i++) {
          nodes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.34,
            vy: (Math.random() - 0.5) * 0.34,
            r: 1.2 + Math.random() * 1.4,
            emerald: i % 3 === 0
          });
        }

        const starCount = width < 640 ? 28 : 55;
        stars.length = 0;
        for (let i = 0; i < starCount; i++) {
          stars.push({
            x: Math.random() * width,
            y: Math.random() * height,
            r: 0.55 + Math.random() * 1.1,
            phase: Math.random() * Math.PI * 2,
            speed: 0.015 + Math.random() * 0.025
          });
        }
      }

      resizeCanvas();
      window.addEventListener('resize', resizeCanvas, { passive: true });
      window.addEventListener('mousemove', (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }, { passive: true });

      let canvasRafId = null;

      function drawTelemetryMesh() {
        if (document.hidden) {
          canvasRafId = null;
          return;
        }
        timeTick += 0.012;
        ctx.clearRect(0, 0, width, height);
        const linkDist = width < 640 ? 115 : 155;
        const linkDistSq = linkDist * linkDist;
          const accent = document.documentElement.getAttribute('data-accent') || 'cyan';
          const palette = accent === 'emerald'
            ? { a: '52, 211, 153', b: '20, 184, 166', c: '34, 211, 238' }
            : accent === 'indigo'
              ? { a: '167, 139, 250', b: '129, 140, 248', c: '244, 114, 182' }
              : accent === 'amber'
                ? { a: '251, 191, 36', b: '251, 113, 133', c: '56, 189, 248' }
                : { a: '34, 211, 238', b: '52, 211, 153', c: '129, 140, 248' };

          // Layer 1: Twinkling Deep-Space Micro-Stars
          for (let s = 0; s < stars.length; s++) {
            const st = stars[s];
            st.phase += st.speed;
            const twinkle = 0.22 + (Math.sin(st.phase) + 1) * 0.28;
            ctx.beginPath();
            ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(226, 232, 240, ${twinkle.toFixed(2)})`;
            ctx.fill();
          }

          // Layer 2: Flowing Silk Aurora Ribbons
          const ribbons = [
            { yFrac: 0.24, amp: 34, freq: 0.0026, speed: 0.7, rgb: palette.a, alpha: 0.075 },
            { yFrac: 0.38, amp: 42, freq: 0.0021, speed: -0.55, rgb: palette.c, alpha: 0.06 },
            { yFrac: 0.56, amp: 28, freq: 0.0031, speed: 0.45, rgb: palette.b, alpha: 0.05 }
          ];
          for (let r = 0; r < ribbons.length; r++) {
            const rb = ribbons[r];
            const baseY = height * rb.yFrac;
            const grad = ctx.createLinearGradient(0, baseY - 60, width, baseY + 60);
            grad.addColorStop(0, `rgba(${rb.rgb}, 0)`);
            grad.addColorStop(0.28, `rgba(${rb.rgb}, ${rb.alpha})`);
            grad.addColorStop(0.72, `rgba(${palette.b}, ${(rb.alpha * 0.85).toFixed(3)})`);
            grad.addColorStop(1, `rgba(${rb.rgb}, 0)`);
            ctx.beginPath();
            ctx.moveTo(0, baseY);
            for (let x = 0; x <= width; x += 28) {
              const cursorPull = pointer.x > 0 ? Math.exp(-Math.pow((x - pointer.x) / 260, 2)) * ((pointer.y - baseY) * 0.08) : 0;
              const y = baseY + Math.sin(x * rb.freq + timeTick * rb.speed + r) * rb.amp + Math.cos(x * rb.freq * 0.6 - timeTick * 0.4) * 14 + cursorPull;
              ctx.lineTo(x, y);
            }
            ctx.lineWidth = 44;
            ctx.strokeStyle = grad;
            ctx.lineCap = 'round';
            ctx.stroke();
          }

          // Subtle ambient pointer illumination halo
          if (pointer.x > 0 && pointer.y > 0) {
            const halo = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 240);
            halo.addColorStop(0, `rgba(${palette.a}, 0.09)`);
            halo.addColorStop(0.55, `rgba(${palette.c}, 0.035)`);
            halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = halo;
            ctx.fillRect(Math.max(0, pointer.x - 240), Math.max(0, pointer.y - 240), 480, 480);
          }

          // Layer 3: Interactive Telemetry Constellation Nodes
          for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];
            a.x += a.vx;
            a.y += a.vy;
            if (a.x < 0 || a.x > width) a.vx *= -1;
            if (a.y < 0 || a.y > height) a.vy *= -1;

            const dxp = pointer.x - a.x;
            const dyp = pointer.y - a.y;
            const distP = Math.hypot(dxp, dyp);
            if (distP < 190 && distP > 1) {
              a.x += (dxp / distP) * 0.28;
              a.y += (dyp / distP) * 0.28;
            }

            const nodeRgb = i % 3 === 0 ? palette.b : (i % 5 === 0 ? palette.c : palette.a);
            const nearCursor = distP < 170 ? 0.92 : 0.62;
            ctx.beginPath();
            ctx.arc(a.x, a.y, distP < 150 ? a.r * 1.45 : a.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${nodeRgb}, ${nearCursor})`;
            ctx.fill();

            if (distP < 120) {
              ctx.beginPath();
              ctx.arc(a.x, a.y, a.r * 3.8, 0, Math.PI * 2);
              ctx.strokeStyle = `rgba(${nodeRgb}, ${(1 - distP / 120) * 0.28})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }

            for (let j = i + 1; j < nodes.length; j++) {
              const b = nodes[j];
              const dx = a.x - b.x;
              const dy = a.y - b.y;
              const dSq = dx * dx + dy * dy;
              if (dSq < linkDistSq) {
                const d = Math.sqrt(dSq);
                const boost = (distP < 180) ? 1.55 : 1;
                const alpha = Math.min(0.34, (1 - d / linkDist) * 0.2 * boost);
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = `rgba(${nodeRgb}, ${alpha.toFixed(3)})`;
                ctx.lineWidth = distP < 160 ? 1.1 : 0.85;
                ctx.stroke();
              }
            }
          }
        canvasRafId = requestAnimationFrame(drawTelemetryMesh);
      }

      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && canvasRafId === null) {
          canvasRafId = requestAnimationFrame(drawTelemetryMesh);
        }
      });

      canvasRafId = requestAnimationFrame(drawTelemetryMesh);
    }
  }

  // =========================================================================
  // 15. Quick Command Palette (Ctrl+K / Cmd+K)
  // =========================================================================
  const cmdPalette = document.getElementById('commandPalette');
  const cmdInput = document.getElementById('cmdPaletteInput');
  const cmdList = document.getElementById('cmdPaletteList');
  const openCmdBtn = document.getElementById('openCmdPaletteBtn');
  const closeCmdBtn = document.getElementById('closeCmdPaletteBtn');

  if (cmdPalette && cmdInput && cmdList) {
    const commandActions = [
      { label: 'Run Playwright E2E Runner (Live Lab)', group: 'Live Lab', icon: 'fa-solid fa-play text-emerald-400', shortcut: 'Lab #1', run: () => { document.getElementById('interactive-lab')?.scrollIntoView({ behavior: 'smooth' }); document.getElementById('btnTabPlaywright')?.click(); document.getElementById('btnRunTests')?.click(); } },
      { label: 'Inspect Postman REST API Assertions', group: 'Live Lab', icon: 'fa-solid fa-network-wired text-cyan-400', shortcut: 'Lab #2', run: () => { document.getElementById('interactive-lab')?.scrollIntoView({ behavior: 'smooth' }); document.getElementById('btnTabApi')?.click(); } },
      { label: 'Open JMeter Load & Stress Benchmark', group: 'Live Lab', icon: 'fa-solid fa-gauge-high text-purple-400', shortcut: 'Lab #3', run: () => { document.getElementById('interactive-lab')?.scrollIntoView({ behavior: 'smooth' }); document.getElementById('btnTabJmeter')?.click(); } },
      { label: 'Inspect Jira Defect Lifecycle (RAIL-104)', group: 'Live Lab', icon: 'fa-solid fa-bug text-rose-400', shortcut: 'Lab #4', run: () => { document.getElementById('interactive-lab')?.scrollIntoView({ behavior: 'smooth' }); document.getElementById('btnTabJira')?.click(); } },
      { label: 'Run Automated Component & CI Gate', group: 'Live Lab', icon: 'fa-solid fa-cubes text-[#00FFF0]', shortcut: 'Lab #5', run: () => { document.getElementById('interactive-lab')?.scrollIntoView({ behavior: 'smooth' }); document.getElementById('btnTabComponent')?.click(); runComponentSimulation(); } },
      { label: 'Jump to Technical Expertise & Toolchain', group: 'Navigate', icon: 'fa-solid fa-microchip text-cyan-400', shortcut: '#expertise', run: () => document.getElementById('expertise')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Jump to Featured Frameworks & Projects', group: 'Navigate', icon: 'fa-solid fa-cubes text-indigo-400', shortcut: '#projects', run: () => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Jump to Verified Deliverables & Workbooks', group: 'Navigate', icon: 'fa-brands fa-google-drive text-emerald-400', shortcut: '#deliverables', run: () => document.getElementById('deliverables')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Jump to Certifications (27 Badges)', group: 'Navigate', icon: 'fa-solid fa-award text-purple-400', shortcut: '#credentials', run: () => document.getElementById('credentials')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Jump to Experience & Education', group: 'Navigate', icon: 'fa-solid fa-briefcase text-amber-400', shortcut: '#experience', run: () => document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Jump to SQA Articles & Publications', group: 'Navigate', icon: 'fa-brands fa-linkedin text-blue-400', shortcut: '#articles', run: () => document.getElementById('articles')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Jump to Official Verified Accounts', group: 'Navigate', icon: 'fa-solid fa-shield-halved text-cyan-400', shortcut: '#official-accounts', run: () => document.getElementById('official-accounts')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Copy Email (tanzimsqa@gmail.com)', group: 'Action', icon: 'fa-regular fa-copy text-emerald-400', shortcut: 'Copy', run: () => document.querySelector('.copy-email-btn')?.click() },
      { label: 'Open GitHub Profile (@TanzimSQA)', group: 'External', icon: 'fa-brands fa-github text-white', shortcut: 'New Tab', run: () => window.open('https://github.com/TanzimSQA', '_blank', 'noopener,noreferrer') },
      { label: 'Open LinkedIn Profile (/in/tanzimsqa)', group: 'External', icon: 'fa-brands fa-linkedin text-blue-400', shortcut: 'New Tab', run: () => window.open('https://www.linkedin.com/in/tanzimsqa/', '_blank', 'noopener,noreferrer') },
      { label: 'Jump to Contact & Quick Inquiries', group: 'Action', icon: 'fa-solid fa-paper-plane text-cyan-400', shortcut: '#contact', run: () => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }) }
    ];

    let filteredActions = commandActions.slice();
    let selectedIndex = 0;

    function renderCommands() {
      cmdList.innerHTML = '';
      if (filteredActions.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'px-4 py-6 text-center text-slate-500 font-mono text-xs';
        empty.textContent = 'No matching commands found.';
        cmdList.appendChild(empty);
        return;
      }

      filteredActions.forEach((cmd, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', idx === selectedIndex ? 'true' : 'false');
        btn.className = `cmd-item ${idx === selectedIndex ? 'selected' : ''}`;
        btn.innerHTML = `
          <span class="flex items-center gap-3 min-w-0">
            <i class="${cmd.icon} w-4 text-center shrink-0"></i>
            <span class="truncate font-medium">${cmd.label}</span>
          </span>
          <span class="flex items-center gap-2 shrink-0">
            <span class="text-[10px] font-mono text-slate-500 uppercase">${cmd.group}</span>
            <span class="cmd-kbd">${cmd.shortcut}</span>
          </span>
        `;
        btn.addEventListener('click', () => {
          closePalette();
          cmd.run();
        });
        cmdList.appendChild(btn);
      });
    }

    function openPalette() {
      cmdPalette.classList.add('open');
      cmdPalette.setAttribute('aria-hidden', 'false');
      cmdInput.value = '';
      filteredActions = commandActions.slice();
      selectedIndex = 0;
      renderCommands();
      setTimeout(() => cmdInput.focus(), 40);
    }

    function closePalette() {
      cmdPalette.classList.remove('open');
      cmdPalette.setAttribute('aria-hidden', 'true');
    }

    if (openCmdBtn) openCmdBtn.addEventListener('click', openPalette);
    if (closeCmdBtn) closeCmdBtn.addEventListener('click', closePalette);
    cmdPalette.addEventListener('click', (e) => {
      if (e.target === cmdPalette) closePalette();
    });

    cmdInput.addEventListener('input', () => {
      const q = cmdInput.value.trim().toLowerCase();
      filteredActions = commandActions.filter(
        c => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
      );
      selectedIndex = 0;
      renderCommands();
    });

    cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filteredActions.length > 0) {
          selectedIndex = (selectedIndex + 1) % filteredActions.length;
          renderCommands();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filteredActions.length > 0) {
          selectedIndex = (selectedIndex - 1 + filteredActions.length) % filteredActions.length;
          renderCommands();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const chosen = filteredActions[selectedIndex];
        if (chosen) {
          closePalette();
          chosen.run();
        }
      } else if (e.key === 'Escape') {
        closePalette();
      }
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (cmdPalette.classList.contains('open')) {
          closePalette();
        } else {
          openPalette();
        }
      } else if (e.key === 'Escape' && cmdPalette.classList.contains('open')) {
        closePalette();
      }
    });
  }

  // =========================================================================
  // 16. Auto-close mobile drawer menu on desktop/laptop resize
  // =========================================================================
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024 && mobileMenu && !mobileMenu.classList.contains('hidden')) {
      mobileMenu.classList.add('hidden');
      if (mobileMenuBtn) {
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        const icon = mobileMenuBtn.querySelector('i');
        if (icon) {
          icon.classList.remove('fa-xmark');
          icon.classList.add('fa-bars');
        }
      }
    }
  });

  // =========================================================================
  // 17. Credential Quick-View Inspector Modal
  // =========================================================================
  const certPreviewModal = document.getElementById('certPreviewModal');
  const closeCertModalBtn = document.getElementById('closeCertModalBtn');
  if (certPreviewModal && certCards.length > 0) {
    const certModalIssuer = document.getElementById('certModalIssuer');
    const certModalTitle = document.getElementById('certModalTitle');
    const certModalMeta = document.getElementById('certModalMeta');
    const certModalDesc = document.getElementById('certModalDesc');
    const certModalTags = document.getElementById('certModalTags');
    const certModalActions = document.getElementById('certModalActions');

    function closeCertModal() {
      certPreviewModal.classList.remove('open');
      certPreviewModal.setAttribute('aria-hidden', 'true');
    }

    function openCertModal(card) {
      const issuerEl = card.querySelector('.uppercase');
      const titleEl = card.querySelector('h3');
      const metaEl = card.querySelector('p.text-\\[11px\\]');
      const descEl = card.querySelector('p.text-xs');
      const tagEls = Array.from(card.querySelectorAll('span.px-2'));
      const linkEls = Array.from(card.querySelectorAll('a[href]'));

      if (certModalIssuer) certModalIssuer.textContent = issuerEl ? issuerEl.textContent.trim() : 'Verified Credential';
      if (certModalTitle) certModalTitle.textContent = titleEl ? titleEl.textContent.trim() : '';
      if (certModalMeta) certModalMeta.textContent = metaEl ? metaEl.textContent.replace(/\s+/g, ' ').trim() : '';
      if (certModalDesc) certModalDesc.textContent = descEl ? descEl.textContent.trim() : '';

      if (certModalTags) {
        certModalTags.innerHTML = '';
        tagEls.forEach(tag => {
          const pill = document.createElement('span');
          pill.className = 'px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/25';
          pill.textContent = tag.textContent.trim();
          certModalTags.appendChild(pill);
        });
      }

      if (certModalActions) {
        certModalActions.innerHTML = '';
        linkEls.forEach((lnk, idx) => {
          const a = document.createElement('a');
          a.href = lnk.href;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.className = idx === 0
            ? 'btn-shimmer inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-[#03232E] bg-gradient-to-r from-[#00FFF0] to-[#05D69E]'
            : 'parrot-btn-outline inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold';
          a.innerHTML = lnk.innerHTML;
          certModalActions.appendChild(a);
        });
      }

      certPreviewModal.classList.add('open');
      certPreviewModal.setAttribute('aria-hidden', 'false');
    }

    certCards.forEach(card => {
      card.style.cursor = 'pointer';
      card.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) return;
        openCertModal(card);
      });
    });

    if (closeCertModalBtn) closeCertModalBtn.addEventListener('click', closeCertModal);
    certPreviewModal.addEventListener('click', (e) => {
      if (e.target === certPreviewModal) closeCertModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && certPreviewModal.classList.contains('open')) {
        closeCertModal();
      }
    });
  }

  // =========================================================================
  // 18. Live Accent Theme Switcher, Hero Aurora Tracking & Project Inspector
  // =========================================================================
  const accentBtns = document.querySelectorAll('[data-accent-theme]');
  const savedAccent = localStorage.getItem('tz_portfolio_accent');
  function applyAccentTheme(theme, notify = false) {
    const valid = ['cyan', 'emerald', 'indigo', 'amber'].includes(theme) ? theme : 'cyan';
    const names = { cyan: 'Cyber Cyan', emerald: 'Emerald Matrix', indigo: 'Aurora Violet', amber: 'Solar Amber' };
    if (valid === 'cyan') {
      document.documentElement.removeAttribute('data-accent');
    } else {
      document.documentElement.setAttribute('data-accent', valid);
    }
    accentBtns.forEach((btn) => {
      const active = btn.getAttribute('data-accent-theme') === valid;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    localStorage.setItem('tz_portfolio_accent', valid);
    if (notify && window.showToast) {
      window.showToast(`Theme switched to ${names[valid]}`, 'fa-solid fa-palette text-cyan-400');
    }
  }
  if (savedAccent) applyAccentTheme(savedAccent, false);
  accentBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyAccentTheme(btn.getAttribute('data-accent-theme'), true));
  });

  // Hero Aurora Mouse-Tracking Glow
  const heroAurora = document.getElementById('heroAuroraMesh');
  const heroSection = heroAurora ? heroAurora.closest('section') : null;
  if (heroAurora && heroSection && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    heroSection.addEventListener('pointermove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      heroAurora.style.setProperty('--aurora-x', `${x.toFixed(1)}%`);
      heroAurora.style.setProperty('--aurora-y', `${y.toFixed(1)}%`);
    }, { passive: true });
  }

  // Project Architecture Inspector Tabs & 1-Click Copy Snippet
  document.querySelectorAll('[data-proj-inspector]').forEach((box) => {
    const tabs = box.querySelectorAll('.proj-tab-btn');
    const matrixView = box.querySelector('.proj-view-matrix');
    const codeView = box.querySelector('.proj-view-code');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-proj-target');
        tabs.forEach((t) => t.classList.toggle('active', t === tab));
        if (matrixView && codeView) {
          matrixView.classList.toggle('hidden', target !== 'matrix');
          codeView.classList.toggle('hidden', target !== 'code');
        }
      });
    });
    const copyBtn = box.querySelector('.proj-copy-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const code = copyBtn.getAttribute('data-copy-snippet') || '';
        try {
          await navigator.clipboard.writeText(code);
          if (window.showToast) window.showToast('Snippet copied to clipboard', 'fa-solid fa-check text-emerald-400');
        } catch {
          if (window.showToast) window.showToast('Copy ready in inspector', 'fa-solid fa-code text-cyan-400');
        }
      });
    }
  });

  // Interactive Lab Focus / Expand Toggle
  const btnLabFocus = document.getElementById('btnLabFocus');
  const labWorkbenchWindow = document.getElementById('labWorkbenchWindow');
  if (btnLabFocus && labWorkbenchWindow) {
    btnLabFocus.addEventListener('click', () => {
      const expanded = labWorkbenchWindow.classList.toggle('is-expanded');
      const icon = btnLabFocus.querySelector('i');
      const label = btnLabFocus.querySelector('span');
      if (icon) {
        icon.classList.toggle('fa-expand', !expanded);
        icon.classList.toggle('fa-compress', expanded);
      }
      if (label) label.textContent = expanded ? 'Compact' : 'Expand';
    });
  }

  // Subtle Magnetic Pull on Primary CTAs (Fine Pointer Desktops Only)
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.parrot-btn-rect, .parrot-btn-primary').forEach((btn) => {
      btn.classList.add('magnetic-cta');
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 4;
        btn.style.setProperty('--mag-x', `${dx.toFixed(1)}px`);
        btn.style.setProperty('--mag-y', `${dy.toFixed(1)}px`);
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.setProperty('--mag-x', '0px');
        btn.style.setProperty('--mag-y', '0px');
      });
    });
  }

  // =========================================================================
  // 19. Wave 6: Specular Rim Tracking, Click Ripple & Section Blur-In Reveal
  // =========================================================================
  if (finePointer) {
    document.querySelectorAll('.parrot-cyber-card').forEach((card) => {
      if (card.classList.contains('spotlight-card')) return;
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${(e.clientX - rect.left).toFixed(1)}px`);
        card.style.setProperty('--mouse-y', `${(e.clientY - rect.top).toFixed(1)}px`);
      }, { passive: true });
    });
  }

  if (!prefersReducedMotion) {
    document.querySelectorAll('.parrot-btn-rect, .parrot-btn-primary, .lab-tab-btn').forEach((el) => {
      el.classList.add('ripple-host');
      el.addEventListener('pointerdown', (e) => {
        const rect = el.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 0.6;
        const ripple = document.createElement('span');
        ripple.className = 'ui-click-ripple';
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        el.appendChild(ripple);
        ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
      });
    });

    if ('IntersectionObserver' in window) {
      const headingEls = document.querySelectorAll('#main-content section > div h2');
      const headingObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('motion-heading-visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

      headingEls.forEach((h2) => {
        const rect = h2.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.95) {
          h2.classList.add('motion-heading-init');
          headingObserver.observe(h2);
        }
      });
    }
  }

  // =========================================================================
  // 20. Wave 7: Smooth Cursor-Following Ambient Glow Field (Desktop Only)
  // =========================================================================
  if (finePointer && !prefersReducedMotion) {
    const glow = document.createElement('div');
    glow.className = 'cursor-ambient-glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = null;

    function animateGlow() {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      glow.style.transform = `translate3d(${(currentX - 260).toFixed(1)}px, ${(currentY - 260).toFixed(1)}px, 0)`;
      if (Math.abs(targetX - currentX) > 0.4 || Math.abs(targetY - currentY) > 0.4) {
        rafId = requestAnimationFrame(animateGlow);
      } else {
        rafId = null;
      }
    }

    document.addEventListener('pointermove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!glow.classList.contains('is-active')) glow.classList.add('is-active');
      if (!rafId) rafId = requestAnimationFrame(animateGlow);
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      glow.classList.remove('is-active');
    });
  }

  // =========================================================================
  // 21. Wave 8: Mastery Bars, Staggered Card Cascade & Copy Sparkle Spell
  // =========================================================================
  const masteryBars = document.querySelectorAll('.skill-card .h-full.rounded-full');
  masteryBars.forEach((bar) => bar.classList.add('mastery-bar-fill'));

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const barObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-filled');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });
    masteryBars.forEach((bar) => barObserver.observe(bar));

    // Staggered entrance cascade for section cards below the fold
    const cascadeTargets = document.querySelectorAll('#expertise .skill-card, #projects .spotlight-card, #experience .timeline-node');
    const cascadeObserver = new IntersectionObserver((entries, obs) => {
      let delayIdx = 0;
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.style.transitionDelay = `${Math.min(delayIdx * 55, 220)}ms`;
          el.classList.add('cascade-card-visible');
          delayIdx++;
          obs.unobserve(el);
          setTimeout(() => { el.style.transitionDelay = ''; }, 800);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });

    cascadeTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.96) {
        el.classList.add('cascade-card-init');
        cascadeObserver.observe(el);
      }
    });
  } else {
    masteryBars.forEach((bar) => bar.classList.add('is-filled'));
  }

  // Design Spell: Micro-sparkle particle burst on copy actions
  if (!prefersReducedMotion) {
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('.copy-email-btn, .proj-copy-btn, #btnCopyLabLog');
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const colors = ['#00FFF0', '#34d399', '#38bdf8', '#a78bfa'];
      for (let i = 0; i < 8; i++) {
        const dot = document.createElement('span');
        dot.className = 'copy-sparkle-dot';
        const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.3;
        const dist = 22 + Math.random() * 24;
        dot.style.left = `${cx}px`;
        dot.style.top = `${cy}px`;
        dot.style.background = colors[i % colors.length];
        dot.style.setProperty('--dx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
        dot.style.setProperty('--dy', `${(Math.sin(angle) * dist).toFixed(1)}px`);
        document.body.appendChild(dot);
        dot.addEventListener('animationend', () => dot.remove(), { once: true });
      }
    });
  }

  // =========================================================================
  // 22. Wave 9: Gliding Desktop Nav Pill & Project Category Filters
  // =========================================================================
  const navDock = document.getElementById('desktopNavDock');
  const navPill = document.getElementById('navActivePill');
  if (navDock && navPill) {
    const navLinks = Array.from(navDock.querySelectorAll('.desktop-nav-link'));
    let lockedLink = null;

    function movePillTo(el) {
      if (!el) {
        navPill.classList.remove('is-visible');
        return;
      }
      const dockRect = navDock.getBoundingClientRect();
      const linkRect = el.getBoundingClientRect();
      if (dockRect.width === 0 || linkRect.width === 0) return;
      const offsetX = linkRect.left - dockRect.left;
      navPill.style.width = `${linkRect.width}px`;
      navPill.style.transform = `translate3d(${offsetX}px, 0, 0)`;
      navPill.classList.add('is-visible');
    }

    function syncActiveNavPill() {
      const active = navLinks.find((l) => l.classList.contains('active') || l.classList.contains('text-[#00FFF0]') || l.getAttribute('aria-current') === 'true');
      lockedLink = active || null;
      movePillTo(lockedLink);
    }

    navLinks.forEach((link) => {
      link.addEventListener('mouseenter', () => movePillTo(link), { passive: true });
      link.addEventListener('focus', () => movePillTo(link), { passive: true });
    });
    navDock.addEventListener('mouseleave', () => movePillTo(lockedLink), { passive: true });
    window.addEventListener('resize', () => movePillTo(lockedLink), { passive: true });

    const navObserver = new MutationObserver(syncActiveNavPill);
    navLinks.forEach((link) => {
      navObserver.observe(link, { attributes: true, attributeFilter: ['class', 'aria-current'] });
    });
    syncActiveNavPill();
  }

  // Interactive Project Category Filter Bar
  const projectFilterBar = document.getElementById('projectFilterBar');
  const projectCards = Array.from(document.querySelectorAll('.project-bento-card'));
  if (projectFilterBar && projectCards.length > 0) {
    const filterButtons = Array.from(projectFilterBar.querySelectorAll('.proj-filter-pill'));
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const category = btn.getAttribute('data-proj-filter') || 'all';
        filterButtons.forEach((b) => {
          const isMatch = b === btn;
          b.classList.toggle('active', isMatch);
          b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });
        let visibleCount = 0;
        projectCards.forEach((card) => {
          const cardCat = card.getAttribute('data-project-cat') || '';
          const shouldShow = category === 'all' || cardCat === category;
          card.classList.remove('is-filter-enter');
          if (shouldShow) {
            card.classList.remove('is-filtered-out');
            // Force reflow to replay crisp entrance animation
            void card.offsetWidth;
            card.classList.add('is-filter-enter');
            visibleCount++;
          } else {
            card.classList.add('is-filtered-out');
          }
        });
        if (window.showToast && category !== 'all') {
          window.showToast(`Showing ${visibleCount} ${btn.textContent.trim()} suite${visibleCount === 1 ? '' : 's'}`, 'fa-solid fa-filter text-cyan-400');
        }
      });
    });
  }

});
