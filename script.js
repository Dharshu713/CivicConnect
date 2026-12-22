
// CivicConnect - JavaScript

const STORAGE_KEY = "civicconnect_reports_v1";

const initialReports = [
  {
    id: "CC-1024",
    title: "Pothole near the main bus stop",
    category: "Road damage",
    status: "In progress",
    location: "Green Park Road - Ward 04",
    description: "A damaged road section needs attention.",
    date: "2 days ago"
  },
  {
    id: "CC-1023",
    title: "Overflowing bin near market",
    category: "Garbage overflow",
    status: "Open",
    location: "Market Street - Ward 02",
    description: "The public bin is full.",
    date: "1 day ago"
  },
  {
    id: "CC-1022",
    title: "Streetlight restored near school",
    category: "Streetlight",
    status: "Resolved",
    location: "Lake View Lane - Ward 06",
    description: "Streetlight issue resolved.",
    date: "4 days ago"
  }
];

let reports = loadReports();

function $(selector) {
  return document.querySelector(selector);
}

function loadReports() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [...initialReports];
  } catch {
    return [...initialReports];
  }
}

function saveReports() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function renderReports() {
  const query = $("#searchInput").value.toLowerCase();
  const status = $("#statusFilter").value;
  const category = $("#categoryFilter").value;

  const filtered = reports.filter(report => {
    const matchesSearch =
      `${report.title} ${report.location} ${report.category}`
        .toLowerCase().includes(query);

    const matchesStatus =
      status === "All" || report.status === status;

    const matchesCategory =
      category === "All" || report.category === category;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  $("#issueGrid").innerHTML = filtered.map(report => `
    <article class="issue-card">
      <div class="issue-card-head">
        <span class="category-tag">
          ${escapeHTML(report.category.toUpperCase())}
        </span>
        <span class="status-tag">
          ${escapeHTML(report.status)}
        </span>
      </div>

      <h3>${escapeHTML(report.title)}</h3>

      <p class="issue-location">
        Location: ${escapeHTML(report.location)}
      </p>

      <p class="issue-desc">
        ${escapeHTML(report.description)}
      </p>

      <div class="issue-meta">
        <span>${escapeHTML(report.id)}</span>
        <span>${escapeHTML(report.date)}</span>
      </div>
    </article>
  `).join("");

  $("#emptyState").hidden = filtered.length !== 0;
  updateStatistics();
}

function updateStatistics() {
  $("#totalCount").textContent = 128 + reports.length - 3;

  $("#resolvedCount").textContent =
    86 + reports.filter(r => r.status === "Resolved" &&
    !initialReports.some(i => i.id === r.id)).length;

  $("#progressCount").textContent =
    32 + reports.filter(r => r.status === "In progress" &&
    !initialReports.some(i => i.id === r.id)).length;

  $("#openCount").textContent =
    10 + reports.filter(r => r.status === "Open" &&
    !initialReports.some(i => i.id === r.id)).length;
}

// Submit a complaint
$("#complaintForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const title = $("#issueTitle").value.trim();
  const category = $("#issueCategory").value;
  const location = $("#issueLocation").value.trim();
  const description = $("#issueDescription").value.trim();

  if (!title || !category || !location || !description) {
    return;
  }

  const newReport = {
    id: "CC-" + (1025 + reports.length - 3),
    title,
    category,
    status: "Open",
    location,
    description,
    priority: $("#issuePriority").value,
    date: "Just now"
  };

  reports.unshift(newReport);

  saveReports();
  renderReports();

  this.reset();

  $("#formMessage").textContent =
    "Your complaint has been submitted! Reference: " +
    newReport.id;

});

// Search and filter
$("#searchInput").addEventListener("input", renderReports);

$("#statusFilter").addEventListener("change", renderReports);

$("#categoryFilter").addEventListener("change", renderReports);

// Clear filters
$("#clearFilters").addEventListener("click", function() {
  $("#searchInput").value = "";
  $("#statusFilter").value = "All";
  $("#categoryFilter").value = "All";

  renderReports();
});

// Photo selection
$("#issuePhoto").addEventListener("change", function() {
  $("#fileName").textContent =
    this.files[0]?.name || "";
});

// Mobile navigation
$("#menuToggle").addEventListener("click", function() {
  $("#navLinks").classList.toggle("open");
});

// Login and registration demonstration
let authMode = "login";

$("#loginOpen").addEventListener("click", function() {
  $("#authModal").hidden = false;
});

document.querySelectorAll(".auth-tab").forEach(tab => {
  tab.addEventListener("click", function() {
    authMode = this.dataset.mode;

    document.querySelectorAll(".auth-tab").forEach(t => {
      t.classList.remove("selected");
    });

    this.classList.add("selected");

    $("#nameField").hidden = authMode === "login";

    $("#authSubmit").textContent =
      authMode === "login" ? "Log in" : "Create account";
  });
});

$("#authForm").addEventListener("submit", function(event) {
  event.preventDefault();

  $("#authMessage").textContent =
    "Demo submitted. Connect a secure backend for real authentication.";
});

// Close modals
document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", function() {
    document.querySelectorAll(".modal-backdrop").forEach(modal => {
      modal.hidden = true;
    });
  });
});

// Admin dashboard
$("#adminOpen").addEventListener("click", function() {
  $("#adminModal").hidden = false;
  renderAdmin();
});

function renderAdmin() {
  $("#adminList").innerHTML = reports.map(report => `
    <div class="admin-row">
      <div>
        <strong>${escapeHTML(report.title)}</strong>
        <small>${escapeHTML(report.id)}</small>
      </div>

      <select data-id="${escapeHTML(report.id)}">
        <option ${report.status === "Open" ? "selected" : ""}>
          Open
        </option>

        <option ${report.status === "In progress" ? "selected" : ""}>
          In progress
        </option>

        <option ${report.status === "Resolved" ? "selected" : ""}>
          Resolved
        </option>
      </select>
    </div>
  `).join("");

  document.querySelectorAll("#adminList select").forEach(select => {
    select.addEventListener("change", function() {
      const report = reports.find(r => r.id === this.dataset.id);

      if (report) {
        report.status = this.value;
        saveReports();
        renderReports();
      }
    });
  });
}

// Scroll animations
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  });

  document.querySelectorAll(".reveal").forEach(element => {
    observer.observe(element);
  });
}

// Initial website rendering
renderReports();
