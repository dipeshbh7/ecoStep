const STORAGE_KEYS = {
  session: 'ecostep.session',
  users: 'ecostep.users',
  actions: 'ecostep.actions',
  posts: 'ecostep.posts',
  likedPosts: 'ecostep.likedPosts',
  acceptedChallenges: 'ecostep.acceptedChallenges',
};

const ECO_ACTIONS = [
  { id: 'walk', label: 'Walked or biked instead of driving', points: 25, co2: 1.8 },
  { id: 'recycle', label: 'Recycled household waste', points: 15, co2: 0.7 },
  { id: 'tree', label: 'Planted or cared for a tree', points: 50, co2: 2.4 },
  { id: 'bag', label: 'Used a reusable bag or bottle', points: 10, co2: 0.3 },
  { id: 'energy', label: 'Reduced energy use at home', points: 20, co2: 1.2 },
];

const CHALLENGES = [
  { id: 'energy-week', title: 'Energy Light Week', goal: 'Cut unnecessary electricity use for five days.', progress: 65, reward: 120 },
  { id: 'zero-waste', title: 'Low Waste Lunch', goal: 'Pack reusable containers for three lunches.', progress: 30, reward: 90 },
  { id: 'walk-local', title: 'Walk Local', goal: 'Walk or bike for nearby errands this week.', progress: 80, reward: 140 },
  { id: 'cleanup', title: 'Community Cleanup', goal: 'Join or organize a cleanup in your area.', progress: 45, reward: 160 },
];

const REWARDS = [
  { id: 'seedling', title: 'Seedling Kit', cost: 150, description: 'A starter reward for balcony or kitchen gardening.' },
  { id: 'tree', title: 'Plant a Tree', cost: 300, description: 'Convert points into a tree-planting pledge.' },
  { id: 'store', title: 'Eco Store Voucher', cost: 500, description: 'A sample partner reward for sustainable products.' },
];

const UPCYCLE_IDEAS = [
  { keywords: ['jar', 'bottle', 'glass'], idea: 'Clean it, remove the label, and turn it into a herb planter, candle holder, or pantry storage jar. Add a paper label so it stays useful.' },
  { keywords: ['cardboard', 'box', 'carton'], idea: 'Cut it into drawer dividers, seedling pots, gift tags, or a desk organizer. Reinforce corners with tape or scrap paper.' },
  { keywords: ['shirt', 'tshirt', 't-shirt', 'cloth', 'fabric'], idea: 'Turn soft fabric into cleaning rags, tote bags, braided plant hangers, or reusable gift wrap.' },
  { keywords: ['plastic', 'container'], idea: 'Wash it well and reuse it as a drawer tray, seed starter, paint-water cup, or small hardware organizer.' },
  { keywords: ['paper', 'newspaper', 'magazine'], idea: 'Use it for compost browns, seed envelopes, recycled note pads, or protective wrapping for fragile items.' },
];

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer)).map(byte => byte.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password) {
  if (!crypto?.subtle) {
    return password;
  }
  const data = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return toHex(digest);
}

function isValidImageUrl(value) {
  if (!value) return false;
  try {
    const url = new URL(value, location.href);
    return ['http:', 'https:'].includes(url.protocol);
  } catch {
    return false;
  }
}

function getSession() {
  return readJson(STORAGE_KEYS.session, null);
}

function setSession(user) {
  writeJson(STORAGE_KEYS.session, user);
}

function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.session);
}

function showToast(message, type = 'info') {
  const region = $('#toast-region');
  if (!region) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  region.appendChild(toast);

  setTimeout(() => toast.classList.add('is-visible'), 10);
  setTimeout(() => {
    toast.classList.remove('is-visible');
    setTimeout(() => toast.remove(), 250);
  }, 3200);
}

function navigate(pageName) {
  const isPrivate = ['dashboard', 'profile'].includes(pageName);
  const session = getSession();

  if (isPrivate && !session) {
    showToast('Please sign in to view that page.', 'warning');
    pageName = 'signin';
  }

  $$('[data-page]').forEach(page => {
    page.classList.toggle('is-active', page.id === pageName);
  });

  $$('[data-nav]').forEach(link => {
    link.classList.toggle('is-active', link.dataset.nav === pageName);
  });

  const navMenu = $('#nav-menu');
  const navToggle = $('.nav-toggle');
  navMenu?.classList.remove('is-open');
  navToggle?.setAttribute('aria-expanded', 'false');

  if (location.hash !== `#${pageName}`) {
    history.pushState(null, '', `#${pageName}`);
  }

  renderApp();
}

