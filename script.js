const apiStatus = document.getElementById("api-status");
const reloadBtn = document.getElementById("reload-services-btn");
const simulateErrorToggle = document.getElementById("simulate-error-toggle");

const catalogLoading = document.getElementById("catalog-loading");
const catalogError = document.getElementById("catalog-error");
const serviceList = document.getElementById("service-list");
const serviceCount = document.getElementById("service-count");

const bookingForm = document.getElementById("booking-form");
const submitBtn = document.getElementById("submit-btn");
const bookingLoading = document.getElementById("booking-loading");
const bookingFeedback = document.getElementById("booking-feedback");
const bookingHistory = document.getElementById("booking-history");

const fields = ["service_id", "name", "duration_min", "price", "available_slot"];
const SLOT_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/; // 24-hour HH:MM
const bookings = [];

function setStatus(text, type = "") {
  apiStatus.textContent = text;
  apiStatus.className = `status-badge ${type}`;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Simulated Mock API Layer
const mockApi = {
  async getServices() {
    await delay(900); // Simulate network latency for loading state
    if (simulateErrorToggle.checked) {
      throw new Error("500 Internal Server Error: Simulated failure on GET /api/services");
    }
    const response = await fetch("mock-input.json");
    if (!response.ok) {
      throw new Error(`Failed to fetch mock-input.json (HTTP ${response.status})`);
    }
    return response.json();
  },

  async createBooking(payload) {
    await delay(900); // Simulate network latency for loading state
    if (simulateErrorToggle.checked) {
      throw new Error("500 Internal Server Error: Simulated failure on POST /api/bookings");
    }
    return {
      booking_id: `BK-${String(bookings.length + 1).padStart(4, "0")}`,
      status: "CONFIRMED",
      created_at: new Date().toISOString(),
      data: payload,
    };
  },
};

// Render Services
function renderServices(services) {
  serviceList.innerHTML = "";
  serviceCount.textContent = `${services.length} records`;

  services.forEach((svc) => {
    const card = document.createElement("article");
    card.className = "service-card";
    card.innerHTML = `
      <h3>${svc.name}</h3>
      <div class="service-meta"><strong>ID:</strong> ${svc.service_id}</div>
      <div class="service-meta"><strong>Duration:</strong> ${svc.duration_min} min</div>
      <div class="service-meta"><strong>Price:</strong> $${svc.price}</div>
      <div class="service-meta"><strong>Slot:</strong> ${svc.available_slot}</div>
    `;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-secondary";
    btn.textContent = "Select Service";
    btn.addEventListener("click", () => {
      fields.forEach((field) => {
        document.getElementById(field).value = svc[field];
        clearError(field);
      });
      document.getElementById("booking-section").scrollIntoView({ behavior: "smooth" });
    });
    card.appendChild(btn);
    serviceList.appendChild(card);
  });
}

async function loadServices() {
  catalogLoading.classList.remove("hidden");
  catalogError.classList.add("hidden");
  serviceList.innerHTML = "";
  reloadBtn.disabled = true;
  setStatus("Loading GET /api/services...", "loading");

  try {
    const data = await mockApi.getServices();
    renderServices(data);
    setStatus("200 OK (GET /api/services)", "ok");
  } catch (err) {
    catalogError.textContent = err.message;
    catalogError.classList.remove("hidden");
    serviceCount.textContent = "0 records";
    setStatus("Error (GET /api/services)", "err");
  } finally {
    catalogLoading.classList.add("hidden");
    reloadBtn.disabled = false;
  }
}

// Validation helpers
function setError(field, message) {
  document.getElementById(field).classList.add("invalid");
  document.getElementById(`err-${field}`).textContent = message;
}

function clearError(field) {
  document.getElementById(field).classList.remove("invalid");
  document.getElementById(`err-${field}`).textContent = "";
}

function validateForm() {
  let valid = true;
  const values = {};

  fields.forEach((f) => {
    clearError(f);
    values[f] = document.getElementById(f).value.trim();
  });

  if (!values.service_id) {
    setError("service_id", "Service ID is required.");
    valid = false;
  }
  if (!values.name) {
    setError("name", "Service name is required.");
    valid = false;
  }
  const duration = Number(values.duration_min);
  if (!values.duration_min || Number.isNaN(duration) || duration <= 0) {
    setError("duration_min", "Duration must be a positive number (minutes).");
    valid = false;
  }
  const price = Number(values.price);
  if (values.price === "" || Number.isNaN(price) || price < 0) {
    setError("price", "Price must be a non-negative number.");
    valid = false;
  }
  if (!values.available_slot || !SLOT_REGEX.test(values.available_slot)) {
    setError("available_slot", "Use 24-hour HH:MM format (e.g., 09:00 or 15:30).");
    valid = false;
  }

  return {
    valid,
    payload: {
      service_id: values.service_id,
      name: values.name,
      duration_min: duration,
      price,
      available_slot: values.available_slot,
    },
  };
}

function renderHistory() {
  if (bookings.length === 0) {
    bookingHistory.innerHTML = "No bookings submitted yet.";
    return;
  }
  bookingHistory.innerHTML = bookings
    .map(
      (b) => `
      <div class="history-item">
        <strong>${b.booking_id}</strong> — ${b.status} |
        ${b.data.service_id} (${b.data.name}), ${b.data.duration_min} min, $${b.data.price} at ${b.data.available_slot}
      </div>`
    )
    .join("");
}

// Submit Handler
bookingForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  bookingFeedback.classList.add("hidden");

  const { valid, payload } = validateForm();
  if (!valid) {
    bookingFeedback.className = "alert alert-error";
    bookingFeedback.textContent = "Please fix the highlighted validation errors before submitting.";
    bookingFeedback.classList.remove("hidden");
    return;
  }

  bookingLoading.classList.remove("hidden");
  submitBtn.disabled = true;
  setStatus("Loading POST /api/bookings...", "loading");

  try {
    const res = await mockApi.createBooking(payload);
    bookings.unshift(res);
    renderHistory();

    bookingFeedback.className = "alert alert-success";
    bookingFeedback.textContent = `Booking confirmed (${res.booking_id}) via POST /api/bookings for ${payload.service_id} at ${payload.available_slot}.`;
    bookingFeedback.classList.remove("hidden");
    setStatus("201 Created (POST /api/bookings)", "ok");
    bookingForm.reset();
  } catch (err) {
    bookingFeedback.className = "alert alert-error";
    bookingFeedback.textContent = err.message;
    bookingFeedback.classList.remove("hidden");
    setStatus("Error (POST /api/bookings)", "err");
  } finally {
    bookingLoading.classList.add("hidden");
    submitBtn.disabled = false;
  }
});

reloadBtn.addEventListener("click", loadServices);
loadServices();
