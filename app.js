import { WorkflowEngine, PRESETS } from "./workflow.js";
import { WorkflowCanvas } from "./canvas.js";

document.addEventListener("DOMContentLoaded", () => {
  const engine = new WorkflowEngine();
  const canvas = new WorkflowCanvas("canvas-container", "canvas-connections");
  const API_BASE_URL = (() => {
    const { protocol, hostname, port } = window.location;
    const isLocalHost = hostname === "localhost" || hostname === "127.0.0.1";
    const isBackendPort = port === "5000";

    if (protocol === "file:") return "http://localhost:5000";
    if (isLocalHost && !isBackendPort) return "http://localhost:5000";
    return "";
  })();

  function apiUrl(path) {
    return `${API_BASE_URL}${path}`;
  }

  function isValidHttpUrl(value) {
    try {
      const url = new URL(String(value || "").trim());
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }

  function getBackendCandidates(path) {
    const candidates = [apiUrl(path)];
    const { protocol, hostname, port } = window.location;
    const isLocalHost = hostname === "localhost" || hostname === "127.0.0.1";

    if ((protocol === "file:" || isLocalHost) && port !== "3017") {
      candidates.push(`http://localhost:3017${path}`);
    }

    return [...new Set(candidates)];
  }

  async function fetchJsonFromBackend(path, isExpectedShape) {
    let lastError = null;

    for (const url of getBackendCandidates(path)) {
      try {
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.details || data.error || "Backend request failed");
        }

        if (!isExpectedShape || isExpectedShape(data)) {
          return data;
        }

        if (Array.isArray(data)) {
          lastError = new Error("The backend on port 5000 is still running the old sheet reader. Restart the backend so it returns raw workbook sheets.");
        } else {
          lastError = new Error(`Backend at ${url} returned an unexpected response format.`);
        }
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError || new Error("Backend request failed");
  }

  // TOAST NOTIFICATION UTILITY
  function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.style.position = "relative";
    toast.style.overflow = "hidden";
    const icons = { success: "✅", error: "❌", info: "ℹ️", warning: "⚠️" };
    toast.innerHTML = `<span class="toast-icon">${icons[type] || icons.info}</span><span class="toast-message">${message}</span><div class="toast-progress"></div>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add("dismissing");
      toast.addEventListener("animationend", () => toast.remove());
    }, 4000);
  }

  // ANIMATED COUNTER UTILITY
  function animateCounter(el, target) {
    const start = parseInt(el.textContent) || 0;
    if (start === target) return;
    const duration = 400;
    const startTime = performance.now();
    function step(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(start + (target - start) * eased);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // Helper function to send email via backend
  async function sendEmailViaBackend(emailData) {
    try {
      const response = await fetch(apiUrl('/api/send-email'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailData)
      });
      
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.details || result.error || 'Email server failed');
      }
      console.log("Email sent successfully!", result);
      showToast(`Email dispatched to ${emailData.to}`, "success");
    } catch (error) {
      console.error("Failed to send email:", error);
      showToast(`Email dispatch failed: ${error.message}`, "error");
    }
  }

  // Helper function to process and email a candidate directly
  async function processCandidateWithBackend(candidate) {
    try {
      const response = await fetch(apiUrl('/api/send-email'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: candidate.email,
          subject: "Application Update",
          body: `<h1>Hello ${candidate.name}</h1><p>Your status is now: ${candidate.status}</p>`,
          candidateName: candidate.name
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        console.log("Success! Email is on its way.");
        showToast(`Email sent to ${candidate.name}`, "success");
      } else {
        console.error("Server error:", data.error || data.details);
        showToast(`Email failed: ${data.error || data.details}`, "error");
      }
    } catch (err) {
      console.error("Could not connect to backend:", err);
      showToast("Could not connect to backend: " + err.message, "error");
    }
  }

  // Register the email send callback
  engine.onEmailSendCallback = sendEmailViaBackend;

  // Helper function to fetch spreadsheet data from backend
  async function fetchSheetData(url) {
    const sheetLoading = document.getElementById("sheet-loading");
    if (sheetLoading) sheetLoading.classList.add("active");
    try {
      const data = await fetchJsonFromBackend(
        `/api/get-sheet?url=${encodeURIComponent(url)}`,
        result => result && Array.isArray(result.sheets) && Array.isArray(result.sheetNames)
      );
      if (data?.staleBackendMessage) {
        engine.setWorkbook({
          sheetNames: ["Backend restart required"],
          selectedSheetName: "Backend restart required",
          sheets: [{
            name: "Backend restart required",
            headers: [],
            rows: [],
            error: data.staleBackendMessage
          }]
        });
        syncSheetSelector();
        return;
      }
      engine.setWorkbook(data);
      selectedRowId = null;
      selectedEmailId = null;
      syncSheetSelector();
      console.log("Spreadsheet workbook loaded successfully:", data);
    } catch (error) {
      console.error("Failed to load spreadsheet:", error);
      if (String(error.message || "").includes("old sheet reader")) {
        engine.setWorkbook({
          sheetNames: ["Backend restart required"],
          selectedSheetName: "Backend restart required",
          sheets: [{
            name: "Backend restart required",
            headers: [],
            rows: [],
            error: error.message
          }]
        });
        syncSheetSelector();
        showToast(error.message, "warning");
      } else {
        alert(`Failed to fetch sheet data: ${error.message}`);
      }
    } finally {
      if (sheetLoading) sheetLoading.classList.remove("active");
      updateUI();
    }
  }

  // DOM ELEMENTS
  const btnPlay = document.getElementById("btn-play");
  const btnPause = document.getElementById("btn-pause");
  const btnStep = document.getElementById("btn-step");
  const btnReset = document.getElementById("btn-reset");
  const sliderSpeed = document.getElementById("slider-speed");
  const speedValText = document.getElementById("speed-val");
  
  const engineStatusDot = document.getElementById("engine-status-dot");
  const engineStatusText = document.getElementById("engine-status-text");

  const queueCount = document.getElementById("queue-count");
  const queueList = document.getElementById("queue-list");
  
  const inspectEmpty = document.getElementById("inspect-empty");
  const inspectContainer = document.getElementById("inspect-container");
  const inspectName = document.getElementById("inspect-name");
  const inspectBadge = document.getElementById("inspect-badge");
  const inspectMetricsGrid = document.getElementById("inspect-metrics-grid");
  const inspectReason = document.getElementById("inspect-reason");
  const inspectSteps = document.getElementById("inspect-steps");

  const sheetHeader = document.getElementById("sheet-header");
  const sheetBody = document.getElementById("sheet-body");
  const configSheetSelector = document.getElementById("config-sheet-selector");
  const terminalLogs = document.getElementById("terminal-logs");

  const statsTotal = document.getElementById("stats-total");
  const statsShortlisted = document.getElementById("stats-shortlisted");
  const statsRejected = document.getElementById("stats-rejected");
  const statsConversion = document.getElementById("stats-conversion");
  
  const barPass = document.getElementById("bar-pass");
  const barFail = document.getElementById("bar-fail");

  const telemetrySheetLink = document.getElementById("telemetry-sheet-link");
  const telemetryPreset = document.getElementById("telemetry-preset");
  const telemetrySpeed = document.getElementById("telemetry-speed");

  const configPreset = document.getElementById("config-preset");
  const configSheetLink = document.getElementById("config-sheet-link");
  const configSalaryMin = document.getElementById("config-salary-min");
  const configSalaryMax = document.getElementById("config-salary-max");
  const configOffice = document.getElementById("config-office");
  const configAction = document.getElementById("config-action");
  const configAssignmentLink = document.getElementById("config-assignment-link");
  const assignmentLinkGroup = document.getElementById("assignment-link-group");
  const assignmentLinkError = document.getElementById("assignment-link-error");

  const gmailSentCount = document.getElementById("gmail-sent-count");
  const gmailInboxList = document.getElementById("gmail-inbox-list");
  const gmailEmpty = document.getElementById("gmail-empty");
  const gmailView = document.getElementById("gmail-view");
  const emailViewSubject = document.getElementById("email-view-subject");
  const emailViewTo = document.getElementById("email-view-to");
  const emailViewContent = document.getElementById("email-view-content");
  
  const spawnerForm = document.getElementById("spawner-form");
  const spawnerFields = document.getElementById("spawner-fields");

  // RUNTIME RUN VARIABLES
  let isRunning = false;
  let runInterval = null;
  let selectedRowId = null;
  let selectedEmailId = null;

  const syncSheetSelector = () => {
    if (!configSheetSelector) return;
    configSheetSelector.innerHTML = "";

    if (!engine.sheetNames.length) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "No sheets available";
      configSheetSelector.appendChild(option);
      configSheetSelector.disabled = true;
      return;
    }

    engine.sheetNames.forEach(sheetName => {
      const option = document.createElement("option");
      option.value = sheetName;
      option.textContent = sheetName;
      configSheetSelector.appendChild(option);
    });
    configSheetSelector.value = engine.selectedSheetName || engine.sheetNames[0];
    configSheetSelector.disabled = false;
  };

  const renderSheetMessage = (message) => {
    sheetHeader.innerHTML = "";
    sheetBody.innerHTML = "";
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.className = "sheet-message-cell";
    td.textContent = message;
    tr.appendChild(td);
    sheetBody.appendChild(tr);
  };

  const getSpeedDelay = (val) => {
    return Math.max(300, 2600 - (val * 500));
  };

  // DYNAMIC FORM FIELD BUILDER
  const renderSpawnerFields = () => {
    const config = PRESETS[engine.presetKey];
    spawnerFields.innerHTML = "";
    
    for (let i = 0; i < config.fields.length; i += 2) {
      const rowDiv = document.createElement("div");
      rowDiv.className = "form-row";
      
      for (let j = 0; j < 2 && (i + j) < config.fields.length; j++) {
        const field = config.fields[i + j];
        const groupDiv = document.createElement("div");
        groupDiv.className = "form-group";
        
        groupDiv.innerHTML = `
          <label for="spawn-${field.id}">${field.label}</label>
          <input type="text" id="spawn-${field.id}" placeholder="${field.placeholder}" required>
        `;
        rowDiv.appendChild(groupDiv);
      }
      spawnerFields.appendChild(rowDiv);
    }
  };

  // UI REFRESH AND SYNC
  const updateUI = () => {
    const config = PRESETS[engine.presetKey];

    // 1. Sidebar Queue Update
    queueList.innerHTML = "";
    queueCount.textContent = engine.rows.length;

    engine.rows.forEach(r => {
      const item = document.createElement("div");
      item.className = `queue-item ${selectedRowId === r.id ? "active" : ""}`;
      
      let badgeClass = "pending";
      if (r.status === "Interview Scheduled" || r.status === "Assignment Sent") badgeClass = "shortlisted";
      else if (r.status === "Rejected") badgeClass = "rejected";
      else if (r.status === "In Progress") badgeClass = "processing";
      else if ((r.status || '').startsWith("Error")) badgeClass = "error";

      item.innerHTML = `
        <div class="queue-item-header">
          <span class="queue-item-name">${(r.name || '').trim()}</span>
          <span class="queue-item-badge ${badgeClass}">${r.status === "Pending" ? "Queued" : r.status}</span>
        </div>
        <div class="queue-item-detail">${r.id} &bull; ${r.email || "No email"}</div>
      `;
      item.addEventListener("click", () => {
        selectedRowId = r.id;
        updateUI();
      });
      queueList.appendChild(item);
    });

    // 2. Inspector Panel Update
    const activeRow = engine.rows.find(r => r.id === (selectedRowId || (engine.activeRowIndex !== -1 ? engine.rows[engine.activeRowIndex].id : null)));
    if (activeRow) {
      inspectEmpty.classList.add("hide");
      inspectContainer.classList.remove("hide");
      inspectName.textContent = activeRow.cleanedName || activeRow.name;

      let badgeClass = "pending";
      if (activeRow.status === "Interview Scheduled" || activeRow.status === "Assignment Sent") badgeClass = "shortlisted";
      else if (activeRow.status === "Rejected") badgeClass = "rejected";
      else if (activeRow.status === "In Progress") badgeClass = "processing";
      else if ((activeRow.status || '').startsWith("Error")) badgeClass = "error";

      inspectBadge.className = `badge ${badgeClass}`;
      inspectBadge.textContent = activeRow.status === "Pending" ? "Queued" : activeRow.status;

      // Render inspect metrics dynamically
      inspectMetricsGrid.innerHTML = "";
      Object.keys(activeRow).forEach(key => {
        if (["currentNode", "history", "sanitizationLogs", "status", "processedDate", "isEmailValid", "isQualified", "isBangalore", "cleanedName"].includes(key)) return;
        const val = activeRow[key];
        const metricDiv = document.createElement("div");
        metricDiv.className = "metric";
        
        const cleanLabel = key.replace(/([A-Z])/g, " $1").toUpperCase();
        metricDiv.innerHTML = `
          <span class="label">${cleanLabel}</span>
          <span class="val">${val || "-"}</span>
        `;
        inspectMetricsGrid.appendChild(metricDiv);
      });

      inspectReason.innerHTML = activeRow.decisionReason 
        ? `${activeRow.decisionReason}<br><br><strong>Sanitization logs:</strong><br>${activeRow.sanitizationLogs.map(l => `&bull; ${l}`).join("<br>")}`
        : "Pending checks...";

      // Render timeline history
      inspectSteps.innerHTML = "";
      activeRow.history.forEach(nodeId => {
        const nodeName = document.getElementById(nodeId)?.querySelector("h4")?.textContent || nodeId;
        const stepItem = document.createElement("li");
        stepItem.textContent = nodeName;
        stepItem.className = "done";
        inspectSteps.appendChild(stepItem);
      });
    } else {
      inspectEmpty.classList.remove("hide");
      inspectContainer.classList.add("hide");
    }

    // 3. Render selected spreadsheet sheet exactly as loaded.
    const selectedSheet = engine.getSelectedSheet();
    sheetHeader.innerHTML = "";
    sheetBody.innerHTML = "";

    if (!engine.sheetNames.length) {
      renderSheetMessage("The spreadsheet contains no sheets.");
    } else if (!selectedSheet || selectedSheet.error) {
      renderSheetMessage(selectedSheet?.error ? `Unable to load selected sheet: ${selectedSheet.error}` : "Selected sheet could not be found.");
    } else if (!selectedSheet.headers.length) {
      renderSheetMessage("The selected sheet contains no data.");
    } else {
      const headerRow = document.createElement("tr");
      selectedSheet.headers.forEach(header => {
        const th = document.createElement("th");
        th.textContent = header;
        headerRow.appendChild(th);
      });
      sheetHeader.appendChild(headerRow);

      if (!selectedSheet.rows.length) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.className = "sheet-message-cell";
        td.colSpan = Math.max(selectedSheet.headers.length, 1);
        td.textContent = "The selected sheet contains no data rows.";
        tr.appendChild(td);
        sheetBody.appendChild(tr);
      } else {
        selectedSheet.rows.forEach(row => {
          const tr = document.createElement("tr");
          selectedSheet.headers.forEach((_, colIndex) => {
            const td = document.createElement("td");
            td.textContent = row[colIndex] ?? "";
            tr.appendChild(td);
          });
          sheetBody.appendChild(tr);
        });
      }
    }

    // 4. Gmail Outbox Render
    gmailSentCount.textContent = engine.sentEmails.length;
    gmailInboxList.innerHTML = "";
    
    engine.sentEmails.forEach(email => {
      const li = document.createElement("li");
      li.className = selectedEmailId === email.id ? "active" : "";
      
      let badgeHtml = "";
      if (email.type === "shortlist") badgeHtml = `<span class="queue-item-badge shortlisted">Shortlist</span>`;
      else if (email.type === "assignment") badgeHtml = `<span class="queue-item-badge processing" style="background:rgba(139,92,246,0.15);color:var(--accent-purple);">Assignment</span>`;
      else badgeHtml = `<span class="queue-item-badge rejected">Decline</span>`;

      li.innerHTML = `
        <div class="gmail-subject">${email.subject}</div>
        <div class="gmail-to">To: ${email.to}</div>
        <div class="gmail-snippet">${badgeHtml} Sent ${email.date}</div>
      `;
      li.addEventListener("click", () => {
        selectedEmailId = email.id;
        updateUI();
      });
      gmailInboxList.appendChild(li);
    });

    const activeEmail = engine.sentEmails.find(e => e.id === selectedEmailId);
    if (activeEmail) {
      gmailEmpty.classList.add("hide");
      gmailView.classList.remove("hide");
      emailViewSubject.textContent = activeEmail.subject;
      emailViewTo.textContent = activeEmail.to;
      emailViewContent.innerHTML = activeEmail.body;
    } else {
      gmailEmpty.classList.remove("hide");
      gmailView.classList.add("hide");
    }

    // 5. Stats Cards Update (animated counters)
    animateCounter(statsTotal, engine.rows.length);
    animateCounter(statsShortlisted, engine.stats.processed);
    animateCounter(statsRejected, engine.stats.rejected);
    
    const validProcessed = engine.stats.processed + engine.stats.rejected;
    const conversionRate = validProcessed > 0 ? Math.round((engine.stats.processed / validProcessed) * 100) : 0;
    statsConversion.textContent = `${conversionRate}%`;

    if (validProcessed > 0) {
      const passPct = (engine.stats.processed / validProcessed) * 100;
      const failPct = (engine.stats.rejected / validProcessed) * 100;
      barPass.style.width = `${passPct}%`;
      barFail.style.width = `${failPct}%`;
    } else {
      barPass.style.width = "0%";
      barFail.style.width = "0%";
    }

    // Telemetries
    if (telemetrySheetLink) {
      telemetrySheetLink.textContent = engine.sheetLink || "";
      telemetrySheetLink.href = engine.sheetLink || "#";
    }
    
    const btnOpenSheet = document.getElementById("btn-open-sheet");
    if (btnOpenSheet) {
      btnOpenSheet.href = engine.sheetLink || "#";
    }
    
    telemetryPreset.textContent = config.title;
    
    const val = parseFloat(sliderSpeed.value);
    telemetrySpeed.textContent = `${getSpeedDelay(val)}ms / node`;

    // Re-draw SVG connections
    const currentActiveRow = engine.activeRowIndex !== -1 ? engine.rows[engine.activeRowIndex] : null;
    const currentActiveNodeId = currentActiveRow ? currentActiveRow.currentNode : null;
    canvas.draw(currentActiveNodeId, currentActiveRow);

    // Refresh recruitment dashboard UI
    updateDashboardUI();
  };

  // INJECT TERMINAL LOG ENTRIES
  engine.onLogCallback = (line, type) => {
    const lineElement = document.createElement("div");
    lineElement.className = `terminal-line ${type}`;
    lineElement.textContent = line;
    terminalLogs.appendChild(lineElement);
    terminalLogs.scrollTop = terminalLogs.scrollHeight;
  };

  engine.onStateChangeCallback = () => {
    updateUI();
  };

  // PLAYBACK CONTROL SWITCH LOOP
  const triggerStep = () => {
    const isStepping = engine.step();
    if (!isStepping) {
      clearInterval(runInterval);
      runInterval = null;
      isRunning = false;
      
      btnPlay.classList.remove("disabled");
      btnPause.classList.add("disabled");
      
      engineStatusDot.className = "status-indicator idle";
      engineStatusText.textContent = "System Idle";
    }
  };

  const startLoop = () => {
    if (isRunning) return;
    isRunning = true;
    
    btnPlay.classList.add("disabled");
    btnPause.classList.remove("disabled");

    engineStatusDot.className = "status-indicator running";
    engineStatusText.textContent = "Screening Running";

    const delay = getSpeedDelay(parseInt(sliderSpeed.value));
    runInterval = setInterval(() => {
      triggerStep();
    }, delay);
  };

  const pauseLoop = () => {
    if (!isRunning) return;
    isRunning = false;

    btnPlay.classList.remove("disabled");
    btnPause.classList.add("disabled");

    engineStatusDot.className = "status-indicator paused";
    engineStatusText.textContent = "Workflow Paused";

    clearInterval(runInterval);
    runInterval = null;
  };

  // CONTROL BUTTONS EVENT LISTENER BINDINGS
  btnPlay.addEventListener("click", () => {
    if (btnPlay.classList.contains("disabled")) return;
    if (!validateAssignmentLink()) return;
    startLoop();
  });

  btnPause.addEventListener("click", () => {
    if (btnPause.classList.contains("disabled")) return;
    pauseLoop();
  });

  btnStep.addEventListener("click", () => {
    if (!validateAssignmentLink()) return;
    pauseLoop();
    triggerStep();
  });

  btnReset.addEventListener("click", () => {
    pauseLoop();
    engine.reset();
    selectedRowId = null;
    selectedEmailId = null;
    terminalLogs.innerHTML = `<div class="terminal-line system">Candidate Screening System Initialized. Awaiting simulation trigger...</div>`;
    updateUI();
  });

  // RUN TIME SIMULATOR VELOCITY
  sliderSpeed.addEventListener("input", (e) => {
    const val = parseFloat(e.target.value);
    speedValText.textContent = `${val.toFixed(1)}x`;
    
    if (isRunning) {
      clearInterval(runInterval);
      const delay = getSpeedDelay(val);
      runInterval = setInterval(() => {
        triggerStep();
      }, delay);
    }
    updateUI();
  });

  // PRESET SELECTION LOADER
  configPreset.addEventListener("change", (e) => {
    pauseLoop();
    const activePreset = e.target.value;
    engine.loadPreset(activePreset);
    configSheetLink.value = engine.sheetLink;
    syncSheetSelector();
    
    selectedRowId = null;
    selectedEmailId = null;
    
    // Toggle screening config layout details
    const configsDiv = document.getElementById("screening-configs");
    if (activePreset === "engineering") {
      configsDiv.style.opacity = "1";
      configsDiv.style.pointerEvents = "all";
    } else {
      configsDiv.style.opacity = "0.5";
      configsDiv.style.pointerEvents = "none";
    }

    renderSpawnerFields();
    
    if (engine.sheetLink && (engine.sheetLink || '').includes("docs.google.com")) {
      fetchSheetData(engine.sheetLink);
    } else {
      updateUI();
    }
  });

  // SPREADSHEET URL UPDATE
  configSheetLink.addEventListener("input", (e) => {
    const newUrl = e.target.value;
    engine.setSheetLink(newUrl);
    
    if ((newUrl || '').includes("docs.google.com")) {
      fetchSheetData(newUrl);
    }
  });

  if (configSheetSelector) {
    configSheetSelector.addEventListener("change", (e) => {
      pauseLoop();
      engine.selectSheet(e.target.value);
      selectedRowId = null;
      selectedEmailId = null;
      updateUI();
    });
  }

  // SCREENING GATE SETTINGS BINDINGS
  const syncGates = () => {
    engine.salaryGateMin = parseFloat(configSalaryMin.value);
    engine.salaryGateMax = parseFloat(configSalaryMax.value);
    engine.officeWillingReq = configOffice.value;
    engine.shortlistAction = configAction.value;
    engine.assignmentLink = (configAssignmentLink ? configAssignmentLink.value.trim() : "");
  };

  // Show / hide the assignment link field based on the selected action mode
  const toggleAssignmentLinkField = () => {
    if (!assignmentLinkGroup) return;
    const isCodingAssignment = configAction.value === "coding_assignment";
    assignmentLinkGroup.style.display = isCodingAssignment ? "block" : "none";
    if (!isCodingAssignment && assignmentLinkError) assignmentLinkError.style.display = "none";
  };

  // Validates the assignment link field; returns true if valid
  const validateAssignmentLink = () => {
    if (configAction.value !== "coding_assignment") return true;
    const val = configAssignmentLink ? configAssignmentLink.value.trim() : "";
    if (!val || !isValidHttpUrl(val)) {
      if (assignmentLinkError) {
        assignmentLinkError.textContent = !val ? "Assignment link is required." : "Enter a valid http or https assignment link.";
      }
      if (assignmentLinkError) assignmentLinkError.style.display = "block";
      if (assignmentLinkGroup) assignmentLinkGroup.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return false;
    }
    if (assignmentLinkError) assignmentLinkError.style.display = "none";
    return true;
  };

  // Clear error on input
  if (configAssignmentLink) {
    configAssignmentLink.addEventListener("input", () => {
      if (configAssignmentLink.value.trim() && assignmentLinkError) {
        assignmentLinkError.style.display = "none";
      }
      syncGates();
    });
  }

  configSalaryMin.addEventListener("change", () => { syncGates(); updateUI(); });
  configSalaryMax.addEventListener("change", () => { syncGates(); updateUI(); });
  configOffice.addEventListener("change", () => { syncGates(); updateUI(); });
  configAction.addEventListener("change", () => { toggleAssignmentLinkField(); syncGates(); updateUI(); });

  // INSERT ROW SPAWNER EVENT
  spawnerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const config = PRESETS[engine.presetKey];
    const rowData = {};

    config.fields.forEach(field => {
      const inputVal = document.getElementById(`spawn-${field.id}`).value;
      rowData[field.id] = inputVal;
    });

    engine.addRow({
      ...rowData,
      yearsExperience: 2,
      office: rowData.office || "Y",
      portfolio: rowData.portfolio || ""
    });

    spawnerForm.reset();
  });

  // TAB WINDOW TOGGLER
  const tabLinks = document.querySelectorAll(".tab-link");
  const tabContents = document.querySelectorAll(".tab-content");

  tabLinks.forEach(link => {
    link.addEventListener("click", () => {
      tabLinks.forEach(l => l.classList.remove("active"));
      tabContents.forEach(c => c.classList.remove("active"));

      link.classList.add("active");
      const tabId = link.getAttribute("data-tab");
      document.getElementById(tabId).classList.add("active");
    });
  });

  // Bind the "Open Sheet" button if it exists
  const btnOpenSheet = document.getElementById("btn-open-sheet");
  if (btnOpenSheet) {
    btnOpenSheet.addEventListener("click", (e) => {
      if (!engine.sheetLink) {
        e.preventDefault();
        alert("Please enter a valid Spreadsheet URL first.");
      }
    });
  }

  // CSV EXPORT HANDLER
  const btnExportCSV = document.getElementById("btn-export-csv");
  if (btnExportCSV) {
    btnExportCSV.addEventListener("click", () => {
      const csvContent = engine.exportAsCSV();
      if (!csvContent) {
        showToast("No data to export.", "warning");
        return;
      }
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `dibiz-export-${engine.presetKey}-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
      showToast("CSV file exported successfully!", "success");
    });
  }

  // === ADMIN DASHBOARD STATE & OPERATIONS ===
  let selectedDashboardRowId = null;

  const updateDashboardUI = () => {
    const tableBody = document.getElementById("dashboard-candidate-rows");
    if (!tableBody) return;
    tableBody.innerHTML = "";

    const filterVal = document.getElementById("db-status-filter")?.value || "all";

    // Filter rows based on status
    const filteredRows = engine.rows.filter(r => {
      if (filterVal === "all") return true;
      const s = String(r.status || "").trim();
      if (filterVal === "Pending Review") {
        return s === "New" || s === "Pending Review" || s === "Pending" || s === "";
      }
      return s.toLowerCase() === filterVal.toLowerCase();
    });

    if (filteredRows.length === 0) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="5" class="dashboard-empty-cell" style="text-align: center; color: var(--text-muted); padding: 24px;">No candidates match this filter.</td>`;
      tableBody.appendChild(tr);
    } else {
      filteredRows.forEach(r => {
        const tr = document.createElement("tr");
        tr.className = `dashboard-row ${selectedDashboardRowId === r.id ? "active" : ""}`;
        
        let badgeClass = "pending";
        const status = String(r.status || "").trim();
        if (status === "Approved") badgeClass = "shortlisted"; // green/cyan
        else if (status === "Assignment Sent") badgeClass = "processing"; // Purple
        else if (status === "Interview Scheduled") badgeClass = "shortlisted"; // green/cyan
        else if (status === "Completed") badgeClass = "shortlisted"; // green/cyan
        else if (status === "Rejected") badgeClass = "rejected";
        else if (status === "In Progress") badgeClass = "processing";
        else if (status.startsWith("Error")) badgeClass = "error";

        tr.innerHTML = `
          <td>${r.id}</td>
          <td><strong>${(r.name || '').trim()}</strong></td>
          <td>${r.position || r.role || "-"}</td>
          <td><span class="score-pill" style="background: rgba(234, 88, 12, 0.15); color: var(--accent-cyan); padding: 2px 8px; border-radius: 12px; font-weight: bold;">${r.aiScore || "-"}</span></td>
          <td><span class="queue-item-badge ${badgeClass}">${status || "New"}</span></td>
        `;
        tr.addEventListener("click", () => {
          selectedDashboardRowId = r.id;
          updateDashboardUI();
        });
        tableBody.appendChild(tr);
      });
    }

    // Detail Pane population
    const activeRow = engine.rows.find(r => r.id === selectedDashboardRowId);
    const detailEmpty = document.getElementById("dashboard-detail-empty");
    const detailContent = document.getElementById("dashboard-detail-content");

    if (activeRow) {
      detailEmpty?.classList.add("hide");
      detailContent?.classList.remove("hide");

      document.getElementById("db-detail-name").textContent = activeRow.cleanedName || activeRow.name;
      document.getElementById("db-detail-email").textContent = activeRow.email || "-";
      document.getElementById("db-detail-location").textContent = activeRow.cleanedLocation || activeRow.location || "-";
      document.getElementById("db-detail-salary").textContent = activeRow.salary || "-";
      document.getElementById("db-detail-office").textContent = activeRow.isOfficeWilling ? "Yes" : "No";
      document.getElementById("db-detail-score").textContent = activeRow.aiScore || "0";
      document.getElementById("db-detail-reason").innerHTML = activeRow.decisionReason || "None";
      
      const linkEl = document.getElementById("db-detail-assign-link");
      if (linkEl) {
        if (activeRow.assignmentLink) {
          linkEl.href = activeRow.assignmentLink;
          linkEl.textContent = activeRow.assignmentLink.length > 30 ? activeRow.assignmentLink.slice(0, 30) + "..." : activeRow.assignmentLink;
          linkEl.style.display = "inline";
        } else {
          linkEl.href = "#";
          linkEl.textContent = "-";
        }
      }

      document.getElementById("db-detail-assign-date").textContent = activeRow.assignmentSentDate || "-";
      document.getElementById("db-detail-assign-by").textContent = activeRow.sentBy || "-";

      const status = String(activeRow.status || "").trim();
      const badge = document.getElementById("db-detail-status-badge");
      if (badge) {
        badge.textContent = status || "New";
        let badgeClass = "pending";
        if (status === "Approved") badgeClass = "shortlisted";
        else if (status === "Assignment Sent") badgeClass = "processing";
        else if (status === "Interview Scheduled") badgeClass = "shortlisted";
        else if (status === "Completed") badgeClass = "shortlisted";
        else if (status === "Rejected") badgeClass = "rejected";
        badge.className = `badge ${badgeClass}`;
      }

      // Configure button visibility based on candidate status
      const btnApprove = document.getElementById("btn-db-approve");
      const btnReject = document.getElementById("btn-db-reject");
      const btnSendAssign = document.getElementById("btn-db-send-assign");
      const btnResendAssign = document.getElementById("btn-db-resend-assign");
      const btnSchedule = document.getElementById("btn-db-schedule-interview");

      const isPending = status === "New" || status === "Pending Review" || status === "Pending" || status === "";
      
      if (btnApprove) btnApprove.style.display = isPending ? "inline-block" : "none";
      if (btnReject) btnReject.style.display = (status !== "Rejected" && status !== "Completed") ? "inline-block" : "none";
      if (btnSendAssign) btnSendAssign.style.display = status === "Approved" ? "inline-block" : "none";
      if (btnResendAssign) btnResendAssign.style.display = status === "Assignment Sent" ? "inline-block" : "none";
      if (btnSchedule) btnSchedule.style.display = (status === "Approved" || status === "Assignment Sent") ? "inline-block" : "none";
    } else {
      detailEmpty?.classList.remove("hide");
      detailContent?.classList.add("hide");
    }
  };

  async function saveRowStatusChange(row, updates) {
    // Update locally in frontend memory
    Object.assign(row, updates);
    
    // Sync the sheet rows table values
    const selectedSheet = engine.getSelectedSheet();
    if (selectedSheet) {
      const headers = selectedSheet.headers.map(h => String(h || '').trim().toLowerCase());
      const idColIndex = headers.findIndex(h => h === 'id');
      if (idColIndex !== -1) {
        const rowIndex = selectedSheet.rows.findIndex(cells => String(cells[idColIndex] || '').trim() === String(row.id).trim());
        if (rowIndex !== -1) {
          const mapUpdates = {
            status: 'Status',
            processedDate: 'Processed Date',
            assignmentLink: 'Assignment Link',
            assignmentSentDate: 'Assignment Sent Date',
            sentBy: 'Sent By'
          };
          for (const [key, val] of Object.entries(updates)) {
            const columnName = mapUpdates[key] || key;
            let colIndex = selectedSheet.headers.findIndex(h => String(h || '').trim().toLowerCase() === columnName.toLowerCase());
            if (colIndex === -1) {
              selectedSheet.headers.push(columnName);
              colIndex = selectedSheet.headers.length - 1;
              selectedSheet.rows.forEach(r => r.push(''));
            }
            selectedSheet.rows[rowIndex][colIndex] = String(val);
          }
        }
      }
    }

    engine.recomputeStats();
    updateUI();

    // Call backend endpoint to write updates directly to Google Sheets
    if (engine.sheetLink && engine.sheetLink.includes("docs.google.com")) {
      try {
        const response = await fetch(apiUrl('/api/update-sheet-row'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url: engine.sheetLink,
            sheetName: engine.selectedSheetName,
            rowId: row.id,
            updates
          })
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || result.details || 'Google Sheets update failed');
        }
        console.log("Sheet row updated on Google Sheets successfully:", result);
        showToast(`Google Sheets updated for candidate ${row.name}`, "success");
      } catch (error) {
        console.error("Failed to update Google Sheet row:", error);
        showToast(`Sheets update failed: ${error.message}. Local state saved.`, "warning");
      }
    } else {
      console.log(`[Simulated Sheet Update] Candidate ${row.id} updates:`, updates);
    }
  }

  // VIEW CANDIDATE BUTTON
  const btnDbView = document.getElementById("btn-db-view");
  if (btnDbView) {
    btnDbView.addEventListener("click", () => {
      if (!selectedDashboardRowId) return;
      selectedRowId = selectedDashboardRowId;
      const sheetTab = document.querySelector('.tab-link[data-tab="tab-sheet"]');
      sheetTab?.click();
      updateUI();
    });
  }

  // APPROVE BUTTON
  const btnDbApprove = document.getElementById("btn-db-approve");
  if (btnDbApprove) {
    btnDbApprove.addEventListener("click", async () => {
      const activeRow = engine.rows.find(r => r.id === selectedDashboardRowId);
      if (!activeRow) return;
      
      const updates = {
        status: "Approved",
        processedDate: new Date().toISOString().split('T')[0]
      };
      
      engine.log(activeRow.id, `Manual Approval: Candidate approved by Admin.`, "success");
      await saveRowStatusChange(activeRow, updates);
      showToast(`Approved candidate ${activeRow.name}`, "success");
    });
  }

  // REJECT BUTTON
  const btnDbReject = document.getElementById("btn-db-reject");
  if (btnDbReject) {
    btnDbReject.addEventListener("click", async () => {
      const activeRow = engine.rows.find(r => r.id === selectedDashboardRowId);
      if (!activeRow) return;
      
      const updates = {
        status: "Rejected",
        processedDate: new Date().toISOString().split('T')[0]
      };
      
      engine.log(activeRow.id, `Manual Rejection: Candidate rejected by Admin. Dispatching rejection notice email.`, "fail");
      
      // Auto dispatch rejection email
      engine.sendEmail(activeRow, "rejection");
      await saveRowStatusChange(activeRow, updates);
      showToast(`Rejected candidate ${activeRow.name} (Rejection email sent)`, "info");
    });
  }

  // SCHEDULE INTERVIEW BUTTON
  const btnDbSchedule = document.getElementById("btn-db-schedule-interview");
  if (btnDbSchedule) {
    btnDbSchedule.addEventListener("click", async () => {
      const activeRow = engine.rows.find(r => r.id === selectedDashboardRowId);
      if (!activeRow) return;
      
      const updates = {
        status: "Interview Scheduled",
        processedDate: new Date().toISOString().split('T')[0]
      };
      
      engine.log(activeRow.id, `Manual Schedule: Candidate status updated to Interview Scheduled by Admin.`, "success");
      await saveRowStatusChange(activeRow, updates);
      showToast(`Scheduled interview for ${activeRow.name}`, "success");
    });
  }

  // MODAL LOGIC FOR MANUAL ASSIGNMENTS
  const modal = document.getElementById("assignment-modal");
  const modalCandidateName = document.getElementById("assign-candidate-name");
  const modalLink = document.getElementById("assign-link");
  const modalMessage = document.getElementById("assign-message");
  const modalTemplate = document.getElementById("assign-template");

  const btnDbSendAssign = document.getElementById("btn-db-send-assign");
  if (btnDbSendAssign) {
    btnDbSendAssign.addEventListener("click", () => {
      const activeRow = engine.rows.find(r => r.id === selectedDashboardRowId);
      if (!activeRow) return;
      
      modalCandidateName.value = activeRow.cleanedName || activeRow.name;
      modalLink.value = engine.assignmentLink || "";
      modalMessage.value = "";
      
      if (engine.presetKey === "design") modalTemplate.value = "design_portfolio";
      else if (engine.presetKey === "marketing") modalTemplate.value = "marketing_lead";
      else modalTemplate.value = "engineering_junior";
      
      modal.classList.remove("hide");
    });
  }

  const btnDbResendAssign = document.getElementById("btn-db-resend-assign");
  if (btnDbResendAssign) {
    btnDbResendAssign.addEventListener("click", () => {
      const activeRow = engine.rows.find(r => r.id === selectedDashboardRowId);
      if (!activeRow) return;
      
      modalCandidateName.value = activeRow.cleanedName || activeRow.name;
      modalLink.value = activeRow.assignmentLink || "";
      modalMessage.value = "";
      modal.classList.remove("hide");
    });
  }

  const closeModal = () => {
    modal.classList.add("hide");
  };

  document.getElementById("btn-close-modal")?.addEventListener("click", closeModal);
  document.getElementById("btn-cancel-assign")?.addEventListener("click", closeModal);

  document.getElementById("assignment-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const activeRow = engine.rows.find(r => r.id === selectedDashboardRowId);
    if (!activeRow) return;

    const templateName = modalTemplate.value;
    const assignmentLink = modalLink.value.trim();
    const customMessage = modalMessage.value.trim();

    closeModal();
    engine.log(activeRow.id, `Manual Assignment: Dispatching coding assignment email. Template: ${templateName}`, "process");

    const success = engine.sendEmail(activeRow, "assignment", {
      assignmentLink,
      customMessage,
      templateName
    });

    if (success) {
      const updates = {
        status: "Assignment Sent",
        assignmentLink,
        assignmentSentDate: new Date().toLocaleDateString(),
        sentBy: "Admin",
        processedDate: new Date().toISOString().split('T')[0]
      };
      await saveRowStatusChange(activeRow, updates);
      showToast(`Assignment sent to ${activeRow.name}`, "success");
    } else {
      showToast(`Failed to compile assignment email. Check URL formats.`, "error");
    }
  });

  document.getElementById("db-status-filter")?.addEventListener("change", () => {
    updateDashboardUI();
  });

  // FIRST TIME INITIALIZER
  syncGates();
  toggleAssignmentLinkField();
  renderSpawnerFields();
  syncSheetSelector();
  configSheetLink.value = engine.sheetLink;
  speedValText.textContent = `${parseFloat(sliderSpeed.value).toFixed(1)}x`;
  if (engine.sheetLink && (engine.sheetLink || '').includes("docs.google.com")) {
    fetchSheetData(engine.sheetLink);
  } else {
    updateUI();
  }
});
