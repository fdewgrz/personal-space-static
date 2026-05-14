const STORAGE_KEYS = {
  USERS: 'ps_static_users',
  POSTS: 'ps_static_posts',
  CURRENT_USER: 'ps_static_current_user'
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getUsers() {
  return readStorage(STORAGE_KEYS.USERS, []);
}

function saveUsers(users) {
  writeStorage(STORAGE_KEYS.USERS, users);
}

function getPosts() {
  return readStorage(STORAGE_KEYS.POSTS, []);
}

function savePosts(posts) {
  writeStorage(STORAGE_KEYS.POSTS, posts);
}

function getCurrentUser() {
  return readStorage(STORAGE_KEYS.CURRENT_USER, null);
}

function setCurrentUser(user) {
  writeStorage(STORAGE_KEYS.CURRENT_USER, user);
}

function clearCurrentUser() {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
}

function showNotice(element, message, type) {
  if (!element) {
    return;
  }

  element.textContent = message;
  element.className = `notice ${type}`;
  element.classList.remove('hidden');

  setTimeout(() => {
    element.classList.add('hidden');
  }, 2500);
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(dateString));
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function hashPassword(password) {
  return btoa(unescape(encodeURIComponent(password)));
}

function switchTab(mode) {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const showLoginBtn = document.getElementById('showLoginBtn');
  const showRegisterBtn = document.getElementById('showRegisterBtn');

  if (mode === 'login') {
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    showLoginBtn.classList.add('active');
    showRegisterBtn.classList.remove('active');
    return;
  }

  loginForm.classList.add('hidden');
  registerForm.classList.remove('hidden');
  showLoginBtn.classList.remove('active');
  showRegisterBtn.classList.add('active');
}

function renderTopbar() {
  const topbarActions = document.getElementById('topbarActions');
  const user = getCurrentUser();

  if (!topbarActions) {
    return;
  }

  if (!user) {
    topbarActions.innerHTML = '<span class="badge">未登录模式</span>';
    return;
  }

  topbarActions.innerHTML = `
    <span class="badge">@${user.username}</span>
    <button class="button danger" id="logoutBtn" type="button">退出登录</button>
  `;

  document.getElementById('logoutBtn').addEventListener('click', () => {
    clearCurrentUser();
    renderApp();
  });
}

function renderSidebar() {
  const currentUsername = document.getElementById('currentUsername');
  const currentHint = document.getElementById('currentHint');
  const user = getCurrentUser();

  if (!user) {
    currentUsername.textContent = '未登录';
    currentHint.textContent = '注册后即可发布文字和图片动态，数据保存在当前浏览器。';
    return;
  }

  currentUsername.textContent = user.username;
  currentHint.textContent = '你已登录，现在可以在这台设备的当前浏览器里发布动态。';
}

function renderComposer() {
  const composerCard = document.getElementById('composerCard');
  const postForm = document.getElementById('postForm');
  const user = getCurrentUser();

  if (!user) {
    composerCard.style.opacity = '0.72';
    const fields = postForm.querySelectorAll('textarea, input, button');
    fields.forEach((field) => {
      field.disabled = true;
    });
    return;
  }

  composerCard.style.opacity = '1';
  const fields = postForm.querySelectorAll('textarea, input, button');
  fields.forEach((field) => {
    field.disabled = false;
  });
}

function renderAuthCard() {
  const authCard = document.getElementById('authCard');
  const user = getCurrentUser();

  authCard.classList.toggle('hidden', !!user);
}

function renderPosts() {
  const postsContainer = document.getElementById('postsContainer');
  const posts = getPosts().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (!posts.length) {
    postsContainer.innerHTML = `
      <div class="card empty-card">
        <h3>还没有动态</h3>
        <p>先注册并发布第一条内容吧。</p>
      </div>
    `;
    return;
  }

  postsContainer.innerHTML = posts
    .map((post) => {
      const imageHtml = post.imageData
        ? `<img class="post-image" src="${post.imageData}" alt="动态图片" />`
        : '';

      return `
        <article class="card post-card">
          <div class="post-head">
            <div>
              <div class="post-author">@${escapeHtml(post.username)}</div>
              <div class="post-time">${formatDate(post.createdAt)}</div>
            </div>
          </div>
          <p class="post-content">${escapeHtml(post.content)}</p>
          ${imageHtml}
        </article>
      `;
    })
    .join('');
}

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve('');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('图片读取失败，请重试。'));
    reader.readAsDataURL(file);
  });
}

function bindAuthEvents() {
  const showLoginBtn = document.getElementById('showLoginBtn');
  const showRegisterBtn = document.getElementById('showRegisterBtn');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const authNotice = document.getElementById('authNotice');

  showLoginBtn.addEventListener('click', () => switchTab('login'));
  showRegisterBtn.addEventListener('click', () => switchTab('register'));

  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    const users = getUsers();
    const user = users.find((item) => item.username === username);

    if (!user || user.passwordHash !== hashPassword(password)) {
      showNotice(authNotice, '用户名或密码不正确。', 'error');
      return;
    }

    setCurrentUser({
      id: user.id,
      username: user.username
    });

    loginForm.reset();
    renderApp();
  });

  registerForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const username = document.getElementById('registerUsername').value.trim();
    const password = document.getElementById('registerPassword').value;
    const users = getUsers();

    if (username.length < 3 || username.length > 20) {
      showNotice(authNotice, '用户名长度需在 3 到 20 位之间。', 'error');
      return;
    }

    if (password.length < 6) {
      showNotice(authNotice, '密码至少需要 6 位。', 'error');
      return;
    }

    if (users.some((item) => item.username === username)) {
      showNotice(authNotice, '该用户名已存在，请换一个。', 'error');
      return;
    }

    const newUser = {
      id: `user_${Date.now()}`,
      username,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);
    setCurrentUser({
      id: newUser.id,
      username: newUser.username
    });

    registerForm.reset();
    renderApp();
  });
}

function bindPostEvents() {
  const postForm = document.getElementById('postForm');
  const postNotice = document.getElementById('postNotice');
  const clearPostsBtn = document.getElementById('clearPostsBtn');

  postForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const user = getCurrentUser();
    if (!user) {
      showNotice(postNotice, '请先登录后再发布动态。', 'error');
      return;
    }

    const content = document.getElementById('postContent').value.trim();
    const imageFile = document.getElementById('postImage').files[0];

    if (!content) {
      showNotice(postNotice, '动态内容不能为空。', 'error');
      return;
    }

    try {
      const imageData = await readImageAsDataUrl(imageFile);
      const posts = getPosts();

      posts.push({
        id: `post_${Date.now()}`,
        userId: user.id,
        username: user.username,
        content,
        imageData,
        createdAt: new Date().toISOString()
      });

      savePosts(posts);
      postForm.reset();
      showNotice(postNotice, '动态发布成功。', 'success');
      renderPosts();
    } catch (error) {
      showNotice(postNotice, error.message, 'error');
    }
  });

  clearPostsBtn.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEYS.POSTS);
    renderPosts();
  });
}

function renderApp() {
  renderTopbar();
  renderSidebar();
  renderAuthCard();
  renderComposer();
  renderPosts();
}

function init() {
  bindAuthEvents();
  bindPostEvents();
  renderApp();
}

init();
