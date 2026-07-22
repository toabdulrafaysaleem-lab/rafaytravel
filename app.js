// Travel Trip - Core Application Engine

// 1. Initial State Initialization
window.STATE = {
  activeView: 'home',
  theme: localStorage.getItem('travel-trip-theme') || 'dark-theme',
  currentUser: (() => { try { return JSON.parse(localStorage.getItem('travel-trip-user')) || null; } catch(e) { localStorage.removeItem('travel-trip-user'); return null; } })(),
  countries: [],
  blogs: [],
  bookings: [],
  inquiries: [],
  users: [],
  coupons: []
};

// Seed Bookings and Inquiries into localStorage if not present
const seedDatabase = () => {
  if (!localStorage.getItem('travel-trip-bookings')) {
    const initialBookings = [
      {
        id: "TT-2026-9481",
        userEmail: "student.pk@gmail.com",
        countryName: "Germany",
        packageType: "Student Package",
        hotelName: "🇩🇪 The 5★ Germany Royal Palace & Towers",
        travelers: 1,
        departureDate: "2026-09-10",
        totalPrice: 1200,
        paymentMethod: "EasyPaisa",
        status: "confirmed"
      },
      {
        id: "TT-2026-1025",
        userEmail: "family.tour@hotmail.com",
        countryName: "Switzerland",
        packageType: "Family Package",
        hotelName: "🇨🇭 The 5★ Switzerland Grand Imperial Resort",
        travelers: 4,
        departureDate: "2026-07-15",
        totalPrice: 15200, // 4 * 3800
        paymentMethod: "Credit Card",
        status: "pending"
      }
    ];
    localStorage.setItem('travel-trip-bookings', JSON.stringify(initialBookings));
  }

  if (!localStorage.getItem('travel-trip-inquiries')) {
    const initialInquiries = [
      {
        name: "Ali Raza",
        email: "aliraza@outlook.com",
        phone: "+92 321 9876543",
        interest: "student",
        message: "Assalam o Alaikum, I want to apply for the Technical University of Munich. Please guide me regarding the blocked account visa requirements for Germany."
      }
    ];
    localStorage.setItem('travel-trip-inquiries', JSON.stringify(initialInquiries));
  }

  // Always ensure default users exist with correct isAdmin field
  const existingUsers = JSON.parse(localStorage.getItem('travel-trip-users')) || [];
  const hasAdmin = existingUsers.some(u => u.isAdmin === true);
  const hasDefaultUser = existingUsers.some(u => u.email === 'student.pk@gmail.com');
  
  if (!hasAdmin || !hasDefaultUser) {
    const defaultUsers = [
      { name: "Admin Developer", email: "admin@traveltrip.com", password: "admin123", isAdmin: true },
      { name: "Student User", email: "student.pk@gmail.com", password: "user123", isAdmin: false }
    ];
    // Merge: keep any existing registered users, just ensure defaults are present
    const mergedUsers = [...defaultUsers];
    existingUsers.forEach(u => {
      if (!mergedUsers.some(m => m.email === u.email)) {
        mergedUsers.push(u);
      }
    });
    localStorage.setItem('travel-trip-users', JSON.stringify(mergedUsers));
  }
};

// Load Database states into App memory
const loadDatabase = () => {
  seedDatabase();
  
  // Load countries (combine static and user added from admin)
  const staticCountries = TRAVEL_TRIP_DATABASE.countries;
  const staticIds = new Set(staticCountries.map(c => c.id));
  const allCustom = JSON.parse(localStorage.getItem('travel-trip-custom-countries')) || [];
  // Filter out any stale custom entries that duplicate a static country, and permanently remove Maldives
  const BLOCKED_COUNTRY_IDS = ['maldives', 'maldive', 'maldives-islands'];
  const customCountries = allCustom.filter(c => !staticIds.has(c.id) && !BLOCKED_COUNTRY_IDS.includes(c.id?.toLowerCase()));
  localStorage.setItem('travel-trip-custom-countries', JSON.stringify(customCountries));
  STATE.countries = [...staticCountries, ...customCountries];
  
  STATE.blogs = TRAVEL_TRIP_DATABASE.blogs;
  STATE.bookings = JSON.parse(localStorage.getItem('travel-trip-bookings')) || [];
  STATE.inquiries = JSON.parse(localStorage.getItem('travel-trip-inquiries')) || [];
  STATE.users = JSON.parse(localStorage.getItem('travel-trip-users')) || [];
  STATE.coupons = JSON.parse(localStorage.getItem('travel-trip-coupons')) || [];
};

// Save mutable states to localStorage
const saveState = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// -------------------------------------------------------------
// 2. Preloader & Theme Switching
// -------------------------------------------------------------
const initTheme = () => {
  // Remove both theme classes first, then add correct one
  document.body.classList.remove('dark-theme', 'light-theme');
  document.body.classList.add(STATE.theme);
  
  const sunIcons = document.querySelectorAll('.sun-icon');
  const moonIcons = document.querySelectorAll('.moon-icon');
  
  if (STATE.theme === 'light-theme') {
    sunIcons.forEach(el => el.classList.remove('hidden'));
    moonIcons.forEach(el => el.classList.add('hidden'));
  } else {
    sunIcons.forEach(el => el.classList.add('hidden'));
    moonIcons.forEach(el => el.classList.remove('hidden'));
  }
};

const toggleTheme = () => {
  STATE.theme = STATE.theme === 'dark-theme' ? 'light-theme' : 'dark-theme';
  localStorage.setItem('travel-trip-theme', STATE.theme);
  initTheme();
};

const initPreloader = () => {
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.style.opacity = '0';
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 500);
    }, 1500);
  });
};

// -------------------------------------------------------------
// 3. Router View Engine & SEO Updates
// -------------------------------------------------------------
const VIEWS = {
  home: { el: 'view-home', title: 'Travel Trip - Premium Global Tours & Student Packages' },
  destinations: { el: 'view-destinations', title: 'Explore 20 Dream Destinations | Travel Trip' },
  'country-detail': { el: 'view-country-detail', title: 'Country Details & Luxury Stays | Travel Trip' },
  blogs: { el: 'view-blogs', title: 'Travel Blogs & Study Abroad Guides | Travel Trip' },
  'blog-detail': { el: 'view-blog-detail', title: 'Read Article | Travel Trip' },
  community: { el: 'view-community', title: 'Traveler Community | Travel Trip' },
  about: { el: 'view-about', title: 'About Travel Trip - Professional Tour Agency' },
  contact: { el: 'view-contact', title: 'Contact Us | Travel Trip WhatsApp & Support Desk' },
  admin: { el: 'view-admin', title: 'Admin Control Dashboard | Travel Trip' },
  'my-bookings': { el: 'view-my-bookings', title: 'My Bookings | Travel Trip' },
  privacy: { el: 'view-privacy', title: 'Privacy Policy | Travel Trip' },
  terms: { el: 'view-terms', title: 'Terms and Conditions | Travel Trip' },
  refund: { el: 'view-refund', title: 'Cancellation & Refund Policy | Travel Trip' }
};

const navigateTo = (viewName) => {
  // --- 3D Card Exit: current page flips out first ---
  const currentActiveEl = document.getElementById(VIEWS[STATE.activeView]?.el);
  const hasCurrentPage = currentActiveEl && !currentActiveEl.classList.contains('hidden');
  if (hasCurrentPage) {
    currentActiveEl.classList.add('exiting');
    setTimeout(() => {
      currentActiveEl.classList.add('hidden');
      currentActiveEl.classList.remove('exiting');
    }, 320);
  }

  // Highlight active nav links
  document.querySelectorAll('.nav-link, .drawer-link').forEach(link => {
    link.classList.toggle('active', link.getAttribute('data-view') === viewName);
  });

  // Show new view after exit animation
  const doShow = () => {
    Object.keys(VIEWS).forEach(key => {
      const el = document.getElementById(VIEWS[key].el);
      if (el) el.classList.add('hidden');
    });

    const targetView = VIEWS[viewName];
    if (targetView) {
      const el = document.getElementById(targetView.el);
      if (el) {
        el.classList.remove('hidden');
        // Re-trigger 3D card enter animation
        el.style.animation = 'none';
        void el.offsetWidth;
        el.style.animation = '';
        // Trigger scroll reveal for cards in new page
        setTimeout(init3DScrollReveal, 120);
      }
      document.title = targetView.title;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      STATE.activeView = viewName;
    }

    if (viewName === 'admin') {
      if (!STATE.currentUser || !STATE.currentUser.isAdmin) {
        navigateTo('home');
        setTimeout(() => {
          document.getElementById('admin-auth-modal').classList.remove('hidden');
          document.getElementById('admin-login-error').classList.add('hidden');
          document.getElementById('admin-login-form').reset();
        }, 100);
        return;
      }
      renderAdminPanel();
    } else if (viewName === 'my-bookings') {
      if (!STATE.currentUser) {
        navigateTo('home');
        openAuthModal('login');
        return;
      }
      renderUserBookings();
    } else if (viewName === 'community') {
      renderCommunityPage();
    }
  };

  setTimeout(doShow, hasCurrentPage ? 280 : 0);
};

// 3D Scroll Reveal — sections and grid cards open like 3D cards on scroll
const init3DScrollReveal = () => {
  // Mark sections for reveal
  document.querySelectorAll(
    '.section-padding, .section-header, .stats-section, ' +
    '.packages-section, .blogs-section, .featured-banner, ' +
    '.germany-section, .about-grid, .contact-grid, .admin-stats-row'
  ).forEach(el => {
    if (!el.hasAttribute('data-3d-section')) {
      el.setAttribute('data-3d-section', '1');
      el.classList.add('tt-section-3d-reveal');
    }
  });

  // Mark individual grid cards for stagger reveal
  document.querySelectorAll(
    '.country-card, .package-card, .blog-card, .hotel-card-item, .stat-card'
  ).forEach((el, i) => {
    if (!el.hasAttribute('data-3d-card')) {
      el.setAttribute('data-3d-card', '1');
      el.classList.add('tt-grid-card-reveal');
      el.style.animationDelay = (i % 8 * 0.07) + 's';
    }
  });

  // IntersectionObserver — trigger when element enters viewport
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('tt-revealed');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.tt-section-3d-reveal, .tt-grid-card-reveal').forEach(el => {
    if (!el.classList.contains('tt-revealed')) obs.observe(el);
  });
};

const initNavigation = () => {
  // Catch nav clicks
  document.querySelectorAll('[data-view]').forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const view = trigger.getAttribute('data-view');
      navigateTo(view);
      closeMobileDrawer();
    });
  });

  // Logo Brand redirect to home
  document.getElementById('nav-brand').addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo('home');
  });

  // Mobile menu events
  const drawer = document.getElementById('mobile-drawer');
  document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    drawer.classList.add('active');
  });
  document.getElementById('drawer-close').addEventListener('click', () => {
    drawer.classList.remove('active');
  });
  document.getElementById('drawer-login-btn').addEventListener('click', () => {
    drawer.classList.remove('active');
    openAuthModal();
  });
};

const closeMobileDrawer = () => {
  document.getElementById('mobile-drawer').classList.remove('active');
};

// -------------------------------------------------------------
// 4. Global Dynamic Autocomplete Search
// -------------------------------------------------------------
const initSearch = () => {
  const searchInput = document.getElementById('global-search-input');
  const suggestionsBox = document.getElementById('search-suggestions');
  const clearBtn = document.getElementById('search-clear-btn');

  // Search icon click → focus the input field
  const searchIcon = document.querySelector('.search-icon');
  if (searchIcon) {
    searchIcon.style.cursor = 'pointer';
    searchIcon.addEventListener('click', () => searchInput.focus());
  }

  searchInput.addEventListener('input', (e) => {
    const val = e.target.value.trim().toLowerCase();
    
    if (val === '') {
      suggestionsBox.classList.remove('active');
      clearBtn.style.visibility = 'hidden';
      return;
    }
    
    clearBtn.style.visibility = 'visible';
    
    // Search entries
    let results = [];
    
    // Search Countries
    STATE.countries.forEach(c => {
      if (c.name.toLowerCase().includes(val) || c.famousPlace.toLowerCase().includes(val) || (c.description && c.description.toLowerCase().includes(val))) {
        results.push({ type: 'Country', label: `${c.flag} ${c.name}`, data: c.id });
      }
    });

    // Search Hotels
    STATE.countries.forEach(c => {
      if (c.hotels) {
        c.hotels.forEach(h => {
          if (h.name.toLowerCase().includes(val) || (h.amenities && h.amenities.some(a => a.toLowerCase().includes(val)))) {
            results.push({ type: 'Hotel in ' + c.name, label: h.name, data: c.id });
          }
        });
      }
    });

    // Search Blogs
    STATE.blogs.forEach(b => {
      if (b.title.toLowerCase().includes(val) || (b.keywords && b.keywords.some(k => k.toLowerCase().includes(val)))) {
        results.push({ type: 'Travel Blog', label: b.title, data: b.id });
      }
    });

    // Render suggestions
    suggestionsBox.innerHTML = '';
    
    if (results.length === 0) {
      suggestionsBox.innerHTML = `<div class="search-item text-center">No results found for "${val}"</div>`;
    } else {
      results.slice(0, 5).forEach(item => {
        const row = document.createElement('div');
        row.className = 'search-item';
        row.innerHTML = `
          <div class="title">${item.label}</div>
          <div class="type">${item.type}</div>
        `;
        row.addEventListener('click', () => {
          suggestionsBox.classList.remove('active');
          searchInput.value = '';
          clearBtn.style.visibility = 'hidden';
          
          if (item.type === 'Travel Blog') {
            openBlogDetail(item.data);
          } else {
            openCountryDetail(item.data);
          }
        });
        suggestionsBox.appendChild(row);
      });
    }
    
    suggestionsBox.classList.add('active');
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    suggestionsBox.classList.remove('active');
    clearBtn.style.visibility = 'hidden';
    searchInput.focus();
  });

  // Close dropdown on click outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.header-search')) {
      suggestionsBox.classList.remove('active');
    }
  });
};


