// ============================================
// FluxTab — New Tab Logic
// ============================================

const ARTICLES_PER_PAGE = 30;
const BOOKMARKS_KEY = "fluxtab_bookmarks";
const READ_KEY = "fluxtab_read";

let allArticles = [];
let filteredArticles = [];
let displayedCount = 0;
let activeCategory = "all";
let activeType = "all";
let searchQuery = "";
let bookmarks = new Set();
let readArticles = new Set();

// ---- Init ----
document.addEventListener("DOMContentLoaded", init);

async function init() {
  loadLocalState();
  setupEventListeners();
  await loadArticles();
}

function loadLocalState() {
  try {
    const saved = localStorage.getItem(BOOKMARKS_KEY);
    if (saved) bookmarks = new Set(JSON.parse(saved));
  } catch {}
  try {
    const saved = localStorage.getItem(READ_KEY);
    if (saved) readArticles = new Set(JSON.parse(saved));
  } catch {}
}

function saveBookmarks() {
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify([...bookmarks]));
}

function saveReadArticles() {
  localStorage.setItem(READ_KEY, JSON.stringify([...readArticles]));
}

// ---- Chargement des articles ----
async function loadArticles() {
  const loading = document.getElementById("loading");
  const grid = document.getElementById("articlesGrid");

  try {
    const response = await new Promise((resolve) => {
      chrome.runtime.sendMessage({ action: "getArticles" }, resolve);
    });

    allArticles = (response?.articles || []).sort(
      (a, b) => new Date(b.pubDate) - new Date(a.pubDate)
    );

    loading.classList.add("hidden");
    updateArticleCount();
    applyFilters();
  } catch (error) {
    console.error("[FluxTab] Erreur:", error);
    loading.innerHTML =
      '<p style="color: var(--text-muted)">Impossible de charger les articles. <button onclick="location.reload()" style="color: var(--accent-light); background: none; border: none; cursor: pointer; font: inherit; text-decoration: underline;">Réessayer</button></p>';
  }
}