function updateAuthNavigation() {
  const session = getSession();
  $$('[data-private]').forEach(item => {
    item.hidden = !session;
  });
  const signout = $('[data-auth-action="signout"]');
  if (signout) signout.hidden = !session;
}

function populateActionSelect() {
  const select = $('#action-type');
  if (!select || select.options.length) return;

  ECO_ACTIONS.forEach(action => {
    const option = document.createElement('option');
    option.value = action.id;
    option.textContent = `${action.label} (+${action.points} pts)`;
    select.appendChild(option);
  });
}

function getUserActions() {
  const session = getSession();
  if (!session) return [];
  return readJson(STORAGE_KEYS.actions, []).filter(action => action.userEmail === session.email);
}

function renderDashboard() {
  const actions = getUserActions();
  const points = actions.reduce((sum, action) => sum + action.points, 0);
  const co2 = actions.reduce((sum, action) => sum + action.co2, 0);

  $('#points-total').textContent = String(points);
  $('#actions-total').textContent = String(actions.length);
  $('#co2-total').textContent = co2.toFixed(1);

  const list = $('#activity-list');
  const empty = $('#empty-activity');
  if (!list || !empty) return;

  list.innerHTML = '';
  empty.hidden = actions.length > 0;

  actions
    .slice()
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 6)
    .forEach(action => {
      const li = document.createElement('li');
      const note = action.note ? ` - ${action.note}` : '';
      const label = document.createElement('span');
      const points = document.createElement('strong');
      label.textContent = `${action.label}${note}`;
      points.textContent = `+${action.points}`;
      li.append(label, points);
      list.appendChild(li);
    });
}

function renderChallenges() {
  const grid = $('#challenge-grid');
  if (!grid) return;

  const accepted = readJson(STORAGE_KEYS.acceptedChallenges, []);
  grid.innerHTML = '';

  CHALLENGES.forEach(challenge => {
    const card = document.createElement('article');
    card.className = 'challenge-card card';
    const isAccepted = accepted.includes(challenge.id);
    const header = document.createElement('div');
    header.className = 'card-row';

    const title = document.createElement('h2');
    title.textContent = challenge.title;

    const reward = document.createElement('span');
    reward.textContent = `${challenge.reward} pts`;
    header.append(title, reward);

    const goal = document.createElement('p');
    goal.textContent = challenge.goal;

    const progress = document.createElement('div');
    progress.className = 'progress';
    progress.setAttribute('role', 'progressbar');
    progress.setAttribute('aria-valuemin', '0');
    progress.setAttribute('aria-valuemax', '100');
    progress.setAttribute('aria-valuenow', String(challenge.progress));
    progress.setAttribute('aria-label', `${challenge.progress}% complete`);
    const progressBar = document.createElement('span');
    progressBar.style.width = `${challenge.progress}%`;
    progress.appendChild(progressBar);

    const button = document.createElement('button');
    button.className = `button ${isAccepted ? 'button-secondary' : 'button-primary'}`;
    button.type = 'button';
    button.dataset.challenge = challenge.id;
    button.textContent = isAccepted ? 'Joined' : 'Join challenge';

    card.append(header, goal, progress, button);
    grid.appendChild(card);
  });
}

function renderRewards() {
  const grid = $('#reward-grid');
  if (!grid) return;

  const points = getUserActions().reduce((sum, action) => sum + action.points, 0);
  grid.innerHTML = '';

  REWARDS.forEach(reward => {
    const canClaim = points >= reward.cost;
    const card = document.createElement('article');
    card.className = 'card reward-card';

    const title = document.createElement('h2');
    title.textContent = reward.title;

    const description = document.createElement('p');
    description.textContent = reward.description;

    const row = document.createElement('div');
    row.className = 'card-row';

    const costText = document.createElement('strong');
    costText.textContent = `${reward.cost} pts`;

    const button = document.createElement('button');
    button.className = `button ${canClaim ? 'button-primary' : 'button-secondary'}`;
    button.type = 'button';
    button.disabled = !canClaim;
    button.textContent = canClaim ? 'Claim' : 'Keep earning';

    row.append(costText, button);
    card.append(title, description, row);
    grid.appendChild(card);
  });
}