// -------------------------------------------------------------
// Toast Notification Helper
// -------------------------------------------------------------
const showToast = (message, type = 'success') => {
  // Remove existing toast
  const existing = document.getElementById('tt-toast');
  if (existing) existing.remove();

  const colors = {
    success: { bg: 'rgba(16,185,129,0.15)', border: '#10b981', icon: '✅' },
    error:   { bg: 'rgba(239,68,68,0.15)',  border: '#ef4444', icon: '❌' },
    info:    { bg: 'rgba(14,165,233,0.15)', border: '#0ea5e9', icon: 'ℹ️' }
  };
  const c = colors[type] || colors.success;

  const toast = document.createElement('div');
  toast.id = 'tt-toast';
  toast.style.cssText = `
    position: fixed; bottom: 2rem; right: 2rem; z-index: 9999;
    background: ${c.bg}; border: 1px solid ${c.border};
    backdrop-filter: blur(12px); border-radius: 12px;
    padding: 1rem 1.5rem; font-size: 0.95rem; font-weight: 600;
    color: var(--text-primary); box-shadow: 0 8px 32px rgba(0,0,0,0.3);
    display: flex; align-items: center; gap: 0.75rem;
    animation: slideInRight 0.4s cubic-bezier(0.34,1.56,0.64,1);
    max-width: 360px;
  `;
  toast.innerHTML = `<span style="font-size:1.2rem;">${c.icon}</span><span>${message}</span>`;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(20px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
};

// -------------------------------------------------------------
// 5. User Authentication Control
// -------------------------------------------------------------
const openAuthModal = (activeTab = 'login') => {
  const modal = document.getElementById('auth-modal');
  modal.classList.remove('hidden');
  switchAuthTab(activeTab);
};

const closeAuthModal = () => {
  document.getElementById('auth-modal').classList.add('hidden');
};

// Forgot Password flow state (demo only — no real email backend)
let activeResetEmail = null;
let activeResetCode = null;

const switchAuthTab = (tab) => {
  const loginTabBtn = document.getElementById('tab-login-btn');
  const signupTabBtn = document.getElementById('tab-signup-btn');
  const authTabsRow = document.querySelector('.auth-tabs');

  const panes = {
    login: document.getElementById('login-form'),
    signup: document.getElementById('signup-form'),
    forgot1: document.getElementById('forgot-password-form-step1'),
    forgot2: document.getElementById('forgot-password-form-step2'),
  };

  Object.values(panes).forEach(p => p.classList.remove('active'));
  if (panes[tab]) panes[tab].classList.add('active');

  if (tab === 'forgot1' || tab === 'forgot2') {
    authTabsRow.style.display = 'none';
  } else {
    authTabsRow.style.display = '';
    loginTabBtn.classList.toggle('active', tab === 'login');
    signupTabBtn.classList.toggle('active', tab === 'signup');
  }
};

const initAuth = () => {
  // ── USER MODAL ──
  document.getElementById('btn-login-trigger').addEventListener('click', () => openAuthModal('login'));
  document.getElementById('auth-modal-close').addEventListener('click', closeAuthModal);
  document.getElementById('tab-login-btn').addEventListener('click', () => switchAuthTab('login'));
  document.getElementById('tab-signup-btn').addEventListener('click', () => switchAuthTab('signup'));

  // Handle User Login (non-admin only)
  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value.trim();
    const errBox = document.getElementById('login-error-msg');

    const matchedUser = STATE.users.find(u => u.email === email && u.password === password && !u.isAdmin);

    if (matchedUser) {
      STATE.currentUser = matchedUser;
      localStorage.setItem('travel-trip-user', JSON.stringify(matchedUser));
      updateAuthUI();
      closeAuthModal();
      document.getElementById('login-form').reset();
      errBox.classList.add('hidden');
      showToast(`👋 Welcome back, ${matchedUser.name}!`, 'success');
      navigateTo('home');
    } else {
      // If they tried admin creds in user login, give helpful message
      const isAdminCred = STATE.users.find(u => u.email === email && u.password === password && u.isAdmin);
      if (isAdminCred) {
        errBox.textContent = '🔒 Admin accounts must use the Admin Login button.';
      } else {
        errBox.textContent = '❌ Invalid email or password. Please try again.';
      }
      errBox.classList.remove('hidden');
    }
  });

  // Handle Signup (users only, cannot create admin)
  document.getElementById('signup-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value.trim();
    const errBox = document.getElementById('signup-error-msg');

    if (STATE.users.some(u => u.email === email)) {
      errBox.classList.remove('hidden');
      return;
    }

    const newUser = { name, email, password, isAdmin: false };
    STATE.users.push(newUser);
    saveState('travel-trip-users', STATE.users);

    STATE.currentUser = newUser;
    localStorage.setItem('travel-trip-user', JSON.stringify(newUser));
    errBox.classList.add('hidden');
    updateAuthUI();
    closeAuthModal();
    document.getElementById('signup-form').reset();
    
    // Show success toast
    showToast(`🎉 Welcome, ${name}! Account created successfully.`, 'success');
    navigateTo('home');
  });

  // ── FORGOT PASSWORD FLOW (demo — no real email backend) ──
  document.getElementById('link-forgot-password').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('forgot-step1-error').classList.add('hidden');
    document.getElementById('forgot-email').value = document.getElementById('login-email').value || '';
    switchAuthTab('forgot1');
  });

  document.getElementById('link-back-to-login-1').addEventListener('click', (e) => {
    e.preventDefault();
    switchAuthTab('login');
  });
  document.getElementById('link-back-to-login-2').addEventListener('click', (e) => {
    e.preventDefault();
    switchAuthTab('login');
  });

  // Step 1: request reset code
  document.getElementById('forgot-password-form-step1').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('forgot-email').value.trim();
    const errBox = document.getElementById('forgot-step1-error');
    const user = STATE.users.find(u => u.email === email);

    if (!user) {
      errBox.textContent = '❌ No account found with this email.';
      errBox.classList.remove('hidden');
      return;
    }

    errBox.classList.add('hidden');
    activeResetEmail = email;
    activeResetCode = String(Math.floor(100000 + Math.random() * 900000));

    // No real email server is connected — show the code directly so the flow can be completed.
    document.getElementById('forgot-code-demo-note').textContent =
      `📧 Demo Mode: no email server is connected, so here's your reset code: ${activeResetCode}. (In production this would be emailed to ${email}.)`;
    document.getElementById('forgot-password-form-step1').reset();
    document.getElementById('forgot-code-input').value = '';
    document.getElementById('forgot-new-password').value = '';
    document.getElementById('forgot-confirm-password').value = '';
    document.getElementById('forgot-step2-error').classList.add('hidden');
    switchAuthTab('forgot2');
  });

  // Step 2: verify code + set new password
  document.getElementById('forgot-password-form-step2').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = document.getElementById('forgot-code-input').value.trim();
    const newPassword = document.getElementById('forgot-new-password').value;
    const confirmPassword = document.getElementById('forgot-confirm-password').value;
    const errBox = document.getElementById('forgot-step2-error');

    if (!activeResetCode || code !== activeResetCode) {
      errBox.textContent = '❌ Invalid reset code.';
      errBox.classList.remove('hidden');
      return;
    }
    if (newPassword.length < 6) {
      errBox.textContent = '❌ Password must be at least 6 characters.';
      errBox.classList.remove('hidden');
      return;
    }
    if (newPassword !== confirmPassword) {
      errBox.textContent = "❌ Passwords don't match.";
      errBox.classList.remove('hidden');
      return;
    }

    const user = STATE.users.find(u => u.email === activeResetEmail);
    if (!user) {
      errBox.textContent = '❌ Something went wrong — please restart the process.';
      errBox.classList.remove('hidden');
      return;
    }

    user.password = newPassword;
    saveState('travel-trip-users', STATE.users);

    // Clear reset state
    activeResetEmail = null;
    activeResetCode = null;
    errBox.classList.add('hidden');
    document.getElementById('forgot-password-form-step2').reset();

    showToast('✅ Password reset successfully! Please sign in.', 'success');
    switchAuthTab('login');
  });

  // ── ADMIN MODAL ──
  document.getElementById('btn-admin-login-trigger').addEventListener('click', () => {
    document.getElementById('admin-auth-modal').classList.remove('hidden');
    document.getElementById('admin-login-error').classList.add('hidden');
    document.getElementById('admin-login-form').reset();
  });

  document.getElementById('admin-auth-modal-close').addEventListener('click', () => {
    document.getElementById('admin-auth-modal').classList.add('hidden');
  });

  // Close admin modal on overlay click
  document.getElementById('admin-auth-modal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('admin-auth-modal')) {
      document.getElementById('admin-auth-modal').classList.add('hidden');
    }
  });

  // Handle Admin Login
  document.getElementById('admin-login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('admin-login-email').value.trim();
    const password = document.getElementById('admin-login-password').value.trim();
    const errBox = document.getElementById('admin-login-error');

    const adminUser = STATE.users.find(u => u.email === email && u.password === password && u.isAdmin === true);

    if (adminUser) {
      STATE.currentUser = adminUser;
      localStorage.setItem('travel-trip-user', JSON.stringify(adminUser));
      updateAuthUI();
      document.getElementById('admin-auth-modal').classList.add('hidden');
      document.getElementById('admin-login-form').reset();
      errBox.classList.add('hidden');
      navigateTo('admin');
    } else {
      errBox.classList.remove('hidden');
    }
  });

  // ── PROFILE DROPDOWN ──
  const avatar = document.getElementById('user-avatar-btn');
  const dropdown = document.getElementById('profile-dropdown-box');
  avatar.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdown.classList.toggle('active');
  });
  document.addEventListener('click', () => dropdown.classList.remove('active'));

  // My Bookings
  document.getElementById('btn-my-bookings').addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo('my-bookings');
  });

  // Logout
  document.getElementById('btn-logout').addEventListener('click', (e) => {
    e.preventDefault();
    handleLogout();
  });

  updateAuthUI();
};

const handleLogout = () => {
  STATE.currentUser = null;
  localStorage.removeItem('travel-trip-user');
  updateAuthUI();
  navigateTo('home');
};

const updateAuthUI = () => {
  const loginButtons = document.getElementById('auth-buttons');
  const userProfile = document.getElementById('user-profile-menu');
  const avatarBtn = document.getElementById('user-avatar-btn');
  const dropdownEmail = document.getElementById('dropdown-user-email');
  const adminLinks = document.querySelectorAll('.admin-link-wrapper');

  if (STATE.currentUser) {
    // Hide login buttons
    loginButtons.style.display = 'none';
    // Show profile menu as flex
    userProfile.style.display = 'flex';
    userProfile.style.alignItems = 'center';
    userProfile.style.position = 'relative';
    userProfile.classList.remove('hidden');
    
    // Reset dropdown to closed state (remove both active and hidden)
    const dropdownBox = document.getElementById('profile-dropdown-box');
    dropdownBox.classList.remove('hidden', 'active');

    avatarBtn.textContent = STATE.currentUser.name.charAt(0).toUpperCase();
    dropdownEmail.textContent = STATE.currentUser.isAdmin
      ? `🔐 ${STATE.currentUser.email}`
      : STATE.currentUser.email;

    if (STATE.currentUser.isAdmin) {
      document.body.classList.add('tt-admin-authed');
      adminLinks.forEach(wrapper => {
        wrapper.classList.remove('hidden');
        wrapper.style.display = '';
      });
    } else {
      document.body.classList.remove('tt-admin-authed');
      adminLinks.forEach(wrapper => {
        wrapper.classList.add('hidden');
        wrapper.style.display = 'none';
      });
    }
  } else {
    // Show login buttons
    loginButtons.style.display = 'flex';
    // Hide profile menu
    userProfile.style.display = 'none';
    userProfile.classList.add('hidden');
    document.body.classList.remove('tt-admin-authed');
    adminLinks.forEach(wrapper => {
      wrapper.classList.add('hidden');
      wrapper.style.display = 'none';
    });
  }
};

// -------------------------------------------------------------
// 6. Dynamic Grid & Component Rendering (20 Countries)
// -------------------------------------------------------------
const makeCountryCardHTML = (c) => {
  const price = c.studentPackage.price;
  const desc = c.description || '';
  
  return `
    <div class="country-card" onclick="openCountryDetail('${c.id}')">
      <div class="country-card-img-box">
        <img src="${c.image}" alt="${c.name}">
      </div>
      <div class="country-card-body">
        <div>
          <div class="country-title-row">
            <h3>${c.name}</h3>
            <span class="country-flag">${c.flag}</span>
          </div>
          <p class="country-desc">${desc}</p>
        </div>
        
        <div class="country-card-footer">
          <div class="price-box">
            <span class="price-lbl">Est. Visa Package</span>
            <div class="val">$${price}</div>
          </div>
          <button class="btn btn-outline" style="padding: 0.5rem 1rem; font-size: 0.8rem;">Explore</button>
        </div>
      </div>
    </div>
  `;
};

const renderCountryGrids = () => {
  const homeGrid = document.getElementById('home-destinations-grid');
  const allGrid = document.getElementById('all-destinations-grid');
  
  // Render home page (top 6 featured)
  homeGrid.innerHTML = '';
  STATE.countries.slice(0, 6).forEach(c => {
    homeGrid.innerHTML += makeCountryCardHTML(c);
  });

  // Render destinations page (All 20+ countries)
  renderAllDestinationsGrid(STATE.countries);
};

const renderAllDestinationsGrid = (countriesList) => {
  const allGrid = document.getElementById('all-destinations-grid');
  allGrid.innerHTML = '';
  
  if (countriesList.length === 0) {
    allGrid.innerHTML = `<div class="text-center w-full section-padding"><h3>No countries match your search filters.</h3></div>`;
    return;
  }
  
  countriesList.forEach(c => {
    allGrid.innerHTML += makeCountryCardHTML(c);
  });
};

const initDestinationFilters = () => {
  const searchBar = document.getElementById('country-filter-input');
  
  // Search filter
  searchBar.addEventListener('input', (e) => {
    const val = e.target.value.toLowerCase().trim();
    const activeFilterBtn = document.querySelector('.btn-filter.active');
    const categoryFilter = activeFilterBtn ? activeFilterBtn.getAttribute('data-filter') : 'all';
    
    applyFilters(val, categoryFilter);
  });

  // Tab filter triggers
  document.querySelectorAll('.btn-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.btn-filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const categoryFilter = btn.getAttribute('data-filter');
      const searchVal = searchBar.value.toLowerCase().trim();
      
      applyFilters(searchVal, categoryFilter);
    });
  });
};

const applyFilters = (searchVal, categoryFilter) => {
  let filtered = STATE.countries;
  
  // Name filter
  if (searchVal !== '') {
    filtered = filtered.filter(c => c.name.toLowerCase().includes(searchVal));
  }
  
  // Category filter
  if (categoryFilter === 'study') {
    filtered = filtered.filter(c => c.category === 'study');
  } else if (categoryFilter === 'leisure') {
    filtered = filtered.filter(c => c.category === 'leisure');
  }
  
  renderAllDestinationsGrid(filtered);
};

// -------------------------------------------------------------
// 7. Country Detail & Hotel Accordions with HD Carousels
// -------------------------------------------------------------
window.activeCountryIdForDetail = null;

// Best Time to Visit data — winter/summer recommendation per country
const SEASON_DATA = {
  germany:       { season: 'summer', reason: 'May–September brings mild, sunny days (15–25°C) ideal for sightseeing and outdoor festivals. December is also lovely for the famous Christmas markets, but summer is the top pick overall.' },
  switzerland:   { season: 'both',   reason: 'A true year-round destination: Winter (Dec–Mar) is unmatched for Alpine skiing, while Summer (Jun–Aug) is perfect for hiking and scenic lake trips.' },
  japan:         { season: 'winter', reason: 'Winter (Dec–Feb) offers clear skies, snow festivals in Hokkaido, and comfortable sightseeing weather. Summers are hot, humid, and can bring typhoons.' },
  canada:        { season: 'both',   reason: 'Summer (Jun–Aug) is best for exploring cities, national parks, and Niagara Falls, while Winter (Dec–Feb) is loved for world-class skiing in Whistler and Banff.' },
  unitedkingdom: { season: 'summer', reason: 'June–August brings the mildest, driest weather and the longest daylight hours, perfect for exploring London and the countryside.' },
  unitedstates:  { season: 'summer', reason: 'Summer (Jun–Aug) offers warm weather across most states, making it ideal for New York, LA, and national park road trips.' },
  australia:     { season: 'both',   reason: "Seasons are reversed here: their Summer (Dec–Feb) is best for beaches and the Great Barrier Reef, while their Winter (Jun–Aug) is mild and great for the Outback." },
  france:        { season: 'summer', reason: 'Summer (Jun–Aug) brings warm Mediterranean sun to the Riviera and lively outdoor cafés in Paris.' },
  italy:         { season: 'summer', reason: 'Summer (Jun–Aug) is peak season for the Amalfi Coast and island-hopping, with warm Mediterranean sunshine throughout.' },
  spain:         { season: 'summer', reason: 'Summer (Jun–Aug) offers the best beach weather along the Mediterranean coast and vibrant festival season.' },
  turkey:        { season: 'summer', reason: 'Summer (Jun–Aug) is ideal for the Aegean coast and hot air balloon rides over Cappadocia, with warm, dry weather.' },
  morocco:       { season: 'winter', reason: 'Winter (Nov–Mar) brings mild, pleasant temperatures — perfect for exploring Marrakech and the Sahara Desert, which gets extremely hot in summer.' },
  dubai:         { season: 'winter', reason: 'Winter (Oct–Apr) offers pleasant 20–30°C weather ideal for outdoor activities. Summer temperatures can exceed 40°C, making it very uncomfortable.' },
  singapore:     { season: 'both',   reason: 'Singapore is tropical year-round with no real winter or summer — the driest and most pleasant months are February to April.' },
  thailand:      { season: 'winter', reason: 'The cool, dry season (Nov–Feb) is the most comfortable time to visit, avoiding the intense heat and monsoon rains of summer months.' },
  bali:          { season: 'summer', reason: "Bali's dry season (Apr–Oct) overlaps with the northern summer, bringing sunny days and calm seas — the best time for beaches and temple visits." },
  newzealand:    { season: 'both',   reason: "Seasons are reversed here: their Summer (Dec–Feb) is best for hiking and beaches, while their Winter (Jun–Aug) is prime time for skiing in Queenstown." },
  netherlands:   { season: 'summer', reason: 'Summer (Jun–Aug) brings warm, long days perfect for cycling and canal cruises in Amsterdam, plus tulip season runs into early summer.' },
  norway:        { season: 'both',   reason: 'Winter (Sep–Mar) is famous for the Northern Lights and snowy fjords, while Summer (Jun–Aug) offers the magical Midnight Sun and mild hiking weather.' },
  greece:        { season: 'summer', reason: 'Summer (Jun–Aug) is peak season for the Greek islands, with warm Aegean waters and iconic sunsets in Santorini.' },
  portugal:      { season: 'summer', reason: 'Summer (Jun–Aug) offers warm coastal weather perfect for the Algarve beaches, though Portugal enjoys mild weather nearly year-round.' },
};

// Maps Open-Meteo WMO weather codes to an emoji + short description
const WEATHER_CODE_MAP = {
  0: ['☀️', 'Clear Sky'],
  1: ['🌤️', 'Mainly Clear'],
  2: ['⛅', 'Partly Cloudy'],
  3: ['☁️', 'Overcast'],
  45: ['🌫️', 'Foggy'],
  48: ['🌫️', 'Foggy'],
  51: ['🌦️', 'Light Drizzle'],
  53: ['🌦️', 'Drizzle'],
  55: ['🌦️', 'Heavy Drizzle'],
  56: ['🌧️', 'Freezing Drizzle'],
  57: ['🌧️', 'Freezing Drizzle'],
  61: ['🌧️', 'Light Rain'],
  63: ['🌧️', 'Rain'],
  65: ['🌧️', 'Heavy Rain'],
  66: ['🌧️', 'Freezing Rain'],
  67: ['🌧️', 'Freezing Rain'],
  71: ['❄️', 'Light Snow'],
  73: ['❄️', 'Snow'],
  75: ['❄️', 'Heavy Snow'],
  77: ['❄️', 'Snow Grains'],
  80: ['🌦️', 'Rain Showers'],
  81: ['🌦️', 'Rain Showers'],
  82: ['⛈️', 'Violent Showers'],
  85: ['🌨️', 'Snow Showers'],
  86: ['🌨️', 'Snow Showers'],
  95: ['⛈️', 'Thunderstorm'],
  96: ['⛈️', 'Thunderstorm w/ Hail'],
  99: ['⛈️', 'Thunderstorm w/ Hail'],
};

