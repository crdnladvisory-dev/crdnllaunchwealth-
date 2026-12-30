/**
 * Cardinal Launch - MVP interactions
 * - View routing (simple single-page navigation)
 * - Triage "Get Answers" breakdown
 * - Learn filters and expandable cards
 * - Talk-to-a-pro demo form
 */
(() => {
  'use strict';

  // ---------- View routing ----------
  const views = Array.from(document.querySelectorAll('.view'));
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-view]'));
  const viewButtons = Array.from(document.querySelectorAll('[data-view]'));
  const menuToggle = document.getElementById('menuToggle');
  const navLinksContainer = document.getElementById('navLinks');

  function showView(viewName, options = {}) {
    const target = document.getElementById('view-' + viewName);
    if (!target) return;

    views.forEach((v) => v.classList.toggle('active', v.id === 'view-' + viewName));

    navLinks.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    // Close mobile menu
    if (navLinksContainer) navLinksContainer.classList.remove('open');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');

    if (options.scroll !== false) {
      window.scrollTo({ top: 0, behavior: options.instant ? 'auto' : 'smooth' });
    }

    // Update hash for simple deep-linking
    if (options.updateHash !== false) {
      history.replaceState(null, '', '#' + viewName);
    }
  }

  // Learn dropdown
  const learnDropdownWrap = document.getElementById('learnDropdownWrap');
  const learnDropdownToggle = document.getElementById('learnDropdownToggle');
  const learnDropdownMenu = document.getElementById('learnDropdownMenu');

  function setLearnDropdown(open) {
    if (!learnDropdownWrap || !learnDropdownToggle) return;
    learnDropdownWrap.classList.toggle('open', open);
    learnDropdownToggle.setAttribute('aria-expanded', String(open));
  }

  if (learnDropdownToggle) {
    learnDropdownToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setLearnDropdown(!learnDropdownWrap.classList.contains('open'));
    });
  }

  document.addEventListener('click', (e) => {
    if (learnDropdownWrap && !learnDropdownWrap.contains(e.target)) {
      setLearnDropdown(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setLearnDropdown(false);
  });

  viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      if (view) showView(view);
      // If a dropdown item has a filter, apply it
      if (btn.dataset.learnFilter && typeof applyLearnFilter === 'function') {
        applyLearnFilter(btn.dataset.learnFilter);
      }
      setLearnDropdown(false);
    });
  });

  // Mobile menu
  if (menuToggle && navLinksContainer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinksContainer.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Hash routing on load
  function handleHash() {
    const hash = (window.location.hash || '').replace('#', '').trim();
    const valid = ['home', 'answers', 'learn', 'book'];
    if (valid.includes(hash)) {
      showView(hash, { instant: true, updateHash: false });
    }
  }
  window.addEventListener('hashchange', handleHash);
  handleHash();

  // ---------- Topic jump (home -> learn with filter) ----------
  const topicJumpButtons = Array.from(document.querySelectorAll('[data-topic-jump]'));
  topicJumpButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const topic = btn.dataset.topicJump;
      showView('learn');
      applyLearnFilter(topic || 'all');
    });
  });

  // ---------- Learn: filters & expand/collapse ----------
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
  const learnCards = Array.from(document.querySelectorAll('.learn-card'));

  function applyLearnFilter(filter) {
    filterButtons.forEach((b) => b.classList.toggle('active', b.dataset.filter === filter));
    learnCards.forEach((card) => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hidden-card', !match);
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLearnFilter(btn.dataset.filter || 'all');
    });
  });

  // Expand/collapse
  learnCards.forEach((card) => {
    const toggle = card.querySelector('.learn-toggle');
    const body = card.querySelector('.learn-card-body');
    if (!toggle || !body) return;

    // Start collapsed
    body.style.display = 'none';
    toggle.setAttribute('aria-expanded', 'false');

    toggle.addEventListener('click', () => {
      const expanded = card.classList.toggle('expanded');
      body.style.display = expanded ? 'block' : 'none';
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.textContent = expanded ? 'Show less' : 'Read more';
    });
  });

  // ---------- Triage / Get Answers ----------
  const getAdviceBtn = document.getElementById('getAdviceBtn');
  const triageResult = document.getElementById('triageResult');
  const triageError = document.getElementById('triageError');

  function getRadioValue(name) {
    const checked = document.querySelector('input[name="' + name + '"]:checked');
    return checked ? checked.value : '';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const businessLabels = {
    products: 'selling products',
    services: 'services or freelancing',
    online: 'an online/content business',
    planning: 'a business you\'re planning'
  };

  const concernLabels = {
    taxes: 'Taxes',
    legal: 'Rules & contracts',
    structure: 'Setting it up right',
    money: 'Managing the money'
  };

  function getRisk(businessType, concern, income) {
    // Simple educational triage (not a legal determination)
    if (income === 'over5000') {
      return { level: 'yellow', label: 'Yellow — Take action', note: 'You’re earning real money. A few tax/legal steps matter now, and a pro check-in is smart.' };
    }
    if (income === '1000to5000') {
      return { level: 'yellow', label: 'Yellow — Get organized', note: 'You’re in the range where records and tax rules really matter. You can handle this with a clear plan.' };
    }
    if (concern === 'legal' && (businessType === 'products' || businessType === 'services')) {
      return { level: 'yellow', label: 'Yellow — Check the rules', note: 'Your risk is manageable, but contracts/permits/sales rules may apply depending on what you do and where.' };
    }
    if (income === 'under400' && concern !== 'legal') {
      return { level: 'green', label: 'Green — Good to start', note: 'Low risk right now. Build good habits early so you’re ready as you grow.' };
    }
    return { level: 'green', label: 'Green — Low risk, stay smart', note: 'No urgent red flags from what you shared. A few basics will keep you protected as you grow.' };
  }

  function getCountryName(code) {
    const map = { US: 'the United States', CA: 'Canada', UK: 'the United Kingdom', AU: 'Australia', other: 'your country' };
    return map[code] || 'your country';
  }

  function buildBreakdown(businessType, concern, income, country, specifics) {
    const biz = businessLabels[businessType] || 'your business';
    const items = {
      know: [],
      wait: [],
      pro: []
    };
    let summary = '';
    const isUS = country === 'US';
    const countryName = getCountryName(country);
    const taxAuthority = isUS ? 'the IRS' : 'your local tax authority';
    const selfEmploymentNote = isUS
      ? '<strong>The $400 rule matters.</strong> If your net profit (what you made minus business expenses) is around $400 or more in a year, you generally have to file a tax return and may owe self-employment tax (about 15.3% for Social Security and Medicare).'
      : `<strong>Check your local filing threshold.</strong> In ${countryName}, tax rules and filing thresholds for self-employed/business income vary. Check your local tax authority's rules for when you need to report income or pay self-employment/social contributions.`;
    const taxFormNote = isUS
      ? 'You received a 1099 form and don\'t know what to do with it.'
      : `You received a tax form from a platform/client and don't know what to do with it (${countryName}).`;

    // Common "know" items based on concern
    if (concern === 'taxes') {
      summary = `If you're ${biz} in ${countryName}, taxes are usually simpler than they sound — but ignoring them is the one mistake that can snowball. Here's a general starting point (confirm local rules).`;
      items.know.push(`<strong>Your income may be taxable.</strong> Money you earn from a business or side hustle often counts as income, even if you're under 18 and even if it's paid in cash or through apps. Rules vary in ${countryName}, so check local requirements.`);
      items.know.push(selfEmploymentNote);
      items.know.push('<strong>Track income and expenses now.</strong> Write down every dollar in and every business expense out. A simple spreadsheet or notes app is enough. This makes reporting easier and can lower what you owe.');
      items.know.push('<strong>Set aside money for taxes.</strong> A safe habit is to save a portion of your profit (many people use around 20–25% as a starting point) so you\'re not caught off guard.');

      if (businessType === 'products') {
        items.know.push('<strong>Sales tax may apply.</strong> If you sell physical products, your state may require you to collect sales tax. Rules vary by state and by where/how you sell.');
      }
      if (businessType === 'online') {
        items.know.push(`<strong>Platform income counts too.</strong> Money from ads, sponsors, affiliate links, or digital sales is usually income. You may receive a tax form from a platform depending on ${countryName} rules and thresholds.`);
      }
      if (businessType === 'services') {
        items.know.push(`<strong>Keep records of who paid you.</strong> If a client pays you through a platform or directly, keep invoices/records. In some countries (including the U.S.), clients or platforms may issue tax forms at certain thresholds.`);
      }

      items.wait.push('<strong>A complicated business structure.</strong> You don\'t need an LLC or S-corp just to handle basic taxes as a teen founder.');
      items.wait.push('<strong>Fancy accounting software.</strong> A clean spreadsheet is perfectly fine when you\'re starting out.');
      if (income === 'under400' || income === 'notsure') {
        items.wait.push('<strong>Panicking about a big tax bill.</strong> If you\'re under $400 in profit, you may not owe self-employment tax — but you should still keep records.');
      }

      items.pro.push('You made over $1,000 and aren\'t sure what to file or how to report it.');
      items.pro.push(taxFormNote);
      items.pro.push('You\'re selling in multiple states or dealing with sales tax questions.');
      items.pro.push('You want to make sure you\'re not missing deductions you\'re allowed to take.');
    }

    if (concern === 'legal') {
      summary = `Running ${biz} means you'll bump into a few rules. The good news: most of them are manageable once you know what they are. Here’s the plain-language version.`;
      items.know.push('<strong>As a minor, your ability to sign contracts is limited.</strong> In most U.S. states, people under 18 can\'t be held to most contracts the same way adults can — which means adults may ask a parent/guardian to co-sign.');
      items.know.push('<strong>You can still do business.</strong> Being under 18 doesn\'t mean you can\'t earn money. It just means big commitments (leases, formal partnerships, some platform agreements) may need an adult involved.');
      items.know.push('<strong>Read the rules of any platform you use.</strong> Apps like Shopify, Etsy, Stripe, TikTok, and others have age requirements. Some allow minors with a parent\'s permission.');
      items.know.push('<strong>Be honest in your marketing.</strong> Don\'t copy someone else\'s logo, photos, or text. Use your own work or properly licensed content.');

      if (businessType === 'products') {
        items.know.push('<strong>Product rules can apply.</strong> Food, cosmetics, and some goods have safety/labeling rules. Check local requirements before selling widely.');
      }
      if (businessType === 'services') {
        items.know.push('<strong>Write down what you\'re offering.</strong> Even a simple written agreement (scope, price, deadline) protects you and your client. Have a parent review it if it\'s a big job.');
      }
      if (businessType === 'online') {
        items.know.push('<strong>Privacy matters.</strong> If you collect emails or user data, be careful about how you store and use it. Don\'t collect more than you need.');
      }

      items.wait.push('<strong>Registering a trademark right now.</strong> Useful later if your brand grows, but not day-one stuff for most teen businesses.');
      items.wait.push('<strong>Complex legal structures.</strong> You usually don\'t need to jump straight to formal corporate setups.');
      items.wait.push('<strong>Worrying that one mistake will "ruin everything."</strong> Most small issues are fixable when you catch them early and ask for help.');

      items.pro.push('Someone is asking you to sign a contract you don\'t fully understand.');
      items.pro.push('A customer, partner, or platform is threatening legal action or withholding money.');
      items.pro.push('You\'re dealing with intellectual property (someone copied you, or you\'re unsure you can use something).');
      items.pro.push('You need a permit/license and the rules are confusing for your situation.');
    }

    if (concern === 'structure') {
      summary = `You don't need a complicated setup to start ${biz}. Most teen founders can begin simply and level up later when the business (and the risks) get bigger.`;
      items.know.push('<strong>You\'re probably a sole proprietor by default.</strong> If you\'re doing business on your own and haven\'t registered anything, that\'s usually what you are. No paperwork required in most cases.');
      items.know.push('<strong>An LLC is optional, not required.</strong> An LLC can protect personal assets, but it costs money, has paperwork, and some states require an adult to form or own it.');
      items.know.push('<strong>Separate your money early.</strong> Even before a formal bank account, keep business money separate from personal spending. It saves headaches later.');
      items.know.push('<strong>Pick a simple name carefully.</strong> Make sure you\'re not using someone else\'s brand name. If you use a name other than your own, your area may require a "doing business as" (DBA) registration.');

      if (businessType === 'products') {
        items.know.push('<strong>Check local selling rules.</strong> Farmers markets, pop-ups, or food sales often need a permit. Selling online may trigger sales tax registration.');
      }
      if (businessType === 'services') {
        items.know.push('<strong>A basic service agreement helps.</strong> A one-page written agreement (what you\'ll do, price, timeline) makes you look professional and prevents misunderstandings.');
      }
      if (businessType === 'online') {
        items.know.push('<strong>Platform terms are your starting rules.</strong> Your "setup" may be as simple as following the platform\'s age, payment, and tax rules correctly.');
      }

      items.wait.push('<strong>An LLC on day one.</strong> For most small teen businesses, the cost and complexity aren\'t worth it yet.');
      items.wait.push('<strong>A business credit card.</strong> Nice later, not necessary now. (And minors usually can\'t get one alone.)');
      items.wait.push('<strong>Perfect branding and legal docs.</strong> Get the basics right first: track money, be honest, deliver what you promise.');

      items.pro.push('You\'re making real money (or taking real risks) and want to protect your personal assets.');
      items.pro.push('You\'re going into business with a partner and need to define who owns what.');
      items.pro.push('You need help understanding permits/licenses in your city or state.');
      items.pro.push('A parent/adult is willing to help you form an LLC and you want to do it correctly.');
    }

    if (concern === 'money') {
      summary = `Good money habits are the easiest way to stay out of trouble when you're ${biz}. You don't need fancy tools — you need a simple system you actually use.`;
      items.know.push('<strong>Separate business and personal money.</strong> Use a different envelope, wallet, or account. This is the #1 habit that makes everything else easier.');
      items.know.push('<strong>Track every transaction.</strong> Record the date, amount, and what it was for — both money in and money out. Do it weekly so you don\'t forget.');
      items.know.push('<strong>Know your real profit.</strong> Profit = money you earned minus what it cost you. Don\'t confuse revenue with profit.');
      items.know.push('<strong>Save for taxes and emergencies.</strong> Putting aside a chunk of every payment (for example 20–25%) keeps you prepared.');

      if (businessType === 'products') {
        items.know.push('<strong>Count all your costs.</strong> Materials, packaging, shipping, platform fees, and unsold inventory all affect your real profit.');
      }
      if (businessType === 'services') {
        items.know.push('<strong>Price for your time.</strong> Your time has value. Include it when you decide what to charge.');
      }
      if (businessType === 'online') {
        items.know.push('<strong>Watch platform fees and payout timing.</strong> The number you see isn\'t always what hits your account. Track net payouts.');
      }

      items.wait.push('<strong>Hiring an accountant right now.</strong> Helpful later, but overkill for most early teen businesses.');
      items.wait.push('<strong>Complex budgeting systems.</strong> A simple "money in / money out / money set aside" system works great.');
      items.wait.push('<strong>Scaling before the basics work.</strong> Get consistent with tracking first, then grow.');

      items.pro.push('You\'re handling a lot of cash or transactions and can\'t keep track.');
      items.pro.push('You need help setting up a bookkeeping system for a growing business.');
      items.pro.push('You owe taxes and don\'t know how much to set aside or pay.');
      items.pro.push('You\'re mixing money with a partner and need clear rules.');
    }

    // Income-based nudges
    if (income === 'over5000') {
      items.pro.unshift('You\'re earning real revenue (over $5,000). At this level, getting advice from a CPA or tax pro is a smart move, not an overreaction.');
    } else if (income === '1000to5000') {
      items.know.push('<strong>At this level, your records really matter.</strong> Once you\'re in the $1,000–$5,000 range, taxes and tracking become more important. Build the habit now.');
    }

    return { summary, items };
  }

  function renderBreakdown(businessType, concern, income, country, specifics) {
    const { summary, items } = buildBreakdown(businessType, concern, income, country, specifics);
    const countryName = getCountryName(country);
    const specificsText = (specifics || '').trim();
    const biz = businessLabels[businessType] || 'your business';
    const concernLabel = concernLabels[concern] || 'Your situation';
    const risk = getRisk(businessType, concern, income);

    const knowList = items.know.map((t) => '<li>' + t + '</li>').join('');
    const waitList = items.wait.map((t) => '<li>' + t + '</li>').join('');
    const proList = items.pro.map((t) => '<li>' + t + '</li>').join('');

    const incomeLabels = {
      under400: 'Under $400',
      '400to1000': '$400–$1,000',
      '1000to5000': '$1,000–$5,000',
      over5000: 'Over $5,000',
      notsure: 'Not sure yet'
    };

    triageResult.innerHTML = `
      <div class="result-header">
        <p class="result-eyebrow">Your Teen Founder Risk Snapshot</p>
        <div class="risk-badge risk-${risk.level}">
          <span class="risk-dot" aria-hidden="true"></span>
          <span>${escapeHtml(risk.label)}</span>
        </div>
        <div class="rgl-wrap" aria-label="Risk level: ${escapeHtml(risk.label)}">
          <div class="rgl-light ${risk.level === 'red' ? 'on' : ''} red"><span></span><small>Stop & get help</small></div>
          <div class="rgl-light ${risk.level === 'yellow' ? 'on' : ''} yellow"><span></span><small>Slow down</small></div>
          <div class="rgl-light ${risk.level === 'green' ? 'on' : ''} green"><span></span><small>Good to go</small></div>
        </div>
        <h2>${escapeHtml(concernLabel)} for ${escapeHtml(biz)}</h2>
        <p>${escapeHtml(summary)}</p>
        <p class="risk-note">${escapeHtml(risk.note)}</p>
        ${specificsText ? `<p class="snapshot-user-note"><strong>Your details:</strong> ${escapeHtml(specificsText)}</p>` : ''}
      </div>

      <div class="result-block">
        <h3><span class="result-block-icon green" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M5 12l5 5 9-10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span>What applies to you now</h3>
        <ul class="result-list">${knowList}</ul>
      </div>

      <div class="result-block">
        <h3><span class="result-block-icon amber" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.5"/></svg>
        </span>What you can ignore for now</h3>
        <ul class="result-list">${waitList}</ul>
      </div>

      <div class="result-block">
        <h3><span class="result-block-icon red" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 8v5M12 16h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M10.3 4.5l-7 12A2 2 0 005 19.5h14a2 2 0 001.7-3l-7-12a2 2 0 00-3.4 0z" stroke="currentColor" stroke-width="1.5"/></svg>
        </span>When to bring in a pro</h3>
        <ul class="result-list">${proList}</ul>
      </div>

      <div class="snapshot-summary">
        <div class="snapshot-summary-top">
          <div>
            <p class="snapshot-label">1-page snapshot (share with a parent/teacher)</p>
            <p class="snapshot-meta">${escapeHtml(concernLabel)} · ${escapeHtml(biz)} · ${escapeHtml(incomeLabels[income] || 'Income not specified')} · ${escapeHtml(countryName)}</p>
          </div>
          <button class="btn btn-secondary snapshot-copy" id="copySnapshotBtn">Copy snapshot</button>
        </div>
        <pre class="snapshot-text" id="snapshotText">CARDINAL ADVISORY — TEEN FOUNDER RISK SNAPSHOT
Status: ${risk.label}
Country: ${countryName}
Business: ${biz}
Concern: ${concernLabel}
Income range: ${incomeLabels[income] || 'Not specified'}
Your details: ${specificsText || 'Not provided'}

What applies now:
- ${items.know.map(x => x.replace(/<[^>]*>/g,'')).slice(0,3).join('\n- ')}

What you can ignore for now:
- ${items.wait.map(x => x.replace(/<[^>]*>/g,'')).slice(0,2).join('\n- ')}

Next step:
- ${items.pro[0] ? items.pro[0].replace(/<[^>]*>/g,'') : 'Keep tracking and ask a trusted adult if questions come up.'}

Note: General educational info, not legal/tax advice. Rules vary by location—confirm locally.</pre>
        <p class="form-note" id="copyNote" role="status" aria-live="polite"></p>
      </div>

      <div class="result-cta">
        <p><strong>Need help with this?</strong> A qualified adult pro (CPA or lawyer) can give you advice for your exact situation.</p>
        <button class="btn btn-primary" id="resultTalkToPro">Talk to a pro</button>
      </div>
    `;

    const cta = document.getElementById('resultTalkToPro');
    if (cta) {
      cta.addEventListener('click', () => showView('book'));
    }

    const copyBtn = document.getElementById('copySnapshotBtn');
    const snapText = document.getElementById('snapshotText');
    const copyNote = document.getElementById('copyNote');
    if (copyBtn && snapText) {
      copyBtn.addEventListener('click', async () => {
        const text = snapText.innerText || snapText.textContent || '';
        try {
          await navigator.clipboard.writeText(text);
          if (copyNote) { copyNote.textContent = 'Snapshot copied.'; copyNote.style.color = '#7fe0e6'; }
        } catch (err) {
          // fallback
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.left = '-9999px';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); if (copyNote) { copyNote.textContent = 'Snapshot copied.'; copyNote.style.color = '#7fe0e6'; } }
          catch(e) { if (copyNote) { copyNote.textContent = 'Could not copy automatically. You can select and copy the text.'; } }
          document.body.removeChild(ta);
        }
      });
    }
  }

  if (getAdviceBtn) {
    getAdviceBtn.addEventListener('click', () => {
      const businessType = getRadioValue('businessType');
      const concern = getRadioValue('concern');
      const income = document.getElementById('incomeRange').value;
      const country = document.getElementById('country').value;
      const specifics = (document.getElementById('specifics')?.value || '').trim();

      if (!businessType || !concern) {
        triageError.textContent = 'Please pick a business type and what you\'re most worried about.';
        return;
      }

      triageError.textContent = '';
      renderBreakdown(businessType, concern, income, country, specifics);

      // On mobile, scroll to result
      if (window.innerWidth < 1020) {
        triageResult.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  // ---------- Talk to a Pro form (demo) ----------
  const proForm = document.getElementById('proForm');
  const proFormNote = document.getElementById('proFormNote');
  const proSuccess = document.getElementById('proSuccess');
  const proRecap = document.getElementById('proRecap');
  const proResetBtn = document.getElementById('proResetBtn');
  const proMailtoBtn = document.getElementById('proMailtoBtn');

  function buildMailto(name, email, topic, details) {
    const subject = encodeURIComponent('Cardinal Launch - Pro request (' + topic + ')');
    const body = encodeURIComponent(
      'Name: ' + name + '\n' +
      'Email: ' + email + '\n' +
      'Topic: ' + topic + '\n\n' +
      'Details:\n' + details + '\n\n' +
      '(Sent from Cardinal Launch MVP)'
    );
    return 'mailto:hello@cardinallaunch.com?subject=' + subject + '&body=' + body;
  }

  if (proForm) {
    proForm.addEventListener('submit', (e) => {
      e.preventDefault();
      proFormNote.textContent = '';
      proFormNote.className = 'form-note';

      const name = document.getElementById('proName').value.trim();
      const email = document.getElementById('proEmail').value.trim();
      const topic = document.getElementById('proTopic').value;
      const details = document.getElementById('proDetails').value.trim();
      const guardian = document.getElementById('proGuardian').checked;

      if (!name || !email || !details) {
        proFormNote.textContent = 'Please fill in your name, email, and a few details so we know how to help.';
        return;
      }
      // basic email check
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        proFormNote.textContent = 'Please enter a valid email address.';
        return;
      }
      if (!guardian) {
        proFormNote.textContent = 'Please confirm the parent/guardian note before sending.';
        return;
      }

      const topicLabels = {
        'taxes': 'Taxes / filing',
        'contract': 'A contract or agreement',
        'business-setup': 'Setting up my business',
        'money': 'Money / recordkeeping',
        'other': 'Something else'
      };
      const topicLabel = topicLabels[topic] || topic;

      // Show success
      proForm.hidden = true;
      proSuccess.hidden = false;
      proRecap.textContent =
        'Name: ' + name + '\n' +
        'Email: ' + email + '\n' +
        'Topic: ' + topicLabel + '\n' +
        'Details: ' + details;

      if (proMailtoBtn) {
        proMailtoBtn.href = buildMailto(name, email, topicLabel, details);
      }

      proSuccess.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  if (proResetBtn && proForm) {
    proResetBtn.addEventListener('click', () => {
      proForm.reset();
      proForm.hidden = false;
      proSuccess.hidden = true;
      proRecap.textContent = '';
      proFormNote.textContent = '';
    });
  }
})();