function renderPosts() {
  const list = $('#post-list');
  const empty = $('#empty-posts');
  if (!list || !empty) return;

  const posts = readJson(STORAGE_KEYS.posts, []).sort((a, b) => b.createdAt - a.createdAt);
  const likedPosts = readJson(STORAGE_KEYS.likedPosts, []);
  list.innerHTML = '';
  empty.hidden = posts.length > 0;

  posts.forEach(post => {
    const article = document.createElement('article');
    article.className = 'post-card';

    const safeDate = new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(post.createdAt));

    if (post.image) {
      try {
        new URL(post.image, location.href);
        const image = document.createElement('img');
        image.src = post.image;
        image.alt = post.title;
        image.loading = 'lazy';
        image.referrerPolicy = 'no-referrer';
        article.appendChild(image);
      } catch {
        // Skip invalid image URLs from older saved posts.
      }
    }

    const body = document.createElement('div');
    body.className = 'post-body';

    const meta = document.createElement('p');
    meta.className = 'post-meta';
    meta.textContent = `${post.author} - ${safeDate}`;

    const title = document.createElement('h2');
    title.textContent = post.title;

    const description = document.createElement('p');
    description.textContent = post.description || 'No description added.';

    const likeButton = document.createElement('button');
    likeButton.className = 'text-button like-button';
    likeButton.type = 'button';
    likeButton.dataset.like = post.id;
    likeButton.setAttribute('aria-pressed', String(likedPosts.includes(post.id)));
    likeButton.textContent = `${likedPosts.includes(post.id) ? 'Liked' : 'Like'} (${post.likes || 0})`;

    body.append(meta, title, description, likeButton);
    article.appendChild(body);
    list.appendChild(article);
  });
}

function renderProfile() {
  const session = getSession();
  if (!session) return;

  $('#profile-name').textContent = session.name;
  $('#profile-email').textContent = session.email;
  $('#profile-avatar').textContent = session.name.slice(0, 1).toUpperCase();
}

function renderApp() {
  updateAuthNavigation();
  populateActionSelect();
  renderDashboard();
  renderChallenges();
  renderRewards();
  renderPosts();
  renderProfile();
}

async function handleSignup(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const name = String(formData.get('name')).trim();
  const email = String(formData.get('email')).trim().toLowerCase();
  const password = String(formData.get('password'));
  const confirmPassword = String(formData.get('confirmPassword'));

  if (password !== confirmPassword) {
    showToast('Passwords do not match.', 'error');
    return;
  }

  const users = readJson(STORAGE_KEYS.users, []);
  if (users.some(user => user.email === email)) {
    showToast('An account with this email already exists.', 'warning');
    return;
  }

  const passwordHash = await hashPassword(password);
  const user = { name, email, passwordHash };
  writeJson(STORAGE_KEYS.users, [...users, user]);
  setSession({ name, email });
  form.reset();
  showToast('Account created. Welcome to Eco Step.', 'success');
  navigate('dashboard');
}

async function handleSignin(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const email = String(formData.get('email')).trim().toLowerCase();
  const password = String(formData.get('password'));
  const passwordHash = await hashPassword(password);
  const users = readJson(STORAGE_KEYS.users, []);
  const user = users.find(candidate => candidate.email === email && candidate.passwordHash === passwordHash);

  if (!user) {
    showToast('No matching demo account found in this browser.', 'error');
    return;
  }

  setSession({ name: user.name, email: user.email });
  form.reset();
  showToast('Signed in successfully.', 'success');
  navigate('dashboard');
}

function handleActionSubmit(event) {
  event.preventDefault();
  const session = getSession();
  if (!session) {
    navigate('signin');
    return;
  }

  const form = event.currentTarget;
  const formData = new FormData(form);
  const type = String(formData.get('type'));
  const note = String(formData.get('note') || '').trim();
  const template = ECO_ACTIONS.find(action => action.id === type);
  if (!template) return;

  const actions = readJson(STORAGE_KEYS.actions, []);
  actions.push({
    ...template,
    note,
    userEmail: session.email,
    createdAt: Date.now(),
  });

  writeJson(STORAGE_KEYS.actions, actions);
  form.reset();
  showToast(`Logged: ${template.label}`, 'success');
  renderApp();
}

function handlePostSubmit(event) {
  event.preventDefault();
  const session = getSession() || { name: 'Community member', email: 'anonymous' };
  const form = event.currentTarget;
  const formData = new FormData(form);
  const title = String(formData.get('title')).trim();
  const description = String(formData.get('description') || '').trim();
  const imageValue = String(formData.get('image') || '').trim();
  const image = imageValue && isValidImageUrl(imageValue) ? imageValue : '';

  if (!title) {
    showToast('Add a title before publishing.', 'warning');
    return;
  }

  if (imageValue && !image) {
    showToast('Image URL must use http or https.', 'warning');
    return;
  }

  const posts = readJson(STORAGE_KEYS.posts, []);
  const postId = window.crypto?.randomUUID ? window.crypto.randomUUID() : String(Date.now());
  posts.push({
    id: postId,
    title,
    description,
    image,
    author: session.name,
    likes: 0,
    createdAt: Date.now(),
  });

  writeJson(STORAGE_KEYS.posts, posts);
  form.reset();
  showToast('Post published.', 'success');
  renderPosts();
}