const fetchCountryWeather = async (country) => {
  const loadingEl = document.getElementById('weather-widget-loading');
  const contentEl = document.getElementById('weather-widget-content');
  const errorEl = document.getElementById('weather-widget-error');
  if (!loadingEl || !contentEl || !errorEl) return; // widget markup not present

  // Reset widget state for the newly opened country
  loadingEl.classList.remove('hidden');
  contentEl.classList.add('hidden');
  errorEl.classList.add('hidden');

  if (!country.weatherLat || !country.weatherLng) {
    loadingEl.classList.add('hidden');
    errorEl.classList.remove('hidden');
    return;
  }

  // Tag this request so an older, slower response can't overwrite a newer one
  // if the user quickly clicks between countries.
  const requestToken = country.id;
  fetchCountryWeather._activeToken = requestToken;

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${country.weatherLat}&longitude=${country.weatherLng}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Weather API error');
    const data = await res.json();

    // If the user has since navigated to a different country, ignore this stale response
    if (fetchCountryWeather._activeToken !== requestToken) return;

    const current = data.current;
    const [icon, condition] = WEATHER_CODE_MAP[current.weather_code] || ['🌡️', 'Unknown'];

    document.getElementById('weather-widget-icon').textContent = icon;
    document.getElementById('weather-widget-temp').textContent = `${Math.round(current.temperature_2m)}°C`;
    document.getElementById('weather-widget-condition').textContent = condition;
    document.getElementById('weather-widget-city').textContent = `📍 ${country.weatherCity}`;
    document.getElementById('weather-widget-feelslike').textContent = `${Math.round(current.apparent_temperature)}°C`;
    document.getElementById('weather-widget-wind').textContent = `${Math.round(current.wind_speed_10m)} km/h`;

    loadingEl.classList.add('hidden');
    contentEl.classList.remove('hidden');
  } catch (err) {
    if (fetchCountryWeather._activeToken !== requestToken) return;
    loadingEl.classList.add('hidden');
    errorEl.classList.remove('hidden');
  }
};

const openCountryDetail = (countryId) => {
  const country = STATE.countries.find(c => c.id === countryId);
  if (!country) return;

  window.activeCountryIdForDetail = countryId;
  
  // Dynamic header meta and title
  document.title = `${country.flag} Explore ${country.name} - 5-Star Hotels & Packages | Travel Trip`;
  
  // Inject details
  document.getElementById('country-detail-title').textContent = `${country.flag} ${country.name}`;
  document.getElementById('country-detail-desc').textContent = country.description;
  
  const banner = document.getElementById('country-detail-banner');
  banner.style.backgroundImage = `url(${country.image})`;

  // Spot details
  document.getElementById('country-detail-spot-img').src = country.famousPlaceImage;
  document.getElementById('country-detail-spot-name').textContent = country.famousPlace;

  // More Famous Places (additional landmarks worth visiting)
  const morePlacesChipsEl = document.getElementById('more-places-chips');
  const morePlacesSectionEl = document.getElementById('more-places-section');
  if (morePlacesChipsEl && morePlacesSectionEl) {
    if (country.morePlaces && country.morePlaces.length > 0) {
      morePlacesSectionEl.style.display = '';
      const hasImages = typeof country.morePlaces[0] === 'object';
      if (hasImages) {
        morePlacesChipsEl.className = 'more-places-cards';
        morePlacesChipsEl.innerHTML = country.morePlaces.map(p => `
          <div class="more-place-card">
            <img src="${p.image}" alt="${p.name}" loading="lazy">
            <span>📍 ${p.name}</span>
          </div>
        `).join('');
      } else {
        morePlacesChipsEl.className = 'more-places-chips';
        morePlacesChipsEl.innerHTML = country.morePlaces.map(p => `<span class="more-place-chip">📍 ${p}</span>`).join('');
      }
    } else {
      morePlacesSectionEl.style.display = 'none';
    }
  }

  // Best Time to Visit (Winter / Summer)
  const winterBadge = document.getElementById('season-badge-winter');
  const summerBadge = document.getElementById('season-badge-summer');
  const seasonReasonEl = document.getElementById('country-season-reason');
  const seasonInfo = SEASON_DATA[country.id];
  if (winterBadge && summerBadge && seasonReasonEl) {
    winterBadge.classList.remove('active');
    summerBadge.classList.remove('active');
    if (seasonInfo) {
      if (seasonInfo.season === 'winter' || seasonInfo.season === 'both') winterBadge.classList.add('active');
      if (seasonInfo.season === 'summer' || seasonInfo.season === 'both') summerBadge.classList.add('active');
      seasonReasonEl.textContent = seasonInfo.reason;
    } else {
      seasonReasonEl.textContent = 'Pleasant to visit year-round — no strong seasonal preference.';
    }
  }

  // Live Weather Widget
  fetchCountryWeather(country);

  // Render Perks lists
  renderPerksList('student-perks-list', country.studentPackage.perks);
  renderPerksList('family-perks-list', country.familyPackage.perks);
  renderPerksList('friends-perks-list', country.friendsPackage.perks);

  // Injected prices
  document.querySelector('#pkg-content-student .price-value').textContent = `$${country.studentPackage.price}`;
  document.querySelector('#pkg-content-family .price-value').textContent = `$${country.familyPackage.price}`;
  document.querySelector('#pkg-content-friends .price-value').textContent = `$${country.friendsPackage.price}`;

  // Honeymoon Package — only shown for select romantic countries
  const honeymoonTabBtn = document.getElementById('pkg-tab-honeymoon');
  const honeymoonPane = document.getElementById('pkg-content-honeymoon');
  if (honeymoonTabBtn && honeymoonPane) {
    if (country.honeymoonPackage) {
      honeymoonTabBtn.classList.remove('hidden');
      renderPerksList('honeymoon-perks-list', country.honeymoonPackage.perks);
      document.querySelector('#pkg-content-honeymoon .price-value').textContent = `$${country.honeymoonPackage.price}`;
    } else {
      honeymoonTabBtn.classList.add('hidden');
      // If this tab was left active from a previous country, fall back to Student tab
      if (honeymoonTabBtn.classList.contains('active') || honeymoonPane.classList.contains('active')) {
        document.querySelectorAll('.pkg-tab').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.pkg-tab-pane').forEach(pane => pane.classList.remove('active'));
        document.querySelector('.pkg-tab[data-tab="student"]').classList.add('active');
        document.getElementById('pkg-content-student').classList.add('active');
      }
    }
  }


  // Universities Render (only for study countries or countries with colleges data)
  const collegesContainer = document.getElementById('country-colleges-container');
  if (country.colleges && country.colleges.length > 0) {
    collegesContainer.classList.remove('hidden');
    const collegesList = document.getElementById('country-colleges-list');
    collegesList.innerHTML = '';
    country.colleges.forEach(col => {
      collegesList.innerHTML += `
        <div class="college-card">
          <h5>${col.name}</h5>
          <p>📍 ${col.city} &bull; ⭐ QS Rating: ${col.rating}</p>
          <p class="text-accent" style="font-weight:600; font-size: 0.8rem; margin-top:0.25rem;">Fee: ${col.fee}</p>
        </div>
      `;
    });
  } else {
    collegesContainer.classList.add('hidden');
  }

  // Render 5 Hotels accordion
  const hotelsAccordion = document.getElementById('country-hotels-accordion');
  hotelsAccordion.innerHTML = '';
  
  country.hotels.forEach((hotel, idx) => {
    const amenitiesTags = hotel.amenities.map(a => `<span class="hotel-amenity-tag">${a}</span>`).join('');
    
    // Slideshow images (Corridor, Pool, Room, dining, lobby etc.)
    const slidesHTML = `
      <div class="hotel-slide">
        <img src="${hotel.images.main}" alt="Hotel exterior">
        <span class="hotel-slide-lbl">🏨 Main View</span>
      </div>
      <div class="hotel-slide">
        <img src="${hotel.images.room}" alt="Bedroom">
        <span class="hotel-slide-lbl">🛏️ Premium Suite Room</span>
      </div>
      <div class="hotel-slide">
        <img src="${hotel.images.washroom}" alt="Bathroom">
        <span class="hotel-slide-lbl">🧼 Washroom / Bathroom</span>
      </div>
      <div class="hotel-slide">
        <img src="${hotel.images.corridor}" alt="Corridor">
        <span class="hotel-slide-lbl">🚪 Guest Corridor</span>
      </div>
      <div class="hotel-slide">
        <img src="${hotel.images.pool}" alt="Swimming Pool">
        <span class="hotel-slide-lbl">🏊 Swimming Pool</span>
      </div>
      <div class="hotel-slide">
        <img src="${hotel.images.lobby}" alt="Lobby">
        <span class="hotel-slide-lbl">🛎️ Hotel Reception Lobby</span>
      </div>
      <div class="hotel-slide">
        <img src="${hotel.images.dining}" alt="Fine Dining">
        <span class="hotel-slide-lbl">🍽️ Fine Dining Room</span>
      </div>
    `;

    hotelsAccordion.innerHTML += `
      <div class="hotel-item" id="hotel-node-${hotel.id}">
        <div class="hotel-item-header" onclick="toggleHotelAccordion('${hotel.id}')">
          <div class="hotel-header-info">
            <h4>${hotel.name}</h4>
            <div class="hotel-rating-stars">⭐⭐⭐⭐⭐ <span style="color:var(--text-muted); font-size:0.75rem;">(5-Star Hotel)</span></div>
          </div>
          <div class="hotel-header-pricing">
            <div>
              <span style="font-size:0.7rem; color:var(--text-muted); display:block;">Starting</span>
              <span class="price">$${hotel.pricePerNight}</span> <span style="font-size:0.75rem; color:var(--text-muted);">/ night</span>
            </div>
            <svg class="chevron-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </div>
        </div>
        <div class="hotel-item-body">
          <div class="hotel-body-inner">
            <p class="hotel-desc">${hotel.description}</p>
            <div class="hotel-amenities-row">
              ${amenitiesTags}
            </div>
            
            <h5 class="hotel-gallery-heading">🖼️ HD Gallery (Corridors, Washrooms, Pools, Dining)</h5>
            <div class="hotel-carousel-wrapper">
              <div class="hotel-images-slider">
                ${slidesHTML}
              </div>
            </div>

            <div class="hotel-contact-row" style="margin-bottom: 1.5rem;">
              <div>
                <h5>📞 Hotel Helpdesk (Direct Booking Line)</h5>
                <span class="hotel-phone-num">${hotel.phone}</span>
              </div>
              <a href="tel:${hotel.phone.replace(/\s+/g, '')}" class="btn btn-outline" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">Call Now</a>
            </div>

            <button class="btn btn-accent w-full" onclick="triggerBookingSetup('${hotel.id}')">Book Packages at this Hotel &rarr;</button>
          </div>
        </div>
      </div>
    `;
  });

  // Switch to country detail view
  navigateTo('country-detail');
};

const renderPerksList = (elementId, perks) => {
  const container = document.getElementById(elementId);
  container.innerHTML = '';
  perks.forEach(p => {
    container.innerHTML += `<li>${p}</li>`;
  });
};

const toggleHotelAccordion = (hotelId) => {
  const items = document.querySelectorAll('.hotel-item');
  const targetNode = document.getElementById(`hotel-node-${hotelId}`);
  const isCurrentlyActive = targetNode.classList.contains('active');

  items.forEach(node => node.classList.remove('active'));

  if (!isCurrentlyActive) {
    targetNode.classList.add('active');
  }
};

const initCountryDetailTabs = () => {
  // Back button routing
  document.querySelector('.btn-back-to-destinations').addEventListener('click', () => {
    navigateTo('destinations');
  });

  // Category Tabs click listeners inside country detail
  document.querySelectorAll('.pkg-tab').forEach(tabBtn => {
    tabBtn.addEventListener('click', () => {
      document.querySelectorAll('.pkg-tab').forEach(btn => btn.classList.remove('active'));
      tabBtn.classList.add('active');

      const targetPane = tabBtn.getAttribute('data-tab');
      document.querySelectorAll('.pkg-tab-pane').forEach(pane => pane.classList.remove('active'));
      document.getElementById(`pkg-content-${targetPane}`).classList.add('active');
    });
  });
};

// -------------------------------------------------------------
// 8. Multi-Step Booking & Simulated Payment Integration
// -------------------------------------------------------------
let activeBookingConfig = {
  country: null,
  hotel: null,
  packageType: 'student',
  packagePrice: 0,
  step: 1,
  appliedCoupon: null
};

const triggerBookingSetup = (hotelId) => {
  if (!STATE.currentUser) {
    alert("Please Sign In or Register to book a premium trip package!");
    openAuthModal('login');
    return;
  }

  const country = STATE.countries.find(c => c.id === window.activeCountryIdForDetail);
  const hotel = country.hotels.find(h => h.id === hotelId);
  const activePkgTab = document.querySelector('.pkg-tab.active').getAttribute('data-tab');
  
  let price = 0;
  let label = '';
  if (activePkgTab === 'student') {
    price = parseFloat(country.studentPackage.price.replace(',', ''));
    label = 'Student Package Assistance';
  } else if (activePkgTab === 'family') {
    price = parseFloat(country.familyPackage.price.replace(',', ''));
    label = 'Luxury Family Package';
  } else if (activePkgTab === 'honeymoon' && country.honeymoonPackage) {
    price = parseFloat(country.honeymoonPackage.price.replace(',', ''));
    label = 'Honeymoon Package';
  } else {
    price = parseFloat(country.friendsPackage.price.replace(',', ''));
    label = 'Friends Group Package';
  }

  activeBookingConfig = {
    country: country,
    hotel: hotel,
    packageType: label,
    packagePrice: price,
    step: 1,
    appliedCoupon: null
  };

  // Reset coupon UI for a fresh booking session
  const couponInputEl = document.getElementById('booking-coupon-input');
  if (couponInputEl) couponInputEl.value = '';
  const couponFeedbackEl = document.getElementById('coupon-feedback-text');
  if (couponFeedbackEl) { couponFeedbackEl.textContent = ''; couponFeedbackEl.className = 'coupon-feedback-text'; }
  const discountRowEl = document.getElementById('coupon-discount-row');
  if (discountRowEl) discountRowEl.style.display = 'none';

  // Populate booking modal fields
  document.getElementById('booking-package-summary').textContent = `${country.flag} ${country.name} - ${label}`;
  
  // Populate hotel selection list in booking dropdown
  const hotelDropdown = document.getElementById('booking-hotel-select');
  hotelDropdown.innerHTML = '';
  country.hotels.forEach(h => {
    hotelDropdown.innerHTML += `<option value="${h.id}" ${h.id === hotelId ? 'selected' : ''}>${h.name} (+$0)</option>`;
  });

  // Calculate pricing estimates
  updateBookingPriceEstimates();

  // Reset steps
  setBookingStep(1);

  // Show Modal
  document.getElementById('booking-modal').classList.remove('hidden');
};

const setBookingStep = (step) => {
  activeBookingConfig.step = step;
  
  // Hide/Show step panels
  document.querySelectorAll('.booking-step').forEach((el, idx) => {
    if (idx + 1 === step) {
      el.classList.add('active');
    } else {
      el.classList.remove('active');
    }
  });

  // Update Progress Line indicators
  document.querySelectorAll('.step-indicator').forEach((el, idx) => {
    if (idx + 1 <= step) {
      el.classList.add('active');
    } else {
      el.classList.remove('active');
    }
  });
};

// Computes the discount amount (in $) for the currently applied coupon against a given subtotal
const computeCouponDiscount = (subtotal) => {
  const coupon = activeBookingConfig.appliedCoupon;
  if (!coupon) return 0;
  let discount = coupon.type === 'percent' ? (subtotal * coupon.value / 100) : coupon.value;
  if (discount > subtotal) discount = subtotal; // never exceed subtotal
  return discount;
};

const updateBookingPriceEstimates = () => {
  const travelersQty = parseInt(document.getElementById('booking-qty').value) || 1;
  const subtotal = activeBookingConfig.packagePrice * travelersQty;
  const discount = computeCouponDiscount(subtotal);
  const finalTotal = subtotal - discount;

  document.getElementById('booking-price-estimate').textContent = `$${subtotal.toLocaleString()}`;
  document.getElementById('booking-checkout-total').textContent = `$${finalTotal.toLocaleString()}`;

  const discountRow = document.getElementById('coupon-discount-row');
  const discountAmountEl = document.getElementById('booking-discount-amount');
  if (discountRow && discountAmountEl) {
    if (discount > 0) {
      discountRow.style.display = 'flex';
      discountAmountEl.textContent = `-$${discount.toLocaleString()}`;
    } else {
      discountRow.style.display = 'none';
    }
  }
};

// Validates and applies a coupon code entered by the user at checkout
const applyCouponCode = () => {
  const input = document.getElementById('booking-coupon-input');
  const feedbackEl = document.getElementById('coupon-feedback-text');
  const code = input.value.trim().toUpperCase();

  const setFeedback = (msg, isError) => {
    feedbackEl.textContent = msg;
    feedbackEl.className = 'coupon-feedback-text ' + (isError ? 'error' : 'success');
  };

  if (!code) { setFeedback('Please enter a coupon code.', true); return; }

  const coupon = STATE.coupons.find(c => c.code === code);
  if (!coupon) { setFeedback('❌ Invalid coupon code.', true); return; }
  if (!coupon.active) { setFeedback('❌ This coupon is no longer active.', true); return; }
  if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date(new Date().toDateString())) {
    setFeedback('❌ This coupon has expired.', true); return;
  }
  if (coupon.maxUses > 0 && (coupon.usedCount || 0) >= coupon.maxUses) {
    setFeedback('❌ This coupon has reached its usage limit.', true); return;
  }

  const travelersQty = parseInt(document.getElementById('booking-qty').value) || 1;
  const subtotal = activeBookingConfig.packagePrice * travelersQty;
  if (coupon.minPurchase > 0 && subtotal < coupon.minPurchase) {
    setFeedback(`❌ This coupon requires a minimum purchase of $${coupon.minPurchase.toLocaleString()}.`, true);
    return;
  }

  activeBookingConfig.appliedCoupon = coupon;
  const discountLabel = coupon.type === 'percent' ? `${coupon.value}% off` : `$${coupon.value} off`;
  setFeedback(`✅ Coupon applied — ${discountLabel}!`, false);
  updateBookingPriceEstimates();
};

