(function () {
  const searchData = window.SITE_SEARCH || [];
  const modal = document.getElementById("search-modal");
  const input = document.getElementById("search-input");
  const results = document.getElementById("search-results");
  const toggle = document.getElementById("mobile-nav-toggle");
  const panel = document.getElementById("mobile-nav-panel");
  const backdrop = document.getElementById("mobile-nav-backdrop");
  const closeBtn = document.getElementById("mobile-nav-close");

  function openSearch() {
    if (!modal) return;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    input && input.focus();
    renderResults("");
  }
  function closeSearch() {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }
  function renderResults(query) {
    if (!results) return;
    const q = query.trim().toLowerCase();
    const hits = searchData.filter((item) => !q || (item.title + " " + item.track + " " + item.text).toLowerCase().includes(q)).slice(0, 12);
    if (!hits.length) {
      results.innerHTML = '<div class="search-empty">No matching notes.</div>';
      return;
    }
    results.innerHTML = hits.map((item) =>
      '<a class="search-hit" href="' + item.url + '"><strong>' + item.title + "</strong><small>" + item.track + "</small></a>"
    ).join("");
  }

  document.querySelectorAll("[data-open-search]").forEach((btn) => btn.addEventListener("click", openSearch));
  document.getElementById("search-close-btn")?.addEventListener("click", closeSearch);
  modal?.addEventListener("click", (e) => { if (e.target === modal) closeSearch(); });
  input?.addEventListener("input", () => renderResults(input.value));

  function openMenu() {
    if (!panel || !backdrop || !toggle) return;
    panel.hidden = false;
    backdrop.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
  }
  function closeMenu() {
    if (!panel || !backdrop || !toggle) return;
    panel.hidden = true;
    backdrop.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  }
  toggle?.addEventListener("click", () => {
    toggle.getAttribute("aria-expanded") === "true" ? closeMenu() : openMenu();
  });
  closeBtn?.addEventListener("click", closeMenu);
  backdrop?.addEventListener("click", closeMenu);

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
    }
    if (e.key === "Escape") {
      closeSearch();
      closeMenu();
    }
  });
})();
