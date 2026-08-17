const state = {
  user: null,
  page: 1,
  totalPages: 1,
  activeFilter: '',
};


const els = {
  companyLogo: document.getElementById('company-logo'),
  companyName: document.getElementById('company-name'),
  totalOrders: document.getElementById('total-orders'),
  totalSpent: document.getElementById('total-spent'),
  authBtn: document.getElementById('auth-btn'),
  logoutBtn: document.getElementById('logout-btn'),
  filters: document.getElementById('filters'),
  productsList: document.getElementById('products-list'),
  pagination: document.getElementById('pagination'),
  loginModal: document.getElementById('login-modal'),
  loginForm: document.getElementById('login-form'),
  closeModal: document.getElementById('close-modal'),
  cancelLogin: document.getElementById('cancel-login'),
  loginEmail: document.getElementById('login-email'),
  loginPassword: document.getElementById('login-password'),
  loginError: document.getElementById('login-error'),
};

function showLoginModal() {
  els.loginModal.classList.remove('hidden');
}

function hideLoginModal() {
  els.loginModal.classList.add('hidden');
  clearLoginValidation();
}

function clearLoginValidation() {
  els.loginEmail.classList.remove('invalid');
  els.loginPassword.classList.remove('invalid');
  els.loginError.textContent = '';
  els.loginForm.reset();
}

function requireAuth() {
  if (state.user) return true;
  showLoginModal();
  return false;
}

function updateAuthUI() {
  if (state.user) {
    els.authBtn.textContent = state.user.name;
    els.authBtn.disabled = true;
    els.logoutBtn.classList.remove('hidden');
  } else {
    els.authBtn.textContent = 'Login';
    els.authBtn.disabled = false;
    els.logoutBtn.classList.add('hidden');
  }
}

async function loadCompany() {
  try {
    const query = state.user ? `?userId=${state.user.id}` : '';
    const res = await fetch(`http://localhost:3000/api/company${query}`);
    const data = await res.json();

    if (data.company) {
      els.companyLogo.src = data.company.logoUrl || 'CoffeeHouse.png';
      els.companyName.textContent = data.company.name || 'CoffeeHouse';
    }

    if (data.stats) {
      els.totalOrders.textContent = data.stats.totalOrders || 0;
      const spent = Number(data.stats.totalSpent || 0).toFixed(2).replace('.', ',');
      els.totalSpent.textContent = `R$ ${spent}`;
    }
  } catch (err) {
    console.error('Erro ao carregar dados do perfil:', err);
  }
}

async function loadProducts() {
  try {
    const params = new URLSearchParams({ page: state.page });
    if (state.activeFilter) params.set('category', state.activeFilter);
    if (state.user) params.set('currentUserId', state.user.id);

    const res = await fetch(`http://localhost:3000/api/products?${params}`);
    const data = await res.json();

    state.totalPages = data.totalPages || 1;
    renderProducts(data.data || []);
    renderPagination();
  } catch (err) {
    console.error('Erro ao carregar produtos:', err);
  }
}


function renderProducts(products) {
  els.productsList.innerHTML = '';
  const tpl = document.getElementById('product-card-template');

  products.forEach((product) => {
    const card = tpl.content.firstElementChild.cloneNode(true);

    card.querySelector('.product-emoji').textContent = product.emoji || '☕';
    card.querySelector('.product-title').textContent = product.title || product.name;
    card.querySelector('.quantity').textContent = '1 un.';
    card.querySelector('.prep-time').textContent = product.preparationTime || 0;
    card.querySelector('.price').textContent = Number(product.price).toFixed(2).replace('.', ',');

    const likeBtn = card.querySelector('.like-btn');
    const commentBtn = card.querySelector('.comment-btn');
    const likesCount = card.querySelector('.likes-count');
    const commentsCount = card.querySelector('.comments-count');
    const commentBox = card.querySelector('.comment-box');
    const commentInput = card.querySelector('.comment-input');
    const sendComment = card.querySelector('.send-comment');

    likesCount.textContent = product.likesCount;
    commentsCount.textContent = product.commentsCount;

    if (product.likedByCurrentUser) {
      likeBtn.classList.add('liked');
    }

 
    likeBtn.addEventListener('click', async () => {
      if (!requireAuth()) return;

      try {
        const res = await fetch(`http://localhost:3000/api/products/${product.id}/like`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: state.user.id }),
        });

        if (!res.ok) return;
        const payload = await res.json();
        likesCount.textContent = payload.likesCount;
        likeBtn.classList.toggle('liked', payload.liked);
      } catch (err) {
        console.error('Erro ao curtir:', err);
      }
    });

  
    commentBtn.addEventListener('click', () => {
      if (!requireAuth()) return;
      commentBox.classList.toggle('hidden');
    });

   
    sendComment.addEventListener('click', async () => {
      if (!requireAuth()) return;

      const text = commentInput.value.trim();
      if (!text) return;

      try {
        const res = await fetch(`http://localhost:3000/api/products/${product.id}/comments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: state.user.id, content: text }),
        });

        if (!res.ok) return;
        const payload = await res.json();
        commentsCount.textContent = payload.commentsCount;
        commentInput.value = '';
      } catch (err) {
        console.error('Erro ao comentar:', err);
      }
    });

    els.productsList.appendChild(card);
  });
}

function renderPagination() {
  els.pagination.innerHTML = '';

  for (let i = 1; i <= state.totalPages; i++) {
    const btn = document.createElement('button');
    btn.classList.add('page-btn');
    if (i === state.page) btn.classList.add('active');
    btn.textContent = i;

    btn.addEventListener('click', () => {
      state.page = i;
      loadProducts();
    });

    els.pagination.appendChild(btn);
  }
}


els.authBtn.addEventListener('click', showLoginModal);
els.closeModal.addEventListener('click', hideLoginModal);
els.cancelLogin.addEventListener('click', hideLoginModal);


els.loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearLoginValidation();

  const email = els.loginEmail.value.trim();
  const password = els.loginPassword.value.trim();

  try {
    const res = await fetch('http://localhost:3000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      els.loginEmail.classList.add('invalid');
      els.loginPassword.classList.add('invalid');
      els.loginError.textContent = data.message || 'email ou senha incorreta';
      return;
    }

    state.user = data.user;
    hideLoginModal();
    updateAuthUI();
    loadCompany();
    loadProducts();
  } catch (err) {
    els.loginError.textContent = 'Erro ao realizar login. Tente novamente.';
  }
});


els.logoutBtn.addEventListener('click', () => {
  state.user = null;
  state.page = 1;
  updateAuthUI();
  loadCompany();
  loadProducts();
});


els.filters.addEventListener('click', (e) => {
  if (!e.target.classList.contains('filter-btn')) return;

  const buttons = els.filters.querySelectorAll('.filter-btn');
  buttons.forEach((btn) => btn.classList.remove('active'));
  e.target.classList.add('active');

  state.activeFilter = e.target.getAttribute('data-category') || '';
  state.page = 1;
  loadProducts();
});


document.addEventListener('DOMContentLoaded', () => {
  updateAuthUI();
  loadCompany();
  loadProducts();
});