const initBookingCheckout = () => {
  // Close triggers
  document.getElementById('booking-modal-close').addEventListener('click', () => {
    document.getElementById('booking-modal').classList.add('hidden');
  });

  // Listeners for quantity changes
  document.getElementById('booking-qty').addEventListener('input', updateBookingPriceEstimates);

  // Hotel selector change checks
  document.getElementById('booking-hotel-select').addEventListener('change', (e) => {
    const selectedHotelId = e.target.value;
    activeBookingConfig.hotel = activeBookingConfig.country.hotels.find(h => h.id === selectedHotelId);
  });

  // Apply coupon code
  document.getElementById('btn-apply-coupon')?.addEventListener('click', applyCouponCode);
  document.getElementById('booking-coupon-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); applyCouponCode(); }
  });

  // Wizard Flow control
  document.getElementById('btn-step1-next').addEventListener('click', () => {
    const depDate = document.getElementById('booking-date').value;
    if (!depDate) {
      alert("Please select a departure date!");
      return;
    }
    
    // Auto populate traveler name with user account name
    document.getElementById('traveler-name').value = STATE.currentUser.name;
    setBookingStep(2);
  });

  document.getElementById('btn-step2-back').addEventListener('click', () => setBookingStep(1));
  
  document.getElementById('btn-step2-next').addEventListener('click', () => {
    const name = document.getElementById('traveler-name').value.trim();
    const passport = document.getElementById('traveler-passport').value.trim();
    const phone = document.getElementById('traveler-phone').value.trim();

    if (!name || !passport || !phone) {
      alert("Please fill in passport details and contact info!");
      return;
    }
    setBookingStep(3);
  });

  document.getElementById('btn-step3-back').addEventListener('click', () => setBookingStep(2));

  // Payment method selection tabs inside step 3
  document.querySelectorAll('.payment-tab').forEach(tabBtn => {
    tabBtn.addEventListener('click', () => {
      document.querySelectorAll('.payment-tab').forEach(btn => btn.classList.remove('active'));
      tabBtn.classList.add('active');

      const payMethod = tabBtn.getAttribute('data-pay');
      document.querySelectorAll('.pay-pane').forEach(pane => pane.classList.remove('active'));
      document.getElementById(`pay-pane-${payMethod}`).classList.add('active');
    });
  });

  // Confirm booking payment
  document.getElementById('btn-pay-now').addEventListener('click', () => {
    processSimulatedBooking();
  });
};

const processSimulatedBooking = () => {
  const travelersQty = parseInt(document.getElementById('booking-qty').value) || 1;
  const subtotal = activeBookingConfig.packagePrice * travelersQty;
  const discount = computeCouponDiscount(subtotal);
  const totalPrice = subtotal - discount;
  const depDate = document.getElementById('booking-date').value;
  const selectedPayTab = document.querySelector('.payment-tab.active');
  const payMethod = selectedPayTab ? selectedPayTab.textContent : 'Card';

  const bookingId = `TT-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  const newBooking = {
    id: bookingId,
    userEmail: STATE.currentUser.email,
    countryName: activeBookingConfig.country.name,
    packageType: activeBookingConfig.packageType,
    hotelName: activeBookingConfig.hotel.name,
    travelers: travelersQty,
    departureDate: depDate,
    totalPrice: totalPrice,
    paymentMethod: payMethod,
    couponCode: activeBookingConfig.appliedCoupon ? activeBookingConfig.appliedCoupon.code : null,
    status: 'pending' // pending approval from Admin panel!
  };

  STATE.bookings.push(newBooking);
  saveState('travel-trip-bookings', STATE.bookings);

  // Increment usage count on the applied coupon, if any
  if (activeBookingConfig.appliedCoupon) {
    const couponRef = STATE.coupons.find(c => c.code === activeBookingConfig.appliedCoupon.code);
    if (couponRef) {
      couponRef.usedCount = (couponRef.usedCount || 0) + 1;
      saveCoupons();
    }
  }

  // Close modals
  document.getElementById('booking-modal').classList.add('hidden');
  
  alert(`🎉 Booking Successful!\nYour Booking ID is ${bookingId}.\nYour payment via ${payMethod} is being processed. View status in dashboard.`);
  
  navigateTo('my-bookings');
};

// -------------------------------------------------------------
// 9. Client Dashboard: Bookings Tracker
// -------------------------------------------------------------
const renderUserBookings = () => {
  const container = document.getElementById('user-bookings-container');
  container.innerHTML = '';

  const userBookings = STATE.bookings.filter(b => b.userEmail === STATE.currentUser.email);

  if (userBookings.length === 0) {
    container.innerHTML = `
      <div class="text-center section-padding w-full">
        <h3>You have no active tour bookings yet!</h3>
        <p style="color:var(--text-secondary); margin-bottom: 2rem;">Explore 20 countries and book 5-star packages to view details.</p>
        <button class="btn btn-primary" onclick="navigateTo('destinations')">Book Now</button>
      </div>
    `;
    return;
  }

  userBookings.forEach(b => {
    let statusText;
    if (b.status === 'cancelled') statusText = 'Cancelled';
    else if (b.status === 'confirmed') statusText = 'Confirmed & Active';
    else statusText = 'Pending Verification';

    let cancelActionHtml;
    if (b.status === 'cancelled') {
      cancelActionHtml = '';
    } else if (b.cancellationRequested) {
      cancelActionHtml = `<span class="cancellation-requested-badge">⏳ Cancellation Requested</span>`;
    } else {
      cancelActionHtml = `<button class="btn btn-outline text-danger" style="margin-top:0.75rem;padding:0.5rem 1rem;font-size:0.82rem;" onclick="requestCancellation('${b.id}')">🚫 Request Cancellation</button>`;
    }

    container.innerHTML += `
      <div class="user-booking-card">
        <div class="user-booking-card-left">
          <span class="badge badge-accent">${b.id}</span>
          <h3>${b.countryName} - ${b.packageType}</h3>
          <p>🏨 ${b.hotelName}</p>
          <p>📅 Departure: <strong>${b.departureDate}</strong> &bull; 👥 Travelers: <strong>${b.travelers} Guest(s)</strong></p>
          <p>💳 Payment Mode: <strong>${b.paymentMethod}</strong></p>
        </div>
        <div class="user-booking-card-right">
          <span class="price">$${b.totalPrice.toLocaleString()}</span>
          <span class="status-badge ${b.status}">${statusText}</span>
          <button class="btn btn-primary" style="margin-top:0.75rem;padding:0.5rem 1rem;font-size:0.82rem;display:flex;align-items:center;gap:0.4rem;" onclick="printTravelID('${b.id}')">🪪 Print Travel ID Card</button>
          ${cancelActionHtml}
        </div>
      </div>
    `;
  });
};

// User requests cancellation of a booking — admin must approve it
const requestCancellation = (bookingId) => {
  const booking = STATE.bookings.find(b => b.id === bookingId);
  if (!booking) return;
  if (!confirm(`Request cancellation for booking ${bookingId}?\n\nOur team will review this and process a refund if applicable.`)) return;

  booking.cancellationRequested = true;
  saveState('travel-trip-bookings', STATE.bookings);
  renderUserBookings();

  if (typeof showToast === 'function') {
    showToast('🚫 Cancellation request sent — we\'ll review it shortly.', 'info');
  }
};

// -------------------------------------------------------------
// Community — travel experience sharing feed
// -------------------------------------------------------------
const MAX_COMMUNITY_IMAGE_BYTES = 700 * 1024; // ~700KB after compression
let pendingCommunityImage = null; // base64 string of the currently selected image

const loadCommunityPosts = () => {
  try { return JSON.parse(localStorage.getItem('travel-trip-community-posts')) || []; }
  catch (e) { return []; }
};
const saveCommunityPosts = (posts) => {
  localStorage.setItem('travel-trip-community-posts', JSON.stringify(posts));
};

const timeAgo = (isoString) => {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(isoString).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

// Compress an uploaded image via canvas before storing as base64 (keeps localStorage light)
const compressImageFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const MAX_W = 1000;
        const scale = Math.min(1, MAX_W / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        // Try progressively lower quality until under the size limit
        let quality = 0.8;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > MAX_COMMUNITY_IMAGE_BYTES * 1.37 && quality > 0.3) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        resolve(dataUrl);
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const populateCommunityCountryDropdowns = () => {
  const options = STATE.countries.map(c => `<option value="${c.name}">${c.flag} ${c.name}</option>`).join('');
  const tagSelect = document.getElementById('community-country-tag');
  const filterSelect = document.getElementById('community-filter-country');
  if (tagSelect && tagSelect.children.length <= 1) tagSelect.insertAdjacentHTML('beforeend', options);
  if (filterSelect && filterSelect.children.length <= 1) filterSelect.insertAdjacentHTML('beforeend', options);
};

const renderCommunityFeed = () => {
  const feedEl = document.getElementById('community-feed');
  const emptyNote = document.getElementById('community-empty-note');
  if (!feedEl) return;

  const filterCountry = document.getElementById('community-filter-country').value;
  let posts = loadCommunityPosts().slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (filterCountry) posts = posts.filter(p => p.countryTag === filterCountry);

  if (posts.length === 0) {
    feedEl.innerHTML = '';
    emptyNote.classList.remove('hidden');
    return;
  }
  emptyNote.classList.add('hidden');

  const currentEmail = STATE.currentUser ? STATE.currentUser.email : null;
  const isAdmin = STATE.currentUser && STATE.currentUser.isAdmin;

  feedEl.innerHTML = posts.map(post => {
    const liked = currentEmail && post.likes.includes(currentEmail);
    const canDelete = currentEmail && (post.authorEmail === currentEmail || isAdmin);
    return `
      <div class="community-post-card" data-post-id="${post.id}">
        <div class="community-post-head">
          <span class="community-avatar">${post.authorName.charAt(0).toUpperCase()}</span>
          <div class="community-post-meta">
            <div class="community-post-author">${escapeCommunityHtml(post.authorName)}</div>
            <div class="community-post-time">${timeAgo(post.createdAt)}</div>
          </div>
          ${post.countryTag ? `<span class="community-post-country-tag">📍 ${post.countryTag}</span>` : ''}
          ${canDelete ? `<button class="community-post-delete" title="Delete post" onclick="deleteCommunityPost('${post.id}')">&times;</button>` : ''}
        </div>
        ${post.text ? `<p class="community-post-text">${escapeCommunityHtml(post.text)}</p>` : ''}
        ${post.image ? `<img src="${post.image}" class="community-post-img" alt="Travel photo" loading="lazy">` : ''}
        <div class="community-post-actions">
          <button class="community-like-btn ${liked ? 'liked' : ''}" onclick="toggleCommunityLike('${post.id}')">
            <span class="heart-icon">${liked ? '❤️' : '🤍'}</span> <span>${post.likes.length}</span>
          </button>
        </div>
      </div>
    `;
  }).join('');
};

const escapeCommunityHtml = (str) => {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
};

const toggleCommunityLike = (postId) => {
  if (!STATE.currentUser) { openAuthModal('login'); return; }
  const posts = loadCommunityPosts();
  const post = posts.find(p => p.id === postId);
  if (!post) return;

  const idx = post.likes.indexOf(STATE.currentUser.email);
  if (idx > -1) post.likes.splice(idx, 1);
  else post.likes.push(STATE.currentUser.email);

  saveCommunityPosts(posts);
  renderCommunityFeed();
};

const deleteCommunityPost = (postId) => {
  if (!confirm('Delete this post? This cannot be undone.')) return;
  let posts = loadCommunityPosts();
  posts = posts.filter(p => p.id !== postId);
  saveCommunityPosts(posts);
  renderCommunityFeed();
  if (typeof showToast === 'function') showToast('🗑️ Post deleted', 'info');
};

const resetCommunityComposer = () => {
  const textEl = document.getElementById('community-post-text');
  const previewEl = document.getElementById('community-image-preview');
  const labelText = document.getElementById('community-image-label-text');
  const charCount = document.getElementById('community-char-count');
  if (textEl) textEl.value = '';
  if (previewEl) { previewEl.src = ''; previewEl.classList.add('hidden'); }
  if (labelText) labelText.textContent = 'Add a photo';
  if (charCount) charCount.textContent = '0 / 500';
  document.getElementById('community-country-tag').value = '';
  pendingCommunityImage = null;
};

const renderCommunityPage = () => {
  populateCommunityCountryDropdowns();

  const loggedInBox = document.getElementById('community-composer-logged-in');
  const loggedOutBox = document.getElementById('community-composer-logged-out');
  if (STATE.currentUser) {
    loggedInBox.classList.remove('hidden');
    loggedOutBox.classList.add('hidden');
    document.getElementById('community-composer-avatar').textContent = STATE.currentUser.name.charAt(0).toUpperCase();
  } else {
    loggedInBox.classList.add('hidden');
    loggedOutBox.classList.remove('hidden');
  }

  renderCommunityFeed();
};

const initCommunityEvents = () => {
  const textEl = document.getElementById('community-post-text');
  const charCount = document.getElementById('community-char-count');
  textEl?.addEventListener('input', () => {
    charCount.textContent = `${textEl.value.length} / 500`;
  });

  document.getElementById('community-image-upload')?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { alert('Please select an image file.'); return; }

    const labelText = document.getElementById('community-image-label-text');
    labelText.textContent = 'Processing…';
    try {
      const compressed = await compressImageFile(file);
      pendingCommunityImage = compressed;
      const previewEl = document.getElementById('community-image-preview');
      previewEl.src = compressed;
      previewEl.classList.remove('hidden');
      labelText.textContent = '✅ Photo selected';
    } catch (err) {
      alert('Could not process that image — please try a different photo.');
      labelText.textContent = 'Add a photo';
    }
  });

  document.getElementById('btn-community-post')?.addEventListener('click', () => {
    if (!STATE.currentUser) { openAuthModal('login'); return; }

    const text = document.getElementById('community-post-text').value.trim();
    const countryTag = document.getElementById('community-country-tag').value;

    if (!text && !pendingCommunityImage) {
      alert('Write something or add a photo to share your experience.');
      return;
    }

    const posts = loadCommunityPosts();
    posts.push({
      id: 'post-' + Date.now(),
      authorEmail: STATE.currentUser.email,
      authorName: STATE.currentUser.name,
      text,
      image: pendingCommunityImage,
      countryTag,
      likes: [],
      createdAt: new Date().toISOString(),
    });
    saveCommunityPosts(posts);

    resetCommunityComposer();
    renderCommunityFeed();

    if (typeof showToast === 'function') showToast('✅ Your story is live!', 'success');
  });

  document.getElementById('community-filter-country')?.addEventListener('change', renderCommunityFeed);

  document.getElementById('community-login-prompt-link')?.addEventListener('click', (e) => {
    e.preventDefault();
    openAuthModal('login');
  });
};

// Print Travel ID Card
const printTravelID = (bookingId) => {
  const b = STATE.bookings.find(bk => bk.id === bookingId);
  if (!b) return;
  const statusText = b.status === 'confirmed' ? '✅ Confirmed & Active' : '⏳ Pending Verification';
  const user = STATE.currentUser;
  const printDate = new Date().toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' });
  const statusColor = b.status === 'confirmed' ? '#10b981' : '#fbbf24';
  const statusBg = b.status === 'confirmed' ? 'rgba(16,185,129,0.15)' : 'rgba(251,191,36,0.15)';
  const statusBorder = b.status === 'confirmed' ? 'rgba(16,185,129,0.5)' : 'rgba(251,191,36,0.5)';
  const win = window.open('', '_blank', 'width=750,height=560');
  win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Travel ID — ${b.id}</title>
  <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Segoe UI',sans-serif;background:#f0f4f8;display:flex;justify-content:center;align-items:center;min-height:100vh;padding:20px}.card{width:680px;background:linear-gradient(135deg,#0a192f,#172a45,#0a192f);border-radius:20px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.4);color:#fff;position:relative}.card-top{background:linear-gradient(90deg,#64ffda,#0ea5e9);padding:14px 28px;display:flex;justify-content:space-between;align-items:center}.brand{font-size:1.3rem;font-weight:800;color:#0a192f;letter-spacing:1px}.doc-type{font-size:.78rem;font-weight:700;color:#0a192f;opacity:.7;text-transform:uppercase;letter-spacing:2px}.card-body{padding:24px 28px;display:flex;gap:24px}.avatar{width:90px;height:90px;background:rgba(100,255,218,.08);border:2px solid rgba(100,255,218,.4);border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:3rem;flex-shrink:0}.info{flex:1}.info h2{font-size:1.3rem;font-weight:800;color:#64ffda;margin-bottom:4px}.email{font-size:.8rem;color:rgba(255,255,255,.5);margin-bottom:14px}.info-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.info-item label{font-size:.68rem;text-transform:uppercase;letter-spacing:1px;color:rgba(255,255,255,.4);display:block;margin-bottom:2px}.info-item span{font-size:.88rem;font-weight:600;color:#f8fafc}.divider{height:1px;background:rgba(100,255,218,.12);margin:16px 28px}.card-footer{padding:0 28px 20px;display:flex;justify-content:space-between;align-items:center}.booking-id{font-size:.72rem;color:rgba(255,255,255,.3)}.booking-id strong{color:#64ffda;font-size:.9rem;letter-spacing:2px}.watermark{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-30deg);font-size:5rem;opacity:.03;font-weight:900;color:#fff;pointer-events:none;white-space:nowrap}.print-btn{margin:20px auto;display:block;padding:10px 32px;background:linear-gradient(135deg,#64ffda,#0ea5e9);border:none;border-radius:30px;font-size:1rem;font-weight:700;color:#0a192f;cursor:pointer}@media print{body{background:#fff}.print-btn{display:none}}</style>
  </head><body><div><div class="card"><div class="watermark">TRAVEL TRIP</div>
  <div class="card-top"><div class="brand">✈️ TravelTrip</div><div class="doc-type">Official Travel ID Card</div></div>
  <div class="card-body"><div class="avatar">🧳</div><div class="info">
  <h2>${user?.name || user?.email?.split('@')[0] || 'Traveler'}</h2>
  <div class="email">${user?.email || ''}</div>
  <div class="info-grid">
  <div class="info-item"><label>Destination</label><span>${b.countryName}</span></div>
  <div class="info-item"><label>Package</label><span>${b.packageType}</span></div>
  <div class="info-item"><label>Hotel</label><span>${b.hotelName}</span></div>
  <div class="info-item"><label>Departure</label><span>${b.departureDate}</span></div>
  <div class="info-item"><label>Travelers</label><span>${b.travelers} Guest(s)</span></div>
  <div class="info-item"><label>Total Price</label><span>$${b.totalPrice.toLocaleString()}</span></div>
  </div></div></div><div class="divider"></div>
  <div class="card-footer">
  <div class="booking-id">Booking ID<br><strong>${b.id}</strong></div>
  <div style="padding:6px 18px;border-radius:30px;font-size:.82rem;font-weight:700;background:${statusBg};border:1px solid ${statusBorder};color:${statusColor};">${statusText}</div>
  <div class="booking-id">Issued On<br><strong style="font-size:.75rem;letter-spacing:0">${printDate}</strong></div>
  </div></div>
  <button class="print-btn" onclick="window.print()">🖨️ Print / Save as PDF</button>
  </div></body></html>`);
  win.document.close();
};