// ---- Filtrage ----
function applyFilters() {
  filteredArticles = allArticles.filter((article) => {
    if (activeCategory !== "all" && !article.categories?.includes(activeCategory)) {
      return false;
    }
    if (activeType !== "all" && article.type !== activeType) {
      return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        article.title?.toLowerCase().includes(q) ||
        article.description?.toLowerCase().includes(q) ||
        article.source?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  displayedCount = 0;
  document.getElementById("articlesGrid").innerHTML = "";
  renderArticles();
  updateEmptyState();
}

function updateEmptyState() {
  const empty = document.getElementById("emptyState");
  const grid = document.getElementById("articlesGrid");
  if (filteredArticles.length === 0) {
    empty.classList.remove("hidden");
    grid.classList.add("hidden");
  } else {
    empty.classList.add("hidden");
    grid.classList.remove("hidden");
  }
}

function updateArticleCount() {
  const el = document.getElementById("articleCount");
  el.textContent = `${allArticles.length} articles`;
}

// ---- Rendu ----
function renderArticles() {
  const grid = document.getElementById("articlesGrid");
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  const batch = filteredArticles.slice(displayedCount, displayedCount + ARTICLES_PER_PAGE);

  batch.forEach((article) => {
    grid.appendChild(createArticleCard(article));
  });

  displayedCount += batch.length;

  if (displayedCount < filteredArticles.length) {
    loadMoreBtn.classList.remove("hidden");
  } else {
    loadMoreBtn.classList.add("hidden");
  }
}

function createArticleCard(article) {
  const card = document.createElement("article");
  card.className = `article-card${readArticles.has(article.id) ? " read" : ""}`;
  card.dataset.id = article.id;

  const isBookmarked = bookmarks.has(article.id);
  const imageHtml = article.image
    ? `<img class="card-image" src="${escapeHtml(article.image)}" alt="" loading="lazy" onerror="this.outerHTML='<div class=\\'card-image-placeholder\\'><svg viewBox=\\'0 0 24 24\\' fill=\\'none\\' stroke=\\'currentColor\\' stroke-width=\\'1.5\\' width=\\'32\\' height=\\'32\\'><path d=\\'M4 11a9 9 0 0 1 9 9\\'/><path d=\\'M4 4a16 16 0 0 1 16 16\\'/><circle cx=\\'5\\' cy=\\'19\\' r=\\'1\\'/></svg></div>'" />`
    : `<div class="card-image-placeholder"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="32" height="32"><path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/></svg></div>`;

  const categoriesHtml = (article.categories || [])
    .slice(0, 3)
    .map((cat) => `<span class="card-tag">${escapeHtml(cat)}</span>`)
    .join("");

  const typeLabel = { blog: "Article", podcast: "Podcast", youtube: "Vidéo" };

  card.innerHTML = `
    <div class="card-actions">
      <button class="action-btn bookmark-btn${isBookmarked ? " bookmarked" : ""}" data-id="${article.id}" title="${isBookmarked ? "Retirer des favoris" : "Ajouter aux favoris"}">
        <svg viewBox="0 0 24 24" fill="${isBookmarked ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" width="14" height="14">
          <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
        </svg>
      </button>
    </div>
    ${imageHtml}
    <div class="card-body">
      <div class="card-meta">
        <span class="card-source">${escapeHtml(article.source || "")}</span>
        <span class="card-date">${formatDate(article.pubDate)}</span>
      </div>
      <h3 class="card-title">${escapeHtml(article.title || "")}</h3>
      <p class="card-description">${escapeHtml(article.description || "")}</p>
      <div class="card-footer">
        <div class="card-categories">${categoriesHtml}</div>
        <span class="card-type-badge ${article.type}">${typeLabel[article.type] || "Article"}</span>
      </div>
    </div>
  `;

  // Clic sur la carte => ouvrir l'article
  card.addEventListener("click", (e) => {
    if (e.target.closest(".action-btn")) return;
    readArticles.add(article.id);
    saveReadArticles();
    card.classList.add("read");
    window.open(article.link, "_blank");
  });

  // Bookmark
  const bookmarkBtn = card.querySelector(".bookmark-btn");
  bookmarkBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleBookmark(article.id, bookmarkBtn);
  });

  return card;
}

function toggleBookmark(id, btn) {
  if (bookmarks.has(id)) {
    bookmarks.delete(id);
    btn.classList.remove("bookmarked");
    btn.querySelector("svg").setAttribute("fill", "none");
    btn.title = "Ajouter aux favoris";
  } else {
    bookmarks.add(id);
    btn.classList.add("bookmarked");
    btn.querySelector("svg").setAttribute("fill", "currentColor");
    btn.title = "Retirer des favoris";
  }
  saveBookmarks();
}

// ---- Event Listeners ----
function setupEventListeners() {
  // Filtres catégorie
  document.getElementById("categoryFilters").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    document
      .querySelectorAll("#categoryFilters .filter-btn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category;
    applyFilters();
  });

  // Filtres type
  document.getElementById("typeFilters").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    document
      .querySelectorAll("#typeFilters .filter-btn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeType = btn.dataset.type;
    applyFilters();
  });

  // Recherche
  const searchInput = document.getElementById("searchInput");
  let debounceTimer;
  searchInput.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      searchQuery = searchInput.value.trim();
      applyFilters();
    }, 250);
  });

  // Raccourci / pour focus recherche
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== searchInput) {
      e.preventDefault();
      searchInput.focus();
    }
    if (e.key === "Escape" && document.activeElement === searchInput) {
      searchInput.blur();
      searchInput.value = "";
      searchQuery = "";
      applyFilters();
    }
  });

  // Charger plus
  document.getElementById("loadMoreBtn").addEventListener("click", renderArticles);
}

// ---- Utilitaires ----
function formatDate(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffH = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffH < 1) return "Il y a moins d'1h";
  if (diffH < 24) return `Il y a ${diffH}h`;

  const diffD = Math.floor(diffH / 24);
  if (diffD === 1) return "Hier";
  if (diffD < 7) return `Il y a ${diffD}j`;

  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
