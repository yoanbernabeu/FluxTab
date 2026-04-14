const API_URL = "https://flux.yoandev.co/search-index.json";
const CACHE_KEY = "fluxtab_articles";
const CACHE_TIMESTAMP_KEY = "fluxtab_cache_ts";
const CACHE_DURATION = 60 * 60 * 1000; // 1 heure

async function fetchArticles() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const articles = await response.json();

    await chrome.storage.local.set({
      [CACHE_KEY]: articles,
      [CACHE_TIMESTAMP_KEY]: Date.now(),
    });

    return articles;
  } catch (error) {
    console.error("[FluxTab] Erreur de récupération:", error);
    return null;
  }
}

// Rafraîchir toutes les heures via alarm
chrome.alarms.create("refresh-articles", { periodInMinutes: 60 });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "refresh-articles") {
    fetchArticles();
  }
});

// Fetch initial au démarrage
chrome.runtime.onInstalled.addListener(() => {
  fetchArticles();
});

chrome.runtime.onStartup.addListener(() => {
  fetchArticles();
});

// Répondre aux messages du newtab
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === "getArticles") {
    chrome.storage.local
      .get([CACHE_KEY, CACHE_TIMESTAMP_KEY])
      .then(async (result) => {
        const cacheAge = Date.now() - (result[CACHE_TIMESTAMP_KEY] || 0);

        if (result[CACHE_KEY] && cacheAge < CACHE_DURATION) {
          sendResponse({ articles: result[CACHE_KEY], fromCache: true });
        } else {
          const articles = await fetchArticles();
          sendResponse({
            articles: articles || result[CACHE_KEY] || [],
            fromCache: false,
          });
        }
      });
    return true; // async response
  }
});