// -------------------------------------------------------------
// 10. Admin Panel Console Dashboard (Simulated Database Editor)
// -------------------------------------------------------------
const renderAdminPanel = () => {
  if (!STATE.currentUser || !STATE.currentUser.isAdmin) {
    alert("Unauthorized access! Access is locked to admin developers.");
    navigateTo('home');
    return;
  }

  // Calculate statistics
  const totalSales = STATE.bookings.reduce((sum, b) => sum + b.totalPrice, 0);
  
  document.getElementById('admin-stat-bookings').textContent = STATE.bookings.length;
  document.getElementById('admin-stat-sales').textContent = `$${totalSales.toLocaleString()}`;
  document.getElementById('admin-stat-inquiries').textContent = STATE.inquiries.length;
  document.getElementById('admin-stat-users').textContent = STATE.users.length;

  // Render bookings queue
  const bookingsTbody = document.getElementById('admin-bookings-tbody');
  bookingsTbody.innerHTML = '';
  
  STATE.bookings.forEach(b => {
    let actionBtn;
    if (b.cancellationRequested) {
      actionBtn = `
        <button class="btn btn-primary" style="padding:0.3rem 0.6rem; font-size:0.7rem;" onclick="approveCancellation('${b.id}')">Approve Cancel</button>
        <button class="btn btn-outline" style="padding:0.3rem 0.6rem; font-size:0.7rem;" onclick="rejectCancellation('${b.id}')">Reject</button>
      `;
    } else if (b.status === 'pending') {
      actionBtn = `<button class="btn btn-primary" style="padding: 0.35rem 0.75rem; font-size:0.75rem;" onclick="approveBooking('${b.id}')">Approve</button>`;
    } else {
      actionBtn = `<span style="color:var(--text-muted);">No action</span>`;
    }

    const cancelFlag = b.cancellationRequested
      ? `<br><span class="status-badge" style="background:rgba(239,68,68,0.12); color:#ef4444; margin-top:4px; display:inline-block;">🚫 Cancel Requested</span>`
      : '';

    bookingsTbody.innerHTML += `
      <tr>
        <td style="font-weight:700;">${b.id}</td>
        <td>${b.userEmail}</td>
        <td>${b.countryName}</td>
        <td>${b.packageType}</td>
        <td>${b.hotelName.split(' The ')[1] || b.hotelName}</td>
        <td>${b.paymentMethod}</td>
        <td><span class="status-badge ${b.status}">${b.status.toUpperCase()}</span>${cancelFlag}</td>
        <td>${actionBtn}</td>
      </tr>
    `;
  });

  // Render inquiries queue
  const inquiriesTbody = document.getElementById('admin-inquiries-tbody');
  inquiriesTbody.innerHTML = '';
  
  STATE.inquiries.forEach((inq, index) => {
    inquiriesTbody.innerHTML += `
      <tr>
        <td style="font-weight:600;">${inq.name}</td>
        <td><a href="https://wa.me/${inq.phone.replace(/[^\d+]/g,'')}" target="_blank" class="text-accent">${inq.phone}</a></td>
        <td><span class="badge badge-accent">${inq.interest.toUpperCase()}</span></td>
        <td style="max-width:300px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${inq.message}">${inq.message}</td>
        <td><button class="btn btn-outline text-danger" style="padding:0.25rem 0.5rem; font-size:0.7rem;" onclick="deleteInquiry(${index})">Resolve</button></td>
      </tr>
    `;
  });
  // Render coupons table
  renderAdminCouponsTable();
  // Render analytics dashboard
  renderAnalyticsDashboard();
};

const approveBooking = (bookingId) => {
  const bIdx = STATE.bookings.findIndex(b => b.id === bookingId);
  if (bIdx > -1) {
    STATE.bookings[bIdx].status = 'confirmed';
    saveState('travel-trip-bookings', STATE.bookings);
    renderAdminPanel();
    alert(`Booking ID ${bookingId} has been confirmed!`);
  }
};

// Admin approves a user's cancellation request — booking becomes cancelled
const approveCancellation = (bookingId) => {
  const booking = STATE.bookings.find(b => b.id === bookingId);
  if (!booking) return;
  if (!confirm(`Approve cancellation for booking ${bookingId}?\n\nThis will mark the booking as cancelled.`)) return;

  booking.status = 'cancelled';
  booking.cancellationRequested = false;
  saveState('travel-trip-bookings', STATE.bookings);
  renderAdminPanel();

  if (typeof showToast === 'function') showToast(`✅ Booking ${bookingId} has been cancelled.`, 'success');
};

// Admin rejects a user's cancellation request — booking stays as-is
const rejectCancellation = (bookingId) => {
  const booking = STATE.bookings.find(b => b.id === bookingId);
  if (!booking) return;

  booking.cancellationRequested = false;
  saveState('travel-trip-bookings', STATE.bookings);
  renderAdminPanel();

  if (typeof showToast === 'function') showToast(`❌ Cancellation request for ${bookingId} was rejected.`, 'info');
};

const deleteInquiry = (index) => {
  STATE.inquiries.splice(index, 1);
  saveState('travel-trip-inquiries', STATE.inquiries);
  renderAdminPanel();
  alert("Inquiry resolved and cleared from panel queue.");
};

// -------------------------------------------------------------
// Coupon / Discount Code System
// -------------------------------------------------------------
const saveCoupons = () => {
  localStorage.setItem('travel-trip-coupons', JSON.stringify(STATE.coupons));
};

const renderAdminCouponsTable = () => {
  const tbody = document.getElementById('admin-coupons-tbody');
  if (!tbody) return;

  if (STATE.coupons.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:var(--text-muted);">No coupons created yet — add one above.</td></tr>`;
    return;
  }

  tbody.innerHTML = STATE.coupons.map(c => {
    const valueDisplay = c.type === 'percent' ? `${c.value}%` : `$${c.value}`;
    const usesDisplay = `${c.usedCount || 0} / ${c.maxUses > 0 ? c.maxUses : '∞'}`;
    const expiryDisplay = c.expiryDate ? c.expiryDate : 'Never';
    const isExpired = c.expiryDate ? (new Date(c.expiryDate) < new Date(new Date().toDateString())) : false;
    const isMaxedOut = c.maxUses > 0 && (c.usedCount || 0) >= c.maxUses;

    let statusBadge;
    if (!c.active) {
      statusBadge = `<span class="status-badge" style="background:rgba(100,116,139,0.15); color:#94a3b8;">Disabled</span>`;
    } else if (isExpired) {
      statusBadge = `<span class="status-badge" style="background:rgba(239,68,68,0.12); color:#ef4444;">Expired</span>`;
    } else if (isMaxedOut) {
      statusBadge = `<span class="status-badge" style="background:rgba(239,68,68,0.12); color:#ef4444;">Limit Reached</span>`;
    } else {
      statusBadge = `<span class="status-badge confirmed">Active</span>`;
    }

    return `
      <tr>
        <td style="font-weight:700;">${c.code}</td>
        <td>${c.type === 'percent' ? 'Percentage' : 'Fixed'}</td>
        <td>${valueDisplay}</td>
        <td>${c.minPurchase > 0 ? '$' + c.minPurchase.toLocaleString() : '—'}</td>
        <td>${usesDisplay}</td>
        <td>${expiryDisplay}</td>
        <td>${statusBadge}</td>
        <td>
          <button class="btn btn-outline" style="padding:0.35rem 0.7rem; font-size:0.72rem;" onclick="toggleCouponActive('${c.code}')">${c.active ? 'Disable' : 'Enable'}</button>
          <button class="btn btn-outline" style="padding:0.35rem 0.7rem; font-size:0.72rem; color:#ef4444; border-color:rgba(239,68,68,0.3);" onclick="deleteCoupon('${c.code}')">Delete</button>
        </td>
      </tr>
    `;
  }).join('');
};

const toggleCouponActive = (code) => {
  const coupon = STATE.coupons.find(c => c.code === code);
  if (!coupon) return;
  coupon.active = !coupon.active;
  saveCoupons();
  renderAdminCouponsTable();
};

const deleteCoupon = (code) => {
  if (!confirm(`Delete coupon "${code}"? This cannot be undone.`)) return;
  STATE.coupons = STATE.coupons.filter(c => c.code !== code);
  saveCoupons();
  renderAdminCouponsTable();
  if (typeof showToast === 'function') showToast('🗑️ Coupon deleted', 'info');
};

const initAdminCoupons = () => {
  const addBtn = document.getElementById('btn-add-coupon');
  if (!addBtn) return;

  addBtn.addEventListener('click', () => {
    const codeInput = document.getElementById('coupon-code-input');
    const code = codeInput.value.trim().toUpperCase();
    const type = document.getElementById('coupon-type-select').value;
    const value = parseFloat(document.getElementById('coupon-value-input').value);
    const minPurchase = parseFloat(document.getElementById('coupon-minpurchase-input').value) || 0;
    const maxUses = parseInt(document.getElementById('coupon-maxuses-input').value) || 0;
    const expiryDate = document.getElementById('coupon-expiry-input').value || '';

    if (!code) { alert('Please enter a coupon code.'); return; }
    if (!/^[A-Z0-9_-]+$/.test(code)) { alert('Coupon code should only contain letters, numbers, hyphens, or underscores.'); return; }
    if (!value || value <= 0) { alert('Please enter a valid discount value.'); return; }
    if (type === 'percent' && value > 100) { alert('Percentage discount cannot exceed 100%.'); return; }
    if (STATE.coupons.some(c => c.code === code)) { alert('A coupon with this code already exists.'); return; }

    STATE.coupons.push({
      code, type, value, minPurchase, maxUses, usedCount: 0, expiryDate, active: true
    });
    saveCoupons();
    renderAdminCouponsTable();

    // Reset form
    codeInput.value = '';
    document.getElementById('coupon-value-input').value = '';
    document.getElementById('coupon-minpurchase-input').value = '';
    document.getElementById('coupon-maxuses-input').value = '';
    document.getElementById('coupon-expiry-input').value = '';

    if (typeof showToast === 'function') showToast(`🎟️ Coupon "${code}" created!`, 'success');
  });
};

// -------------------------------------------------------------
// Analytics Dashboard
// -------------------------------------------------------------

// Records one "visit" for today. Called once per page load.
const trackPageView = () => {
  try {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const dailyVisits = JSON.parse(localStorage.getItem('travel-trip-daily-visits')) || {};
    dailyVisits[today] = (dailyVisits[today] || 0) + 1;
    localStorage.setItem('travel-trip-daily-visits', JSON.stringify(dailyVisits));

    const totalViews = (parseInt(localStorage.getItem('travel-trip-total-views')) || 0) + 1;
    localStorage.setItem('travel-trip-total-views', String(totalViews));
  } catch (e) { /* localStorage unavailable — silently skip tracking */ }
};

// Draws a simple bar chart onto a canvas. data = [{label, value}], color = CSS color string
const drawBarChart = (canvasId, data, color, formatValue) => {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  if (!data.length) return;

  const padding = { top: 15, right: 10, bottom: 34, left: 10 };
  const chartW = W - padding.left - padding.right;
  const chartH = H - padding.top - padding.bottom;
  const maxVal = Math.max(...data.map(d => d.value), 1);
  const barGap = 10;
  const barW = Math.max((chartW - barGap * (data.length - 1)) / data.length, 4);

  data.forEach((d, i) => {
    const barH = (d.value / maxVal) * chartH;
    const x = padding.left + i * (barW + barGap);
    const y = padding.top + (chartH - barH);

    if (barH > 0) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, barW, barH);
    }

    // Value label above bar
    ctx.fillStyle = 'rgba(226,244,255,0.85)';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(formatValue ? formatValue(d.value) : d.value, x + barW / 2, y - 4);

    // X-axis label
    ctx.fillStyle = 'rgba(148,163,184,0.85)';
    ctx.font = '9px sans-serif';
    ctx.fillText(d.label, x + barW / 2, H - padding.bottom + 14);
  });
};

const renderAnalyticsDashboard = () => {
  const totalVisitsEl = document.getElementById('analytics-total-visits');
  if (!totalVisitsEl) return; // Analytics markup not present on this page

  try {
    const totalViews = parseInt(localStorage.getItem('travel-trip-total-views')) || 0;
  const totalBookings = STATE.bookings.length;
  const totalRevenue = STATE.bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
  const conversionRate = totalViews > 0 ? ((totalBookings / totalViews) * 100).toFixed(1) : '0.0';
  const avgBookingValue = totalBookings > 0 ? Math.round(totalRevenue / totalBookings) : 0;

  totalVisitsEl.textContent = totalViews.toLocaleString();
  document.getElementById('analytics-total-bookings').textContent = totalBookings.toLocaleString();
  document.getElementById('analytics-total-revenue').textContent = `$${totalRevenue.toLocaleString()}`;
  document.getElementById('analytics-conversion-rate').textContent = `${conversionRate}%`;
  document.getElementById('analytics-avg-value').textContent = `$${avgBookingValue.toLocaleString()}`;

  // Revenue by month (grouped by departure date's month, last 6 months with data)
  const revenueByMonth = {};
  STATE.bookings.forEach(b => {
    if (!b.departureDate) return;
    const monthKey = b.departureDate.slice(0, 7); // YYYY-MM
    revenueByMonth[monthKey] = (revenueByMonth[monthKey] || 0) + (b.totalPrice || 0);
  });
  const sortedMonths = Object.keys(revenueByMonth).sort().slice(-6);
  const monthLabel = (key) => {
    const [y, m] = key.split('-');
    return new Date(parseInt(y), parseInt(m) - 1).toLocaleDateString('en-US', { month: 'short' });
  };
  const revenueData = sortedMonths.map(k => ({ label: monthLabel(k), value: revenueByMonth[k] }));

  const revenueEmptyNote = document.getElementById('analytics-revenue-empty');
  if (revenueData.length === 0) {
    revenueEmptyNote.classList.remove('hidden');
  } else {
    revenueEmptyNote.classList.add('hidden');
  }
  drawBarChart('analytics-revenue-canvas', revenueData, '#64ffda', v => `$${v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v}`);

  // Site visits — last 14 days
  const dailyVisits = JSON.parse(localStorage.getItem('travel-trip-daily-visits')) || {};
  const visitsData = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    visitsData.push({ label: d.getDate().toString(), value: dailyVisits[key] || 0 });
  }
  drawBarChart('analytics-visits-canvas', visitsData, '#0ea5e9', v => v);

  // Top destinations by booking count
  const destCounts = {};
  STATE.bookings.forEach(b => {
    destCounts[b.countryName] = (destCounts[b.countryName] || 0) + 1;
  });
  const topDestinations = Object.entries(destCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topDestEl = document.getElementById('analytics-top-destinations');
  if (topDestinations.length === 0) {
    topDestEl.innerHTML = `<p style="font-size:0.82rem; color:var(--text-muted);">No bookings yet.</p>`;
  } else {
    const maxCount = topDestinations[0][1];
    topDestEl.innerHTML = topDestinations.map(([name, count]) => `
      <div class="analytics-bar-row">
        <span class="analytics-bar-label">${name}</span>
        <div class="analytics-bar-track"><div class="analytics-bar-fill" style="width:${(count / maxCount) * 100}%;"></div></div>
        <span class="analytics-bar-value">${count}</span>
      </div>
    `).join('');
  }

  // Booking status breakdown
  const statusCounts = {};
  STATE.bookings.forEach(b => {
    statusCounts[b.status] = (statusCounts[b.status] || 0) + 1;
  });
  const statusEl = document.getElementById('analytics-status-breakdown');
  const statusEntries = Object.entries(statusCounts);
  if (statusEntries.length === 0) {
    statusEl.innerHTML = `<p style="font-size:0.82rem; color:var(--text-muted);">No bookings yet.</p>`;
  } else {
    const maxStatusCount = Math.max(...statusEntries.map(e => e[1]));
    const statusLabels = { pending: '⏳ Pending', confirmed: '✅ Confirmed', cancelled: '❌ Cancelled' };
    statusEl.innerHTML = statusEntries.map(([status, count]) => `
      <div class="analytics-bar-row">
        <span class="analytics-bar-label">${statusLabels[status] || status}</span>
        <div class="analytics-bar-track"><div class="analytics-bar-fill" style="width:${(count / maxStatusCount) * 100}%;"></div></div>
        <span class="analytics-bar-value">${count}</span>
      </div>
    `).join('');
    }
  } catch (err) {
    console.error('Analytics dashboard rendering failed:', err);
  }
};

