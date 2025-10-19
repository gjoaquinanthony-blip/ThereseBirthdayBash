const form = document.getElementById("attendance-form");
const list = document.getElementById("attendance-list");
const downloadBtn = document.getElementById("download-btn");

// Load existing entries from localStorage
let attendees = JSON.parse(localStorage.getItem("attendees")) || [];

function renderList() {
  list.innerHTML = "";
  attendees.forEach((entry) => {
    const li = document.createElement("li");
    li.textContent = `${entry.name} - ${entry.guests} guest(s) ${entry.message ? "| " + entry.message : ""}`;
    list.appendChild(li);
  });
}

// Handle form submission
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const guests = document.getElementById("guests").value.trim();
  const message = document.getElementById("message").value.trim();

  if (!name || !guests) return;

  const newEntry = { name, guests, message };
  attendees.push(newEntry);
  localStorage.setItem("attendees", JSON.stringify(attendees));

  form.reset();
  renderList();

  // Sync across tabs
  if (window.BroadcastChannel) {
    const channel = new BroadcastChannel("attendance_channel");
    channel.postMessage(attendees);
  }
});

// Realtime sync between tabs
if (window.BroadcastChannel) {
  const channel = new BroadcastChannel("attendance_channel");
  channel.onmessage = (e) => {
    attendees = e.data;
    localStorage.setItem("attendees", JSON.stringify(attendees));
    renderList();
  };
}

// Download CSV
downloadBtn.addEventListener("click", () => {
  const csvContent =
    "data:text/csv;charset=utf-8," +
    ["Name,Guests,Message", ...attendees.map((a) => `${a.name},${a.guests},${a.message}`)].join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "attendance_list.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});

// Initial render
renderList();