function handleChallengeClick(event) {
  const button = event.target.closest('[data-challenge]');
  if (!button) return;

  const challengeId = button.dataset.challenge;
  const accepted = readJson(STORAGE_KEYS.acceptedChallenges, []);
  if (!accepted.includes(challengeId)) {
    accepted.push(challengeId);
    writeJson(STORAGE_KEYS.acceptedChallenges, accepted);
    showToast('Challenge joined.', 'success');
    renderChallenges();
  }
}

function handleLikeClick(event) {
  const button = event.target.closest('[data-like]');
  if (!button) return;

  const postId = button.dataset.like;
  const posts = readJson(STORAGE_KEYS.posts, []);
  const likedPosts = readJson(STORAGE_KEYS.likedPosts, []);
  const post = posts.find(item => item.id === postId);
  if (!post) return;

  if (likedPosts.includes(postId)) {
    post.likes = Math.max(0, (post.likes || 0) - 1);
    writeJson(STORAGE_KEYS.likedPosts, likedPosts.filter(id => id !== postId));
  } else {
    post.likes = (post.likes || 0) + 1;
    writeJson(STORAGE_KEYS.likedPosts, [...likedPosts, postId]);
  }

  writeJson(STORAGE_KEYS.posts, posts);
  renderPosts();
}

function getUpcycleIdea(input) {
  const normalized = input.toLowerCase();
  const match = UPCYCLE_IDEAS.find(item => item.keywords.some(keyword => normalized.includes(keyword)));
  return match?.idea || 'Start by cleaning the item, checking what material it is, and choosing a reuse that solves a real need: storage, planting, repair, gifting, or organizing.';
}

function addAssistantMessage(message, type = 'assistant') {
  const messages = $('#assistant-messages');
  if (!messages) return;
  const bubble = document.createElement('p');
  bubble.className = `assistant-message ${type}`;
  bubble.textContent = message;
  messages.appendChild(bubble);
  messages.scrollTop = messages.scrollHeight;
}

function initAssistant() {
  const panel = $('#assistant-panel');
  const toggle = $('#assistant-toggle');
  const close = $('#assistant-close');
  const form = $('#assistant-form');

  function setOpen(isOpen) {
    panel.classList.toggle('is-open', isOpen);
    panel.setAttribute('aria-hidden', String(!isOpen));
    toggle.setAttribute('aria-expanded', String(isOpen));
    if (isOpen && !$('#assistant-messages').children.length) {
      addAssistantMessage('Tell me what item you want to reuse and I will suggest a practical upcycling idea.');
    }
  }

  toggle?.addEventListener('click', () => setOpen(!panel.classList.contains('is-open')));
  close?.addEventListener('click', () => setOpen(false));
  form?.addEventListener('submit', event => {
    event.preventDefault();
    const input = $('#assistant-input');
    const value = input.value.trim();
    if (!value) return;
    addAssistantMessage(value, 'user');
    addAssistantMessage(getUpcycleIdea(value));
    input.value = '';
  });
}

function bindEvents() {
  document.addEventListener('click', event => {
    const routeButton = event.target.closest('[data-route]');
    const navLink = event.target.closest('[data-nav]');
    const signout = event.target.closest('[data-auth-action="signout"]');

    if (routeButton) navigate(routeButton.dataset.route);
    if (navLink) {
      event.preventDefault();
      navigate(navLink.dataset.nav);
    }
    if (signout) {
      clearSession();
      showToast('Signed out.', 'info');
      navigate('home');
    }
  });

  $('.nav-toggle')?.addEventListener('click', event => {
    const menu = $('#nav-menu');
    const isOpen = menu.classList.toggle('is-open');
    event.currentTarget.setAttribute('aria-expanded', String(isOpen));
  });

  $('#signup-form')?.addEventListener('submit', handleSignup);
  $('#signin-form')?.addEventListener('submit', handleSignin);
  $('#action-form')?.addEventListener('submit', handleActionSubmit);
  $('#post-form')?.addEventListener('submit', handlePostSubmit);
  $('#challenge-grid')?.addEventListener('click', handleChallengeClick);
  $('#post-list')?.addEventListener('click', handleLikeClick);

  window.addEventListener('popstate', () => {
    const pageName = location.hash.replace('#', '') || 'home';
    navigate(pageName);
  });
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  navigator.serviceWorker.register('./service-worker.js').catch(error => {
    console.warn('Service worker registration failed:', error);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  bindEvents();
  initAssistant();
  renderApp();
  navigate(location.hash.replace('#', '') || (getSession() ? 'dashboard' : 'home'));
  registerServiceWorker();
});