const initAdminPanelListeners = () => {
  // Tab triggers inside admin
  document.querySelectorAll('.admin-tab').forEach(tabBtn => {
    tabBtn.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach(b => b.classList.remove('active'));
      tabBtn.classList.add('active');

      const targetPane = tabBtn.getAttribute('data-admin-tab');
      document.querySelectorAll('.admin-tab-pane').forEach(pane => pane.classList.remove('active'));
      document.getElementById(`admin-pane-${targetPane}`).classList.add('active');
    });
  });

  // Exit Admin Panel Button (removed from UI — guarded in case it's re-added later)
  document.getElementById('btn-admin-logout')?.addEventListener('click', () => {
    handleLogout();
  });

  // Add listings form submission
  document.getElementById('admin-add-country-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('add-country-name').value.trim();
    const category = document.getElementById('add-country-category').value;
    const spotName = document.getElementById('add-country-spot-name').value.trim();
    const spotImg = document.getElementById('add-country-spot-img').value;
    const desc = document.getElementById('add-country-desc').value.trim();
    const basePriceVal = document.getElementById('add-country-price').value;

    const id = name.toLowerCase().replace(/\s+/g, '');
    const phoneCode = "+1"; // default stub
    const flag = "🌐";

    // Maldives is removed from destination listings
    if (id === 'maldives' || name.toLowerCase().includes('maldive')) {
      alert('This destination is currently not available for listing.');
      return;
    }

    const customCountryNode = {
      id,
      name,
      flag,
      description: desc,
      image: spotImg,
      famousPlace: spotName,
      famousPlaceImage: spotImg,
      category,
      isRecommendedStudy: false,
      hotelTheme: "metropolitan",
      phoneCode,
      studentPackage: {
        price: parseFloat(basePriceVal).toLocaleString(),
        duration: "Intro package",
        perks: ["Entry Counseling Help", "University placement search advisory", "SIM card check"]
      },
      familyPackage: {
        price: (parseFloat(basePriceVal) * 1.5).toLocaleString(),
        duration: "7 Days Custom family package",
        perks: ["Family hotel suite stay included", "Guided tour pass", "Airport pickups"]
      },
      friendsPackage: {
        price: (parseFloat(basePriceVal) * 1.2).toLocaleString(),
        duration: "7 Days Group adventure setup",
        perks: ["Beach bungalow booking option", "Group travel insurance file", "ATV tour tickets"]
      }
    };

    // Programmatically generate 5 5-star hotels for this user-added country
    customCountryNode.hotels = generateHotelsForCountry(customCountryNode);

    // Save custom country to localStorage array
    const customCountries = JSON.parse(localStorage.getItem('travel-trip-custom-countries')) || [];
    customCountries.push(customCountryNode);
    localStorage.setItem('travel-trip-custom-countries', JSON.stringify(customCountries));

    // Reload database
    loadDatabase();

    // Re-render views
    renderCountryGrids();

    document.getElementById('admin-add-country-form').reset();
    alert(`🎉 Country Listing ${name} created successfully! Added 5 5-star hotels automatically.`);
    
    // Switch to listings tab visually
    navigateTo('destinations');
  });
};

// -------------------------------------------------------------
// 11. SEO Blog Lists & Form Submissions
// -------------------------------------------------------------
const renderBlogGrids = () => {
  const homeBlogsGrid = document.getElementById('home-blogs-grid');
  const allBlogsGrid = document.getElementById('all-blogs-grid');

  homeBlogsGrid.innerHTML = '';
  allBlogsGrid.innerHTML = '';

  // Render top 3 for home page
  STATE.blogs.slice(0, 3).forEach(blog => {
    homeBlogsGrid.innerHTML += makeBlogCardHTML(blog);
  });

  // Render all blogs on blogs page
  STATE.blogs.forEach(blog => {
    allBlogsGrid.innerHTML += makeBlogCardHTML(blog);
  });
};

const makeBlogCardHTML = (blog) => {
  return `
    <div class="blog-card" onclick="openBlogDetail('${blog.id}')">
      <div class="blog-card-img">
        <img src="${blog.image}" alt="${blog.title}">
      </div>
      <div class="blog-card-body">
        <div class="blog-card-meta">${blog.date} &bull; By ${blog.author}</div>
        <h3 class="blog-card-title">${blog.title}</h3>
        <p class="blog-card-excerpt">${blog.excerpt}</p>
      </div>
    </div>
  `;
};

const openBlogDetail = (blogId) => {
  const blog = STATE.blogs.find(b => b.id === blogId);
  if (!blog) return;

  // SEO Update
  document.title = blog.title;
  
  document.getElementById('blog-title').textContent = blog.title;
  document.getElementById('blog-author').textContent = `By ${blog.author}`;
  document.getElementById('blog-date').textContent = blog.date;
  document.getElementById('blog-image').src = blog.image;
  document.getElementById('blog-body').innerHTML = blog.content;

  // Reset Read More state on every blog open
  const blogBody = document.getElementById('blog-body');
  const fadeEl = document.getElementById('blog-fade');
  const readMoreBtn = document.getElementById('blog-readmore-btn');

  blogBody.classList.add('blog-collapsed');
  fadeEl.classList.remove('hidden-fade');
  readMoreBtn.innerHTML = 'Read More &darr;';
  readMoreBtn.onclick = () => {
    const isCollapsed = blogBody.classList.contains('blog-collapsed');
    if (isCollapsed) {
      blogBody.classList.remove('blog-collapsed');
      fadeEl.classList.add('hidden-fade');
      readMoreBtn.innerHTML = 'Read Less &uarr;';
    } else {
      blogBody.classList.add('blog-collapsed');
      fadeEl.classList.remove('hidden-fade');
      readMoreBtn.innerHTML = 'Read More &darr;';
      // Scroll back up to blog top
      document.getElementById('blog-title').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  navigateTo('blog-detail');
};

const initBlogsViewEvents = () => {
  document.querySelector('.btn-back-to-blogs').addEventListener('click', () => {
    navigateTo('blogs');
  });

  document.querySelector('.view-all-blogs-btn').addEventListener('click', () => {
    navigateTo('blogs');
  });
};

const initContactForm = () => {
  const form = document.getElementById('contact-form');
  const successBox = document.getElementById('contact-form-success');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Respect the required/email/tel constraints already declared on the
    // inputs in index.html — without this check, the form was showing a
    // fake "success" message and saving empty/invalid inquiries even when
    // required fields were blank, regardless of what validation.js displayed.
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const phone = document.getElementById('contact-phone').value.trim();
    const interest = document.getElementById('contact-interest').value;
    const message = document.getElementById('contact-message').value.trim();

    const newInquiry = { name, email, phone, interest, message };

    STATE.inquiries.push(newInquiry);
    saveState('travel-trip-inquiries', STATE.inquiries);

    // Visual animation
    form.classList.add('hidden');
    successBox.classList.remove('hidden');

    setTimeout(() => {
      // Restore form for future use
      form.reset();
      form.classList.remove('hidden');
      successBox.classList.add('hidden');
    }, 8000);
  });
};

// Global hooks for dynamic clicks (e.g. view germany buttons)
const initGlobalClickDelegations = () => {
  document.querySelectorAll('.btn-explore-germany').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openCountryDetail('germany');
    });
  });

  document.querySelectorAll('.view-all-countries-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo('destinations');
    });
  });

  // Hero category quick filter badges
  document.querySelectorAll('.filter-badge').forEach(btn => {
    btn.addEventListener('click', () => {
      const category = btn.getAttribute('data-category');
      navigateTo('destinations');
      setTimeout(() => {
        document.querySelectorAll('.btn-filter').forEach(b => b.classList.remove('active'));
        let matchingFilter;
        if (category === 'student') {
          matchingFilter = document.querySelector('.btn-filter[data-filter="study"]');
        } else if (category === 'family' || category === 'friends') {
          matchingFilter = document.querySelector('.btn-filter[data-filter="leisure"]');
        } else {
          matchingFilter = document.querySelector('.btn-filter[data-filter="all"]');
        }
        if (matchingFilter) {
          matchingFilter.classList.add('active');
          const searchVal = document.getElementById('country-filter-input').value.toLowerCase().trim();
          applyFilters(searchVal, matchingFilter.getAttribute('data-filter'));
        }
      }, 100);
    });
  });
};

// About page Read More toggle
const toggleAboutReadMore = () => {
  const content = document.getElementById('about-extra-content');
  const btn = document.getElementById('about-read-more-btn');
  if (content.style.display === 'none') {
    content.style.display = 'block';
    btn.textContent = 'Read Less ↑';
  } else {
    content.style.display = 'none';
    btn.textContent = 'Read More ↓';
  }
};

// -------------------------------------------------------------
// 12. Application Bootstrapper
// -------------------------------------------------------------
const initApp = () => {
  loadDatabase();
  trackPageView();
  initTheme();
  initPreloader();
  initNavigation();
  initSearch();
  initAuth();
  
  // Renderings
  renderCountryGrids();
  renderBlogGrids();
  
  // View specific filters and forms
  initDestinationFilters();
  initCountryDetailTabs();
  initBookingCheckout();
  initBlogsViewEvents();
  initContactForm();
  initAdminPanelListeners();
  initAdminCoupons();
  initCommunityEvents();
  initGlobalClickDelegations();

  // Handle Theme Toggles
  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

  // Setup mobile drawer events
  navigateTo('home');
};

// Run Bootstrapper
document.addEventListener('DOMContentLoaded', initApp);

// ============================================================
// PREMIUM ANIMATIONS ENGINE
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  // ----------------------------------------------------------
  // 1. SCROLL PROGRESS BAR
  // ----------------------------------------------------------
  const scrollBar = document.getElementById('tt-scroll-progress');
  if (scrollBar) {
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      scrollBar.style.width = pct + '%';
    }, { passive: true });
  }

  // ----------------------------------------------------------
  // 2. HEADER SHRINK ON SCROLL
  // ----------------------------------------------------------
  const header = document.getElementById('main-header');
  if (header) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 60) {
        header.classList.add('tt-header-shrunk');
      } else {
        header.classList.remove('tt-header-shrunk');
      }
    }, { passive: true });
  }

  // ----------------------------------------------------------
  // 3. FLOATING PARTICLES (Hero Canvas)
  // ----------------------------------------------------------
  const initParticles = () => {
    const canvas = document.getElementById('tt-particles-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];

    const resize = () => {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const accentColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--accent-rgb').trim() || '100, 255, 218';

    for (let i = 0; i < 60; i++) {
      particles.push({
        x:    Math.random() * (typeof W !== 'undefined' ? W : 1200),
        y:    Math.random() * (typeof H !== 'undefined' ? H : 600),
        r:    Math.random() * 2 + 0.5,
        dx:   (Math.random() - 0.5) * 0.4,
        dy:   -(Math.random() * 0.5 + 0.2),
        o:    Math.random() * 0.5 + 0.2,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${accentColor}, ${p.o})`;
        ctx.fill();
        p.x += p.dx;
        p.y += p.dy;
        if (p.y < -5)  { p.y = H + 5; p.x = Math.random() * W; }
        if (p.x < -5)  { p.x = W + 5; }
        if (p.x > W+5) { p.x = -5; }
      });
      requestAnimationFrame(draw);
    };
    draw();
  };
  initParticles();

  // ----------------------------------------------------------
  // 4. HERO PARALLAX ON SCROLL
  // ----------------------------------------------------------
  const heroBgImg = document.querySelector('.hero-bg-img');
  if (heroBgImg) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      heroBgImg.style.transform = `translateY(${scrollY * 0.35}px) scale(1.05)`;
    }, { passive: true });
  }

  // ----------------------------------------------------------
  // 5. TYPING TEXT (Hero tagline)
  // ----------------------------------------------------------
  const initTyping = () => {
    const taglineEl = document.querySelector('.tagline');
    if (!taglineEl) return;

    const words = ['Explore the Unexplored', 'Discover New Horizons', 'Your Dream Journey', 'Adventure Awaits'];
    let wordIdx = 0, charIdx = 0, deleting = false;

    const cursor = document.createElement('span');
    cursor.className = 'tt-cursor';
    const typingSpan = document.createElement('span');
    typingSpan.className = 'tt-typing-text';
    taglineEl.textContent = '';
    taglineEl.appendChild(typingSpan);
    taglineEl.appendChild(cursor);

    const type = () => {
      const word = words[wordIdx];
      if (deleting) {
        typingSpan.textContent = word.substring(0, charIdx--);
        if (charIdx < 0) {
          deleting = false;
          wordIdx = (wordIdx + 1) % words.length;
          setTimeout(type, 500);
          return;
        }
      } else {
        typingSpan.textContent = word.substring(0, ++charIdx);
        if (charIdx === word.length) {
          deleting = true;
          setTimeout(type, 2000);
          return;
        }
      }
      setTimeout(type, deleting ? 50 : 85);
    };
    setTimeout(type, 1800);
  };
  initTyping();

  // ----------------------------------------------------------
  // 6. SCROLL REVEAL (IntersectionObserver)
  // ----------------------------------------------------------
  const initScrollReveal = () => {
    // Auto-tag elements that should animate
    const selectors = [
      { sel: '.section-title',    dir: 'up',    delay: '0' },
      { sel: '.package-card',     dir: 'up',    delay: null },
      { sel: '.country-card',     dir: 'scale', delay: null },
      { sel: '.blog-card',        dir: 'up',    delay: null },
      { sel: '.stat-card',        dir: 'scale', delay: null },
      { sel: '.about-grid > *',   dir: 'left',  delay: null },
      { sel: '.contact-grid > *', dir: 'right', delay: null },
      { sel: '.germany-card',     dir: 'up',    delay: '0' },
      { sel: '.footer-brand',     dir: 'up',    delay: '0' },
      { sel: '.footer-links',     dir: 'up',    delay: null },
      { sel: '.footer-contact',   dir: 'up',    delay: '3' },
    ];

    selectors.forEach(({ sel, dir, delay }) => {
      document.querySelectorAll(sel).forEach((el, i) => {
        if (!el.classList.contains('tt-reveal')) {
          el.classList.add('tt-reveal');
          el.setAttribute('data-dir', dir);
          if (delay !== null) {
            el.setAttribute('data-delay', delay);
          } else {
            el.setAttribute('data-delay', String(Math.min(i % 4 + 1, 6)));
          }
        }
      });
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('tt-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.tt-reveal').forEach(el => observer.observe(el));

    // Re-observe when new cards are rendered (DOM changes)
    const mutationObs = new MutationObserver(() => {
      document.querySelectorAll('.tt-reveal:not(.tt-revealed)').forEach(el => {
        observer.observe(el);
      });
    });
    mutationObs.observe(document.getElementById('view-container') || document.body, {
      childList: true, subtree: true
    });
  };
  initScrollReveal();

  // ----------------------------------------------------------
  // 7. COUNTER ANIMATION (Stats)
  // ----------------------------------------------------------
  const animateCounter = (el, target, duration = 1800) => {
    let start = 0;
    const step = timestamp => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString();
    };
    requestAnimationFrame(step);
  };

  const initCounters = () => {
    // Stats on home page
    const statsMap = [
      { sel: '.stat-number[data-count]' }
    ];
    // Mark any element with data-count
    document.querySelectorAll('[data-count]').forEach(el => {
      const target = parseInt(el.getAttribute('data-count'), 10);
      if (isNaN(target)) return;
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            animateCounter(el, target);
            obs.unobserve(el);
          }
        });
      }, { threshold: 0.5 });
      obs.observe(el);
    });

    // Also animate large bold numbers that look like stats (heuristic)
    document.querySelectorAll('.stat-big-val').forEach(el => {
      const raw = el.textContent.replace(/[^0-9]/g, '');
      const num = parseInt(raw, 10);
      if (!isNaN(num) && num > 0) {
        el.setAttribute('data-count', num);
        el.textContent = '0';
        const obs = new IntersectionObserver(entries => {
          entries.forEach(e => {
            if (e.isIntersecting) {
              animateCounter(el, num);
              obs.unobserve(el);
            }
          });
        }, { threshold: 0.5 });
        obs.observe(el);
      }
    });
  };
  initCounters();

  // ----------------------------------------------------------
  // 8. BUTTON RIPPLE EFFECT
  // ----------------------------------------------------------
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;
    const ripple = document.createElement('span');
    ripple.className = 'tt-ripple';
    const rect = btn.getBoundingClientRect();
    ripple.style.left = (e.clientX - rect.left) + 'px';
    ripple.style.top  = (e.clientY - rect.top)  + 'px';
    btn.style.position = 'relative';
    btn.style.overflow = 'hidden';
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });

  // ----------------------------------------------------------
  // 9. IMAGE LAZY BLUR REVEAL
  // ----------------------------------------------------------
  const initLazyImages = () => {
    const imgs = document.querySelectorAll('img:not(.tt-lazy)');
    imgs.forEach(img => {
      img.classList.add('tt-lazy');
      if (img.complete && img.naturalWidth > 0) {
        img.classList.add('tt-loaded');
      } else {
        img.addEventListener('load', () => img.classList.add('tt-loaded'));
        img.addEventListener('error', () => img.classList.add('tt-loaded'));
      }
    });
  };
  initLazyImages();

  // Re-run lazy for dynamically added images
  new MutationObserver(() => initLazyImages())
    .observe(document.body, { childList: true, subtree: true });

  // ----------------------------------------------------------
  // 10. SECTION TITLE REVEAL (underline)
  // ----------------------------------------------------------
  document.querySelectorAll('.section-title').forEach(el => {
    if (!el.classList.contains('tt-reveal')) {
      el.classList.add('tt-reveal');
      el.setAttribute('data-dir', 'up');
    }
  });

  // ----------------------------------------------------------
  // 11. RE-TRIGGER SCROLL REVEAL ON VIEW CHANGE
  //     (since views are shown/hidden dynamically)
  // ----------------------------------------------------------
  const origNavigateTo = window.navigateTo || null;
  // Patch via MutationObserver watching hidden class removal
  new MutationObserver((mutations) => {
    mutations.forEach(m => {
      if (m.type === 'attributes' && m.attributeName === 'class') {
        const el = m.target;
        if (!el.classList.contains('hidden') && el.classList.contains('page-view')) {
          // Re-tag new cards
          setTimeout(() => {
            document.querySelectorAll(
              '.package-card:not(.tt-reveal), .country-card:not(.tt-reveal), .blog-card:not(.tt-reveal)'
            ).forEach((card, i) => {
              card.classList.add('tt-reveal');
              card.setAttribute('data-dir', 'up');
              card.setAttribute('data-delay', String((i % 4) + 1));
            });
            document.querySelectorAll('.tt-reveal:not(.tt-revealed)').forEach(el => {
              const observer = new IntersectionObserver(entries => {
                entries.forEach(e => {
                  if (e.isIntersecting) {
                    e.target.classList.add('tt-revealed');
                    observer.unobserve(e.target);
                  }
                });
              }, { threshold: 0.1 });
              observer.observe(el);
            });
          }, 100);
        }
      }
    });
  }).observe(document.getElementById('view-container') || document.body, {
    attributes: true, subtree: true, attributeFilter: ['class']
  });

});
// ============================================================
// PRO ANIMATIONS ENGINE — PART 2
// 3D Tilt, Custom Cursor, Magnetic Buttons, Page Curtain,
// Glitch, Skeleton, Marquee, Confetti, Odometer, Grain
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  // ----------------------------------------------------------
  // A. CUSTOM ANIMATED CURSOR
  // ----------------------------------------------------------
  const dot  = document.getElementById('tt-cursor-dot');
  const ring = document.getElementById('tt-cursor-ring');

  if (false && dot && ring && window.matchMedia('(pointer: fine)').matches) {
    let mx = -100, my = -100, rx = -100, ry = -100;

    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top  = my + 'px';
    }, { passive: true });

    const followRing = () => {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      ring.style.left = rx + 'px';
      ring.style.top  = ry + 'px';
      requestAnimationFrame(followRing);
    };
    followRing();

    const hoverEls = 'a, button, .btn, .package-card, .country-card, .blog-card, input, select, .nav-link, .filter-badge, .pkg-tab';
    document.addEventListener('mouseover', e => {
      if (e.target.closest(hoverEls)) document.body.classList.add('cursor-hover');
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest(hoverEls)) document.body.classList.remove('cursor-hover');
    });
    document.addEventListener('mousedown', () => document.body.classList.add('cursor-click'));
    document.addEventListener('mouseup',   () => document.body.classList.remove('cursor-click'));
    document.addEventListener('mouseleave', () => {
      dot.style.opacity  = '0';
      ring.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      dot.style.opacity  = '1';
      ring.style.opacity = '1';
    });
  }

  // ----------------------------------------------------------
  // B. PAGE TRANSITION CURTAIN
  // ----------------------------------------------------------
  const curtain = document.getElementById('tt-page-curtain');

  if (curtain && typeof navigateTo === 'function') {

    // ── Inject airplane + overlay elements into curtain ──
    curtain.innerHTML = `
      <div class="tt-plane-overlay"></div>
      <div class="tt-plane-transition">
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M21 16v-2l-8-5V3.5A1.5 1.5 0 0 0 11.5 2A1.5 1.5 0 0 0 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1l3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
        </svg>
      </div>
    `;

    const _origNav = navigateTo;
    const _ttNavigate = (viewName) => {
      // Reset → trigger fly-in animation
      curtain.classList.remove('tt-curtain-out', 'tt-curtain-in');
      // Force reflow so animation restarts cleanly
      void curtain.offsetWidth;
      curtain.classList.add('tt-curtain-in');
      curtain.style.pointerEvents = 'all';

      // Mid-flight: switch page content (plane is ~halfway across at ~1140ms)
      setTimeout(() => {
        _origNav(viewName);
      }, 1140);

      // After plane exits: remove curtain
      setTimeout(() => {
        curtain.classList.remove('tt-curtain-in');
        curtain.classList.add('tt-curtain-out');
        curtain.style.pointerEvents = 'none';
      }, 2340);
    };

    document.querySelectorAll('[data-view]').forEach(el => {
      el.addEventListener('click', e => {
        e.stopImmediatePropagation();
        const view = el.getAttribute('data-view');
        if (view) _ttNavigate(view);
      }, true);
    });
  }

  // ----------------------------------------------------------
  // C. 3D CARD TILT (Mouse Tracking)
  // ----------------------------------------------------------
  const initTilt = () => {
    document.querySelectorAll('.package-card, .country-card, .blog-card').forEach(card => {
      if (card.dataset.tilt) return;
      card.dataset.tilt = '1';
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x  = e.clientX - rect.left;
        const y  = e.clientY - rect.top;
        const cx = rect.width  / 2;
        const cy = rect.height / 2;
        const rotX = ((y - cy) / cy) * -8;
        const rotY = ((x - cx) / cx) *  8;
        card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`;
        card.style.boxShadow = `${-rotY * 1.5}px ${rotX * 1.5}px 30px rgba(var(--accent-rgb), 0.2)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.boxShadow = '';
      });
    });
  };
  initTilt();

  // ----------------------------------------------------------
  // D. MAGNETIC BUTTONS
  // ----------------------------------------------------------
  const initMagnetic = () => {
    document.querySelectorAll('.btn-primary, .btn-accent, .btn-outline').forEach(btn => {
      if (btn.dataset.magnetic) return;
      btn.dataset.magnetic = '1';
      btn.addEventListener('mousemove', e => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width  / 2)) * 0.35;
        const dy = (e.clientY - (rect.top  + rect.height / 2)) * 0.35;
        btn.style.transform = `translate(${dx}px, ${dy}px) scale(1.04)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  };
  initMagnetic();

  // ----------------------------------------------------------
  // E. SKELETON LOADING
  // ----------------------------------------------------------
  const createSkeletonGrid = (container, count) => {
    if (!container || container.children.length > 0) return;
    let html = '';
    for (let i = 0; i < count; i++) {
      html += `<div class="tt-skeleton-card">
        <div class="tt-skeleton tt-skeleton-img"></div>
        <div class="tt-skeleton-body">
          <div class="tt-skeleton tt-skeleton-line title"></div>
          <div class="tt-skeleton tt-skeleton-line medium"></div>
          <div class="tt-skeleton tt-skeleton-line short"></div>
          <div class="tt-skeleton tt-skeleton-line full"></div>
        </div></div>`;
    }
    container.innerHTML = html;
  };
  createSkeletonGrid(document.getElementById('home-destinations-grid'), 6);
  createSkeletonGrid(document.getElementById('home-blogs-grid'), 3);

  // ----------------------------------------------------------
  // F. INFINITE MARQUEE — Country Flags
  // ----------------------------------------------------------
  const track = document.getElementById('tt-marquee-track');
  if (track) {
    const items = [
      { flag: '🇩🇪', name: 'Germany' },   { flag: '🇫🇷', name: 'France' },
      { flag: '🇮🇹', name: 'Italy' },     { flag: '🇪🇸', name: 'Spain' },
      { flag: '🇨🇭', name: 'Switzerland' },{ flag: '🇬🇧', name: 'United Kingdom' },
      { flag: '🇺🇸', name: 'USA' },       { flag: '🇨🇦', name: 'Canada' },
      { flag: '🇦🇺', name: 'Australia' }, { flag: '🇯🇵', name: 'Japan' },
      { flag: '🇦🇪', name: 'Dubai UAE' }, { flag: '🇹🇷', name: 'Turkey' },
      { flag: '🇬🇷', name: 'Greece' },    { flag: '🇳🇱', name: 'Netherlands' },
      { flag: '🇵🇹', name: 'Portugal' },  { flag: '🇸🇬', name: 'Singapore' },
      { flag: '🇲🇾', name: 'Malaysia' },  { flag: '🇹🇭', name: 'Thailand' },
      { flag: '🇧🇦', name: 'Bosnia' },    { flag: '🇦🇹', name: 'Austria' },
    ];
    const doubled = [...items, ...items];
    track.innerHTML = doubled.map(item => `
      <div class="tt-marquee-item">
        <span class="flag">${item.flag}</span>
        <span>${item.name}</span>
        <span class="tt-marquee-dot"></span>
      </div>`).join('');
  }

  // ----------------------------------------------------------
  // G. CONFETTI on Booking Success
  // ----------------------------------------------------------
  const confettiCanvas = document.getElementById('tt-confetti-canvas');
  const fireConfetti = () => {
    if (!confettiCanvas) return;
    const ctx = confettiCanvas.getContext('2d');
    confettiCanvas.width  = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    confettiCanvas.style.display = 'block';

    const colors = ['#64ffda','#0ea5e9','#f59e0b','#ec4899','#a78bfa','#34d399','#fb923c'];
    const pieces = Array.from({ length: 160 }, () => ({
      x: Math.random() * confettiCanvas.width,
      y: Math.random() * confettiCanvas.height - confettiCanvas.height,
      r: Math.random() * 8 + 4,
      d: Math.random() * 160 + 80,
      color: colors[Math.floor(Math.random() * colors.length)],
      tilt: 0,
      tiltAngle: 0,
      tiltSpeed: Math.random() * 0.1 + 0.05,
    }));

    let frame = 0;
    const draw = () => {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      frame++;
      pieces.forEach(p => {
        p.tiltAngle += p.tiltSpeed;
        p.y += (Math.cos(frame * 0.01 + p.d) + 3 + p.r / 2) * 0.8;
        p.tilt = Math.sin(p.tiltAngle) * 12;
        ctx.beginPath();
        ctx.lineWidth   = p.r / 2;
        ctx.strokeStyle = p.color;
        ctx.moveTo(p.x + p.tilt + p.r / 4, p.y);
        ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 4);
        ctx.stroke();
      });
      if (frame < 220) requestAnimationFrame(draw);
      else {
        confettiCanvas.style.display = 'none';
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    };
    draw();
  };

  // Fire on Pay Now click
  document.addEventListener('click', e => {
    if (e.target.closest('#btn-pay-now')) setTimeout(fireConfetti, 800);
  });

  // ----------------------------------------------------------
  // H. ODOMETER STATS (Slot-machine digits)
  // ----------------------------------------------------------
  const initOdometer = () => {
    document.querySelectorAll('.stat-number').forEach(el => {
      if (el.dataset.odometer) return;
      const rawText  = el.textContent.trim();
      const numMatch = rawText.match(/[\d,]+/);
      if (!numMatch) return;
      const num    = parseInt(numMatch[0].replace(/,/g, ''), 10);
      if (isNaN(num) || num <= 0) return;
      const suffix = rawText.includes('+') ? '+' : rawText.includes('★') ? '★' : '';
      const digits = String(num).split('');

      el.dataset.odometer = '1';
      el.innerHTML = digits.map(d => `
        <span class="tt-odometer-digit">
          <span class="tt-odometer-col" data-t="${d}">
            ${[0,1,2,3,4,5,6,7,8,9,parseInt(d)].map(n => `<span>${n}</span>`).join('')}
          </span>
        </span>`).join('') + suffix;

      const obs = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (!en.isIntersecting) return;
          el.querySelectorAll('.tt-odometer-col').forEach((col, i) => {
            const t = parseInt(col.dataset.t, 10);
            setTimeout(() => {
              col.style.transform = `translateY(-${(t / 11) * 100}%)`;
              col.style.transition = `transform 0.8s cubic-bezier(0.34,1.56,0.64,1)`;
            }, i * 90);
          });
          obs.unobserve(el);
        });
      }, { threshold: 0.5 });
      obs.observe(el);
    });
  };
  initOdometer();
  setTimeout(initOdometer, 1500);

  // ----------------------------------------------------------
  // I. HEART BURST on wishlist/favourite clicks
  // ----------------------------------------------------------
  document.addEventListener('click', e => {
    const heartBtn = e.target.closest('.wishlist-btn, .favorite-btn, [data-action="wishlist"]');
    if (!heartBtn) return;
    heartBtn.classList.add('tt-heart-burst');
    heartBtn.addEventListener('animationend', () => heartBtn.classList.remove('tt-heart-burst'), { once: true });

    const rect = heartBtn.getBoundingClientRect();
    ['❤️','💛','💚','💙','💜','🧡','🤍'].slice(0, 6).forEach((emoji, i) => {
      const p = document.createElement('span');
      p.className = 'tt-heart-particle';
      const angle = (i / 6) * Math.PI * 2;
      const dist  = 45 + Math.random() * 25;
      p.style.cssText = `position:fixed;left:${rect.left + rect.width/2}px;top:${rect.top + rect.height/2}px;--px:${Math.cos(angle)*dist}px;--py:${Math.sin(angle)*dist}px;z-index:99999;pointer-events:none;`;
      p.textContent = emoji;
      document.body.appendChild(p);
      p.addEventListener('animationend', () => p.remove(), { once: true });
    });
  });

  // ----------------------------------------------------------
  // J. STAGGERED DIAGONAL WAVE ENTRANCE for cards
  // ----------------------------------------------------------
  const applyWaveEntrance = () => {
    document.querySelectorAll('.country-card:not(.tt-wave-entrance), .package-card:not(.tt-wave-entrance)').forEach((card, i) => {
      card.classList.add('tt-wave-entrance');
      const col   = i % 4;
      const row   = Math.floor(i / 4);
      card.style.transitionDelay = ((col + row) * 0.07) + 's';
      const obs = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            en.target.classList.add('tt-revealed');
            obs.unobserve(en.target);
          }
        });
      }, { threshold: 0.1 });
      obs.observe(card);
    });
  };
  applyWaveEntrance();

  // Re-run everything on dynamic DOM changes
  new MutationObserver(() => {
    initTilt();
    initMagnetic();
    applyWaveEntrance();
    initOdometer();
  }).observe(document.getElementById('view-container') || document.body, {
    childList: true, subtree: true
  });

});
// ============================================================
// EXTRA ANIMATIONS — Added separately
// ============================================================
document.addEventListener('DOMContentLoaded', () => {

  // --- WATER WAVE HERO DIVIDER ---
  const heroSection = document.querySelector('.hero');
  if (heroSection && !heroSection.querySelector('.tt-wave-hero')) {
    heroSection.style.position = 'relative';
    heroSection.style.overflow = 'hidden';
    const waveDiv = document.createElement('div');
    waveDiv.className = 'tt-wave-hero';
    waveDiv.innerHTML = `<svg viewBox="0 0 1440 70" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M0,30 C180,70 360,0 540,35 C720,70 900,10 1080,40 C1260,70 1380,20 1440,30 L1440,70 L0,70 Z"/>
      <path d="M0,50 C200,20 400,60 600,40 C800,20 1000,55 1200,35 C1350,20 1420,45 1440,50 L1440,70 L0,70 Z" opacity="0.5"/>
    </svg>`;
    heroSection.appendChild(waveDiv);
  }

  // --- SPOTLIGHT CURSOR GLOW ---
  if (!document.querySelector('.tt-spotlight')) {
    const spotlight = document.createElement('div');
    spotlight.className = 'tt-spotlight';
    document.body.appendChild(spotlight);
    document.addEventListener('mousemove', e => {
      spotlight.style.left = e.clientX + 'px';
      spotlight.style.top  = e.clientY + 'px';
    });
  }

  // --- STAR RATING FILL ANIMATION ---
  const initStars = () => {
    document.querySelectorAll('.tt-stars').forEach(container => {
      if (container.dataset.starsInit) return;
      container.dataset.starsInit = '1';
      const rating = parseFloat(container.dataset.rating || 5);
      container.innerHTML = '';
      for (let i = 1; i <= 5; i++) {
        const s = document.createElement('span');
        s.className = 'tt-star';
        s.textContent = i <= rating ? '★' : '☆';
        container.appendChild(s);
      }
      const obs = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            container.querySelectorAll('.tt-star').forEach(s => s.classList.add('tt-star-visible'));
            obs.disconnect();
          }
        });
      }, { threshold: 0.5 });
      obs.observe(container);
    });
  };
  initStars();
  new MutationObserver(initStars).observe(document.body, { childList: true, subtree: true });

  // --- HOTEL CARD FLIP ---
  const initCardFlip = () => {
    document.querySelectorAll('.hotel-card-item').forEach(card => {
      if (card.dataset.flipInit) return;
      card.dataset.flipInit = '1';
      const name  = card.querySelector('.hotel-name, h3, h4')?.textContent?.trim() || 'Premium Hotel';
      const price = card.querySelector('.hotel-price, .price-tag, .price')?.textContent?.trim() || '';
      const feats = ['✓ Free Breakfast Included', '✓ Airport Transfer', '✓ Visa Assistance', '✓ 24/7 Concierge'];
      const origHTML = card.innerHTML;
      const origHeight = card.offsetHeight || 320;
      card.classList.add('tt-flip-card');
      card.style.minHeight = origHeight + 'px';
      card.innerHTML = `
        <div class="tt-flip-inner">
          <div class="tt-flip-front">${origHTML}</div>
          <div class="tt-flip-back">
            <div class="flip-label">What's Included</div>
            <div class="flip-title">${name}</div>
            ${price ? `<div class="flip-price">${price}</div>` : ''}
            <div class="flip-features">${feats.join('<br>')}</div>
            <button class="flip-btn" onclick="event.stopPropagation()">Book Now →</button>
          </div>
        </div>`;
    });
  };
  setTimeout(initCardFlip, 1000);
  new MutationObserver(() => setTimeout(initCardFlip, 500)).observe(document.body, { childList: true, subtree: true });

  // --- FLOATING WHATSAPP BUTTON --- REMOVED

  // --- SMOOTH THEME TOGGLE RIPPLE ---
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn && !themeBtn.dataset.rippleInit) {
    themeBtn.dataset.rippleInit = '1';
    themeBtn.addEventListener('click', () => {
      const isDark = document.body.classList.contains('dark-theme');
      const ripple = document.createElement('div');
      ripple.className = 'tt-theme-ripple';
      const r = themeBtn.getBoundingClientRect();
      const size = Math.max(window.innerWidth, window.innerHeight) * 2.5;
      ripple.style.cssText = `
        width:${size}px;height:${size}px;
        left:${r.left + r.width/2 - size/2}px;
        top:${r.top + r.height/2 - size/2}px;
        background:${isDark ? '#f8fafc' : '#0f172a'};
      `;
      document.body.appendChild(ripple);
      requestAnimationFrame(() => {
        ripple.classList.add('expanding');
        setTimeout(() => { ripple.classList.add('fading'); setTimeout(() => ripple.remove(), 700); }, 400);
      });
    }, true);
  }

  // --- PRICE TAG POP ---
  const initPricePop = () => {
    document.querySelectorAll('.price-tag, .package-price, .hotel-price, .price-val, .hero-price').forEach(el => {
      if (!el.classList.contains('tt-price-pop')) el.classList.add('tt-price-pop');
    });
  };
  initPricePop();
  new MutationObserver(initPricePop).observe(document.body, { childList: true, subtree: true });

  // --- BOOKING SUCCESS FIREWORKS ---
  const launchFireworks = () => {
    const colors = ['#0ea5e9','#f59e0b','#10b981','#f43f5e','#8b5cf6','#FFD700'];
    for (let b = 0; b < 6; b++) {
      setTimeout(() => {
        const cx = 15 + Math.random() * 70;
        const cy = 10 + Math.random() * 50;
        for (let i = 0; i < 18; i++) {
          const p = document.createElement('div');
          p.className = 'tt-firework-particle';
          const angle = (i / 18) * Math.PI * 2;
          const dist  = 70 + Math.random() * 90;
          p.style.cssText = `
            left:${cx}vw;top:${cy}vh;
            background:${colors[Math.floor(Math.random()*colors.length)]};
            --sx:${Math.cos(angle)*dist}px;
            --sy:${Math.sin(angle)*dist}px;
            animation-delay:${Math.random()*0.2}s;
            animation-duration:${0.7+Math.random()*0.4}s;
          `;
          document.body.appendChild(p);
          setTimeout(() => p.remove(), 1300);
        }
      }, b * 300);
    }
  };
  window.ttLaunchFireworks = launchFireworks;

  // Hook onto booking success button
  document.addEventListener('click', e => {
    const btn = e.target.closest('#btn-pay-now');
    if (btn) {
      setTimeout(() => {
        const successModal = document.querySelector('.booking-success, .success-msg, [class*="success"]');
        if (successModal) launchFireworks();
        else setTimeout(launchFireworks, 800);
      }, 500);
    }
  });

});
// ============================================================
// PRO ANIMATIONS ENGINE — PART 3
// Scroll Parallax CSS Var, Card Mouse Spotlight, Footer Reveal,
// Country Card Stagger Reset, Blob Injection, Preloader Exit Polish
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  // ----------------------------------------------------------
  // P1. SCROLL-LINKED CSS VARIABLE (--scroll-y for parallax layers)
  // ----------------------------------------------------------
  window.addEventListener('scroll', () => {
    document.documentElement.style.setProperty('--scroll-y', window.scrollY);
  }, { passive: true });

  // ----------------------------------------------------------
  // P2. CARD MOUSE-POSITION SPOTLIGHT (per card --mouse-x / --mouse-y)
  // ----------------------------------------------------------
  const spotlightSelector = '.country-card, .package-card, .blog-card';
  document.addEventListener('mousemove', e => {
    const card = e.target.closest(spotlightSelector);
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width * 100).toFixed(1) + '%';
    const y = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1) + '%';
    card.style.setProperty('--mouse-x', x);
    card.style.setProperty('--mouse-y', y);
  }, { passive: true });

  // ----------------------------------------------------------
  // P3. FOOTER INTERSECTION REVEAL
  // ----------------------------------------------------------
  const footer = document.getElementById('main-footer');
  if (footer) {
    const footerObs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        footer.classList.add('tt-revealed');
        footerObs.disconnect();
      }
    }, { threshold: 0.05 });
    footerObs.observe(footer);
  }

  // ----------------------------------------------------------
  // P4. COUNTRY GRID STAGGER — reset animation when new cards rendered
  // (so staggerPop fires fresh after filter/nav changes)
  // ----------------------------------------------------------
  const resetGridStagger = (grid) => {
    if (!grid) return;
    grid.querySelectorAll('.country-card').forEach(card => {
      card.style.animation = 'none';
      void card.offsetWidth; // force reflow
      card.style.animation = '';
    });
  };

  new MutationObserver(mutations => {
    mutations.forEach(m => {
      if (m.type === 'childList' && m.addedNodes.length) {
        const grid = m.target.closest('.country-grid');
        if (grid) resetGridStagger(grid);
      }
    });
  }).observe(document.body, { childList: true, subtree: true });

  // ----------------------------------------------------------
  // P5. MORPHING BLOB INJECTION INTO HERO
  // ----------------------------------------------------------
  const hero = document.querySelector('.hero');
  if (hero && !hero.querySelector('.tt-blob-1')) {
    const b1 = document.createElement('div');
    b1.className = 'tt-blob tt-blob-1';
    const b2 = document.createElement('div');
    b2.className = 'tt-blob tt-blob-2';
    hero.appendChild(b1);
    hero.appendChild(b2);
  }

  // ----------------------------------------------------------
  // P6. SMOOTH PRELOADER EXIT with .hiding class
  // ----------------------------------------------------------
  const preloader = document.getElementById('preloader');
  if (preloader) {
    const originalHide = () => {
      preloader.classList.add('hiding');
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 650);
    };
    // Intercept display:none assignments
    const obs = new MutationObserver(() => {
      if (preloader.style.display === 'none' && !preloader.classList.contains('hiding')) {
        preloader.style.display = 'flex';
        originalHide();
        obs.disconnect();
      }
    });
    obs.observe(preloader, { attributes: true, attributeFilter: ['style', 'class'] });
  }

  // ----------------------------------------------------------
  // P7. SECTION TITLE NEON REVEAL — re-observe on view change
  // ----------------------------------------------------------
  const neonTitleObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('tt-revealed');
        neonTitleObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });

  const observeSectionTitles = () => {
    document.querySelectorAll('.section-title:not(.tt-revealed)').forEach(el => {
      neonTitleObs.observe(el);
    });
  };
  observeSectionTitles();
  new MutationObserver(observeSectionTitles)
    .observe(document.body, { childList: true, subtree: true });

  // ----------------------------------------------------------
  // P8. STAT CARD BOUNCE TRIGGER VIA INTERSECTION
  // ----------------------------------------------------------
  const statObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('tt-bounce');
        statObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });

  const observeStats = () => {
    document.querySelectorAll('.stat-card:not(.tt-bounce)').forEach(el => statObs.observe(el));
  };
  observeStats();
  new MutationObserver(observeStats).observe(document.body, { childList: true, subtree: true });

  // ----------------------------------------------------------
  // P9. SEARCH BAR GLOW EXPAND (focus-within workaround for Safari)
  // ----------------------------------------------------------
  const searchBox = document.querySelector('.search-box');
  if (searchBox) {
    const inp = searchBox.querySelector('input');
    if (inp) {
      inp.addEventListener('focus', () => searchBox.classList.add('tt-search-focused'));
      inp.addEventListener('blur',  () => searchBox.classList.remove('tt-search-focused'));
    }
  }

  // ----------------------------------------------------------
  // P10. NAV LINK HOVER RIPPLE
  // ----------------------------------------------------------
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('mouseenter', function(e) {
      const ripple = document.createElement('span');
      ripple.style.cssText = `
        position:absolute;
        border-radius:50%;
        width:80px;height:80px;
        background:rgba(var(--accent-rgb,14,165,233),0.08);
        transform:scale(0);
        left:${e.offsetX - 40}px;
        top:${e.offsetY - 40}px;
        pointer-events:none;
        animation:rippleExpand 0.5s ease-out both;
      `;
      this.style.position = 'relative';
      this.style.overflow = 'hidden';
      this.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });

});
// ============================================================
// NEW ANIMATIONS ENGINE — PART 4
// WhatsApp Float, Scroll-To-Top, Orbs, Tilt Cards,
// Progress Bars, Star Rating, Map Pins, Ribbons, Hero Zoom
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  // ----------------------------------------------------------
  // A1. WHATSAPP FLOATING BUTTON — REMOVED
  // ----------------------------------------------------------

  // ----------------------------------------------------------
  // A2. SCROLL-TO-TOP BUTTON
  // ----------------------------------------------------------
  if (!document.getElementById('tt-scroll-top')) {
    const scrollBtn = document.createElement('button');
    scrollBtn.id = 'tt-scroll-top';
    scrollBtn.setAttribute('aria-label', 'Scroll to top');
    scrollBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="18 15 12 9 6 15"/>
      </svg>`;
    document.body.appendChild(scrollBtn);

    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        scrollBtn.classList.add('visible');
      } else {
        scrollBtn.classList.remove('visible');
        scrollBtn.style.opacity = '0';
        scrollBtn.style.pointerEvents = 'none';
      }
    }, { passive: true });

    scrollBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ----------------------------------------------------------
  // A3. HERO BACKGROUND ORBS INJECTION
  // ----------------------------------------------------------
  const hero = document.querySelector('.hero');
  if (hero && !hero.querySelector('.tt-orb-1')) {
    [1, 2, 3].forEach(n => {
      const orb = document.createElement('div');
      orb.className = `tt-orb tt-orb-${n}`;
      hero.appendChild(orb);
    });
  }

  // ----------------------------------------------------------
  // A4. HERO ZOOM ON SCROLL
  // ----------------------------------------------------------
  const heroBg = document.querySelector('.hero-bg-img');
  if (heroBg) {
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;
      const heroH = hero ? hero.offsetHeight : window.innerHeight;
      if (scrolled < heroH) {
        const zoom = 1 + (scrolled / heroH) * 0.12;
        document.querySelector('.hero').style.setProperty('--hero-zoom', zoom);
      }
    }, { passive: true });
  }

  // ----------------------------------------------------------
  // A5. 3D TILT CARDS — Apply to all major cards
  // ----------------------------------------------------------
  const applyTilt = () => {
    document.querySelectorAll('.country-card, .package-card, .hotel-card-item').forEach(card => {
      if (card.dataset.tiltApplied) return;
      card.dataset.tiltApplied = 'true';
      card.classList.add('tt-tilt-card');

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top)  / rect.height - 0.5;
        card.style.setProperty('--tilt-x', `${(-y * 10).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(x * 10).toFixed(2)}deg`);
      });

      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });
  };

  applyTilt();
  new MutationObserver(applyTilt).observe(document.body, { childList: true, subtree: true });

  // ----------------------------------------------------------
  // A6. ANIMATED PROGRESS BARS — trigger on scroll
  // ----------------------------------------------------------
  const progressObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target.querySelector('.tt-progress-bar-fill');
        if (fill) {
          fill.style.animationPlayState = 'running';
        }
        progressObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  const observeProgress = () => {
    document.querySelectorAll('.tt-progress-bar').forEach(bar => progressObs.observe(bar));
  };
  observeProgress();
  new MutationObserver(observeProgress).observe(document.body, { childList: true, subtree: true });

  // ----------------------------------------------------------
  // A7. STAR RATING — Auto-inject animated stars in packages
  // ----------------------------------------------------------
  const injectStars = () => {
    document.querySelectorAll('.star-rating, .hotel-stars, .pkg-rating').forEach(el => {
      if (el.dataset.starsAnimated) return;
      el.dataset.starsAnimated = 'true';
      const text = el.textContent.trim();
      if (text && !el.querySelector('span')) {
        const stars = text.replace(/[^\u2605\u2606★☆⭐]/g, '');
        if (stars.length > 0) {
          el.innerHTML = [...stars].map(s => `<span>${s}</span>`).join('');
        }
      }
    });
  };
  injectStars();
  new MutationObserver(injectStars).observe(document.body, { childList: true, subtree: true });

  // ----------------------------------------------------------
  // A8. MAP PIN on Country Cards hover
  // ----------------------------------------------------------
  document.querySelectorAll('.country-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      const flag = card.querySelector('.country-flag, .country-emoji, [class*="flag"]');
      if (flag) flag.style.animation = 'pinDrop 0.5s cubic-bezier(0.34,1.56,0.64,1) both';
    });
    card.addEventListener('mouseleave', () => {
      const flag = card.querySelector('.country-flag, .country-emoji, [class*="flag"]');
      if (flag) flag.style.animation = '';
    });
  });

  // ----------------------------------------------------------
  // A9. HOT DEAL RIBBONS — Inject on featured/student packages
  // ----------------------------------------------------------
  const addRibbons = () => {
    document.querySelectorAll('.package-card').forEach((card, i) => {
      if (card.querySelector('.tt-ribbon')) return;
      const title = card.querySelector('h3, h4, .pkg-title');
      if (!title) return;
      const text = title.textContent.toLowerCase();
      let ribbon = null;

      if (text.includes('student') || text.includes('study')) {
        ribbon = document.createElement('div');
        ribbon.className = 'tt-ribbon tt-ribbon-accent';
        ribbon.textContent = '🎓 Student Deal';
      } else if (i === 0) {
        ribbon = document.createElement('div');
        ribbon.className = 'tt-ribbon';
        ribbon.textContent = '🔥 Most Popular';
      }

      if (ribbon) {
        card.style.position = 'relative';
        card.appendChild(ribbon);
      }
    });
  };
  addRibbons();
  new MutationObserver(addRibbons).observe(document.body, { childList: true, subtree: true });

  // ----------------------------------------------------------
  // A10. WAVE BG on Alternating Sections
  // ----------------------------------------------------------
  document.querySelectorAll('.section-padding').forEach((section, i) => {
    if (i % 2 === 0) section.classList.add('tt-wave-bg');
  });

  // ----------------------------------------------------------
  // A11. CONFETTI on Booking Success
  // ----------------------------------------------------------
  const launchConfetti = (x, y) => {
    const colors = ['#64ffda','#0ea5e9','#fbbf24','#f87171','#a78bfa','#34d399'];
    for (let i = 0; i < 60; i++) {
      const piece = document.createElement('div');
      piece.className = 'tt-confetti-piece';
      const angle = Math.random() * Math.PI * 2;
      const dist = 80 + Math.random() * 160;
      const rot = (Math.random() - 0.5) * 720;
      piece.style.cssText = `
        left: ${x || window.innerWidth/2}px;
        top:  ${y || window.innerHeight/2}px;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        --sx: ${Math.cos(angle) * dist}px;
        --sy: ${Math.sin(angle) * dist}px;
        --rot: ${rot}deg;
        width: ${6 + Math.random() * 10}px;
        height: ${6 + Math.random() * 10}px;
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
        animation-delay: ${Math.random() * 0.3}s;
        animation-duration: ${0.9 + Math.random() * 0.5}s;
      `;
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 1500);
    }

    // Burst ring
    const ring = document.createElement('div');
    ring.className = 'tt-burst-ring';
    ring.style.cssText = `left:${x||window.innerWidth/2}px; top:${y||window.innerHeight/2}px;`;
    document.body.appendChild(ring);
    setTimeout(() => ring.remove(), 900);
  };

  window.ttLaunchConfetti = launchConfetti;

  // Hook onto payment/booking success
  document.addEventListener('click', e => {
    const payBtn = e.target.closest('#btn-pay-now');
    if (payBtn) {
      const rect = payBtn.getBoundingClientRect();
      setTimeout(() => {
        launchConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }, 400);
    }
  });

  // ----------------------------------------------------------
  // A12. GRADIENT BORDER on stat/detail cards
  // ----------------------------------------------------------
  const applyGradientBorder = () => {
    document.querySelectorAll('.stat-card, .detail-info-card').forEach(card => {
      if (!card.classList.contains('tt-gradient-border')) {
        card.classList.add('tt-gradient-border');
      }
    });
  };
  applyGradientBorder();
  new MutationObserver(applyGradientBorder).observe(document.body, { childList: true, subtree: true });

  // ----------------------------------------------------------
  // A13. PRICE TAG BOUNCE — re-trigger on new content
  // ----------------------------------------------------------
  const triggerPriceAnimations = () => {
    document.querySelectorAll('.pkg-price, .package-price, .price-tag').forEach(el => {
      if (el.dataset.priceAnimated) return;
      el.dataset.priceAnimated = 'true';
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
    });
  };
  new MutationObserver(triggerPriceAnimations).observe(document.body, { childList: true, subtree: true });

  // ----------------------------------------------------------
  // A14. WAVE BG on Section Padding (grid overlay on hero)
  // ----------------------------------------------------------
  if (hero) hero.classList.add('tt-grid-overlay');

  // Init 3D scroll reveal on first load
  setTimeout(init3DScrollReveal, 400);

});