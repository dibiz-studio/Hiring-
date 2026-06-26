// SPREADSHEET PRESETS DATABASE
export const PRESETS = {
  engineering: {
    title: "💻 Engineering Candidate Registry",
    link: "https://docs.google.com/spreadsheets/d/1Ihv9Y4A1Q2AO0M_L6SQJx0LuOpq3BYoo-odh2CzmXKY/edit?gid=104914596#gid=104914596",
    headers: ["ID", "Candidate Name", "Email Address", "Applied Position", "Expected Salary", "Current Location", "Office Willing", "Status", "Processed Date"],
    rows: [
      { id: "ENG-001", name: "   Rahul   Kumar  ", email: "rahul.kumar@gmail.com", position: "Junior Developer", salary: "4.5 LPA", location: "bangalore", office: "Y", status: "New", processedDate: "" },
      { id: "ENG-002", name: "Priya.Sharma", email: "priya.sharma@yahoo.co.in", position: "Frontend Lead", salary: "12 LPA", location: "Mumbai", office: "Y", status: "Pending Review", processedDate: "" },
      { id: "ENG-003", name: "Aman Gupta", email: "aman.gupta@outlook.com", position: "Junior Developer", salary: "4 LPA", location: "Bengaluru", office: "N", status: "New", processedDate: "" },
      { id: "ENG-004", name: "Sneha Reddi", email: "sneha_reddi@gmail.com", position: "Full Stack Dev", salary: "4.5 LPA", location: "blr", office: "Y", status: "New", processedDate: "" }
    ],
    fields: [
      { id: "name", label: "Candidate Name", placeholder: "Rahul Kumar" },
      { id: "email", label: "Email Address", placeholder: "rahul@example.com" },
      { id: "position", label: "Applied Position", placeholder: "Junior Developer" },
      { id: "salary", label: "Expected Salary", placeholder: "e.g. 4.5 LPA" },
      { id: "location", label: "Current Location", placeholder: "e.g. bangalore" },
      { id: "office", label: "Office Willing? (Y/N)", placeholder: "Y" }
    ]
  },
  marketing: {
    title: "📣 Marketing Lead Campaign",
    link: "https://docs.google.com/spreadsheets/d/1Ihv9Y4A1Q2AO0M_L6SQJx0LuOpq3BYoo-odh2CzmXKY/edit?gid=104914596#gid=104914596",
    headers: ["ID", "Lead Name", "Email Address", "Phone Number", "Campaign Source", "Company Size", "Score", "Status", "Processed Date"],
    rows: [
      { id: "MKT-001", name: "john_smith", email: "john@cyberdyne.com", phone: "+1-555-0199", source: "linkedin ad", size: "250", score: "85", status: "New", processedDate: "" },
      { id: "MKT-002", name: "  sarah connor ", email: "s.connor@resistance.net", phone: "555-0156", source: "organic search", size: "12", score: "62", status: "Pending Review", processedDate: "" },
      { id: "MKT-003", name: "miles dyson", email: "dyson@cyberdyne", phone: "555-0123", source: "direct mail", size: "1500", score: "98", status: "New", processedDate: "" }
    ],
    fields: [
      { id: "name", label: "Lead Name", placeholder: "John Smith" },
      { id: "email", label: "Email Address", placeholder: "john@company.com" },
      { id: "phone", label: "Phone Number", placeholder: "555-0100" },
      { id: "source", label: "Campaign Source", placeholder: "LinkedIn / Google" },
      { id: "size", label: "Company Size", placeholder: "e.g. 50" },
      { id: "score", label: "Lead Score (1-100)", placeholder: "80" }
    ]
  },
  design: {
    title: "🎨 UI/UX Design Portfolio Submissions",
    link: "https://docs.google.com/spreadsheets/d/1Ihv9Y4A1Q2AO0M_L6SQJx0LuOpq3BYoo-odh2CzmXKY/edit?gid=104914596#gid=104914596",
    headers: ["ID", "Designer Name", "Portfolio URL", "Design Experience", "Tools Used", "Email Address", "Status", "Processed Date"],
    rows: [
      { id: "DSN-001", name: "  amit verma  ", portfolio: "behance.net/amitv", experience: "3 years", tools: "figma, sketch", email: "amit.verma@gmail.com", status: "New", processedDate: "" },
      { id: "DSN-002", name: "neha_sinha", portfolio: "dribbble.com/neha", experience: "5 yrs", tools: "Figma, Adobe XD", email: "neha.sinha@hotmail.com", status: "New", processedDate: "" }
    ],
    fields: [
      { id: "name", label: "Designer Name", placeholder: "Amit Verma" },
      { id: "portfolio", label: "Portfolio Link", placeholder: "behance.net/username" },
      { id: "experience", label: "Experience Level", placeholder: "e.g. 3 years" },
      { id: "tools", label: "Tools Used", placeholder: "Figma, Sketch" },
      { id: "email", label: "Email Address", placeholder: "amit@example.com" }
    ]
  }
};

export const WORKFLOW_NODES = [
  "node-start",
  "node-read",
  "node-sanitize",
  "node-route",
  "node-portfolio-req",    // Branch A: Interview Invite
  "node-assignment-email", // Branch B: Send Assignment
  "node-reject-email",      // Branch C: Rejection Notice
  "node-merge",
  "node-update-status",
  "node-summary"
];

function isValidEmailAddress(email) {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(email || "").trim());
}

function isValidHttpUrl(value) {
  try {
    const url = new URL(String(value || "").trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeCSVValue(value) {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export class WorkflowEngine {
  constructor() {
    this.presetKey = "engineering";
    this.rows = [];
    this.sheetNames = [];
    this.sheets = [];
    this.selectedSheetName = "";
    this.activeRowIndex = -1;
    this.activeNodeIndex = -1;
    
    // GATING THRESHOLDS
    this.salaryGateMin = 4.0;
    this.salaryGateMax = 5.0;
    this.officeWillingReq = "Y";
    this.shortlistAction = "interview_invitation"; // interview_invitation vs coding_assignment
    this.assignmentLink = ""; // URL for coding assignment

    this.logs = [];
    this.stats = {
      total: 0,
      processed: 0, // Shortlisted (Interview or Assignment)
      rejected: 0,
      errors: 0
    };
    
    this.sheetLink = "";
    this.sentEmails = [];
    
    this.onLogCallback = null;
    this.onStateChangeCallback = null;
    this.onEmailSendCallback = null;

    this.loadPreset("engineering");
  }

  loadPreset(presetKey) {
    this.presetKey = presetKey;
    const config = PRESETS[presetKey];
    this.sheetLink = config.link;
    this.sheetNames = [config.title];
    this.selectedSheetName = config.title;
    this.sheets = [{
      name: config.title,
      headers: [...config.headers],
      rows: config.rows.map(row => config.headers.map(header => {
        const fieldMap = {
          "ID": "id",
          "Candidate Name": "name",
          "Lead Name": "name",
          "Designer Name": "name",
          "Email Address": "email",
          "Applied Position": "position",
          "Expected Salary": "salary",
          "Current Location": "location",
          "Office Willing": "office",
          "Phone Number": "phone",
          "Campaign Source": "source",
          "Company Size": "size",
          "Score": "score",
          "Portfolio URL": "portfolio",
          "Design Experience": "experience",
          "Tools Used": "tools",
          "Status": "status",
          "Processed Date": "processedDate"
        };
        return row[fieldMap[header]] ?? "";
      }))
    }];
    this.rows = config.rows.map(r => ({
      ...r,
      currentNode: null,
      history: [],
      sanitizationLogs: [],
      // Normalized tracking fields
      cleanedName: "",
      cleanedLPA: 0,
      isOfficeWilling: false,
      isEmailValid: false,
      isQualified: false,
      aiScore: 0,
      decisionReason: ""
    }));

    this.activeRowIndex = -1;
    this.activeNodeIndex = -1;
    this.sentEmails = [];
    this.recomputeStats();
    
    this.logs = [];
    this.log("System", `Loaded spreadsheet preset: "${config.title}"`, "system");
    if (this.onStateChangeCallback) this.onStateChangeCallback();
  }

  setSheetLink(url) {
    this.sheetLink = url;
    this.log("System", `Sheet link destination configured to: ${url}`, "system");
    if (this.onStateChangeCallback) this.onStateChangeCallback();
  }

  setWorkbook(workbook) {
    const sheets = Array.isArray(workbook?.sheets) ? workbook.sheets : [];
    this.sheetNames = Array.isArray(workbook?.sheetNames) ? workbook.sheetNames.map(String) : sheets.map(sheet => String(sheet?.name || ""));
    this.sheets = sheets.map(sheet => ({
      name: String(sheet?.name || ""),
      headers: Array.isArray(sheet?.headers) ? sheet.headers.map(header => header === undefined || header === null ? "" : String(header)) : [],
      rows: Array.isArray(sheet?.rows)
        ? sheet.rows.map(row => Array.isArray(row) ? row.map(cell => cell === undefined || cell === null ? "" : String(cell)) : [])
        : [],
      error: sheet?.error ? String(sheet.error) : ""
    }));
    const requestedSheet = String(workbook?.selectedSheetName || "").trim();
    this.selectedSheetName = requestedSheet && this.sheetNames.includes(requestedSheet)
      ? requestedSheet
      : this.sheetNames[0] || this.sheets[0]?.name || "";
    this.syncRowsFromSelectedSheet();
    this.activeRowIndex = -1;
    this.activeNodeIndex = -1;
    this.sentEmails = [];
    this.logs = [];
    this.recomputeStats();
    this.log("System", this.sheetNames.length ? `Loaded spreadsheet with ${this.sheetNames.length} sheet(s).` : "Loaded spreadsheet with no sheets.", "system");
    if (this.onStateChangeCallback) this.onStateChangeCallback();
  }

  selectSheet(sheetName) {
    this.selectedSheetName = String(sheetName || "");
    this.syncRowsFromSelectedSheet();
    this.activeRowIndex = -1;
    this.activeNodeIndex = -1;
    this.sentEmails = [];
    this.recomputeStats();
    this.log("System", `Selected sheet: ${this.selectedSheetName || "None"}`, "system");
    if (this.onStateChangeCallback) this.onStateChangeCallback();
  }

  getSelectedSheet() {
    return this.sheets.find(sheet => sheet.name === this.selectedSheetName) || this.sheets[0] || null;
  }

  syncRowsFromSelectedSheet() {
    const sheet = this.getSelectedSheet();
    const headers = sheet?.headers || [];
    const rows = sheet?.rows || [];
    this.rows = rows.map((cells, index) => {
      const normalizedCells = Array.isArray(cells)
        ? cells.map(cell => cell === undefined || cell === null ? "" : String(cell))
        : [];
      const rowObject = {};
      headers.forEach((header, colIndex) => {
        rowObject[header] = normalizedCells[colIndex] || "";
      });
      const lowerHeaders = headers.map(header => String(header).trim().toLowerCase());
      const findValue = (...names) => {
        const colIndex = lowerHeaders.findIndex(header => names.includes(header));
        const value = colIndex >= 0 ? normalizedCells[colIndex] : "";
        return value === undefined || value === null ? "" : String(value);
      };
      const statusValue = findValue("status");
      return {
        rawCells: normalizedCells,
        rawValues: rowObject,
        id: findValue("id") || `Row ${index + 1}`,
        name: findValue("candidate name", "lead name", "designer name", "name", "full name"),
        email: findValue("email address", "email", "e-mail"),
        phone: findValue("phone number", "phone", "contact number"),
        role: findValue("role", "position", "applied position"),
        position: findValue("position", "applied position", "role"),
        salary: findValue("expected salary", "salary"),
        location: findValue("current location", "location"),
        office: findValue("office willing", "office"),
        source: findValue("campaign source", "source"),
        size: findValue("company size", "size"),
        score: findValue("score"),
        portfolio: findValue("portfolio url", "portfolio"),
        assignmentLink: findValue("assignment link", "assignment url", "assignment", "assignmentlink"),
        experience: findValue("design experience", "experience"),
        tools: findValue("tools used", "tools"),
        resume: findValue("resume url", "resume link", "resume"),
        status: statusValue || "Pending",
        processedDate: findValue("processed date"),
        currentNode: null,
        history: [],
        sanitizationLogs: [],
        cleanedName: "",
        cleanedLPA: 0,
        isOfficeWilling: false,
        isEmailValid: false,
        isQualified: false,
        aiScore: 0,
        decisionReason: ""
      };
    });
  }

  recomputeStats() {
    this.stats.total = this.rows.filter(Boolean).length;
    this.stats.processed = this.rows.filter(r => r && (r.status === "Interview Scheduled" || r.status === "Assignment Sent")).length;
    this.stats.rejected = this.rows.filter(r => r && r.status === "Rejected").length;
    this.stats.errors = this.rows.filter(r => r && (r.status || '').startsWith("Error")).length;
  }

  log(rowId, message, type = "process") {
    const timestamp = new Date().toLocaleTimeString();
    const formattedLine = `[${timestamp}] [${rowId}] ${message}`;
    this.logs.push({ text: formattedLine, type });
    if (this.onLogCallback) {
      this.onLogCallback(formattedLine, type);
    }
  }

  addRow(data) {
    const prefix = this.presetKey === "engineering" ? "ENG" : (this.presetKey === "marketing" ? "MKT" : "DSN");
    const newId = `${prefix}-0${this.rows.length + 1}`;
    
    const newRow = {
      id: newId,
      ...data,
      status: "Pending",
      processedDate: "",
      currentNode: null,
      history: [],
      sanitizationLogs: [],
      cleanedName: "",
      cleanedLPA: 0,
      isOfficeWilling: false,
      isEmailValid: false,
      isQualified: false,
      aiScore: 0,
      decisionReason: ""
    };

    this.rows.push(newRow);
    this.recomputeStats();
    
    this.log("System", `Appended new candidate row (${newId}) to Spreadsheet poller.`, "system");
    if (this.onStateChangeCallback) this.onStateChangeCallback();
  }

  reset() {
    const config = PRESETS[this.presetKey];
    this.rows = config.rows.map(r => ({
      ...r,
      currentNode: null,
      history: [],
      sanitizationLogs: [],
      cleanedName: "",
      cleanedLPA: 0,
      isOfficeWilling: false,
      isEmailValid: false,
      isQualified: false,
      aiScore: 0,
      decisionReason: ""
    }));
    this.activeRowIndex = -1;
    this.activeNodeIndex = -1;
    this.sentEmails = [];
    this.recomputeStats();
    this.logs = [];
    this.log("System", `Workflow nodes reset. Telemetry metrics recomputed.`, "system");
    if (this.onStateChangeCallback) this.onStateChangeCallback();
  }

  // NODE BY NODE STEP RUNNER
  step() {
    if (this.activeRowIndex === -1) {
      const pendingIndex = this.rows.findIndex(r => {
        const s = String(r.status || "").trim();
        return s === "New" || s === "Pending Review" || s === "Pending" || s === "" || s === "In Progress";
      });
      if (pendingIndex === -1) {
        this.log("System", "All spreadsheet screening logs parsed. Awaiting inputs.", "success");
        this.activeNodeIndex = -1;
        if (this.onStateChangeCallback) this.onStateChangeCallback();
        return false;
      }
      this.activeRowIndex = pendingIndex;
      this.activeNodeIndex = 0; // "node-start"
      
      const row = this.rows[pendingIndex];
      row.status = "In Progress";
      row.currentNode = "node-start";
      row.history.push("node-start");

      this.log(row.id, `=== SCREENING ROW: ${row.id} (${(row.name || '').trim()}) ===`, "process");
      this.log(row.id, "Step 1: Process scheduled trigger loaded.", "process");
      this.recomputeStats();
      if (this.onStateChangeCallback) this.onStateChangeCallback();
      return true;
    }

    const row = this.rows[this.activeRowIndex];
    const currentNode = WORKFLOW_NODES[this.activeNodeIndex];
    
    let nextNodeIndex = this.activeNodeIndex + 1;
    let nextNode = WORKFLOW_NODES[nextNodeIndex];

    // SWITCH BRANCH OVERRIDES
    if (currentNode === "node-route") {
      if (!row.isQualified) {
        nextNode = "node-reject-email";
        nextNodeIndex = WORKFLOW_NODES.indexOf("node-reject-email");
      } else {
        nextNode = "node-portfolio-req";
        nextNodeIndex = WORKFLOW_NODES.indexOf("node-portfolio-req");
      }
      this.log(row.id, `Router: Selected dispatch branch -> ${nextNode}`, "process");
    } else if (currentNode === "node-portfolio-req" || currentNode === "node-assignment-email" || currentNode === "node-reject-email") {
      nextNode = "node-merge";
      nextNodeIndex = WORKFLOW_NODES.indexOf("node-merge");
    }

    if (nextNode) {
      this.activeNodeIndex = nextNodeIndex;
      row.currentNode = nextNode;
      row.history.push(nextNode);
      this.executeNodeLogic(row, nextNode);
    } else {
      // Completed row
      this.log(row.id, `=== COMPLETED RUN CYCLES FOR: ${row.id} ===`, "success");
      row.currentNode = null;
      this.activeRowIndex = -1;
      this.activeNodeIndex = -1;
      this.recomputeStats();
    }

    if (this.onStateChangeCallback) this.onStateChangeCallback();
    return true;
  }

  // EXECUTES NODE BUSINESS RULES
  executeNodeLogic(row, node) {
    switch (node) {
      case "node-read":
        this.log(row.id, `Read Spreadsheet: fetching active sheet registry.`, "process");
        break;

      case "node-sanitize":
        this.sanitizeRow(row);
        break;

      case "node-route":
        this.evaluateGates(row);
        break;

      case "node-portfolio-req":
        row.status = "Approved";
        this.log(row.id, `AI Scorer: Candidate qualified and marked as "Approved". No email sent automatically.`, "success");
        break;

      case "node-assignment-email":
        if (this.sendEmail(row, "assignment")) {
          this.log(row.id, `Email: Sent coding assignment project files.`, "success");
          row.status = "Assignment Sent";
        }
        break;

      case "node-reject-email":
        if (this.sendEmail(row, "rejection")) {
          this.log(row.id, `Email: Sent polite rejection email explanation.`, "fail");
          row.status = "Rejected";
        }
        break;

      case "node-merge":
        this.log(row.id, `Merge: Paths consolidated. Awaiting spreadsheet updates.`, "process");
        break;

      case "node-update-status":
        row.processedDate = new Date().toISOString().split('T')[0];
        this.log(row.id, `Update Sheet: Writing final status "${row.status}" and parsed parameters.`, "success");
        break;

      case "node-summary":
        this.log(row.id, `Summary: Screening report recompiled. Loop terminated.`, "success");
        break;
    }
  }

  sanitizeRow(row) {
    row.sanitizationLogs = [];

    // Formats Title Case Name
    if (row.name) {
      const raw = row.name;
      let clean = raw.replace(/[._]/g, " ").trim().replace(/\s+/g, " ");
      clean = clean.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
      row.cleanedName = clean;
      if (raw !== clean) {
        row.name = clean;
        row.sanitizationLogs.push(`Sanitized Name: "${raw.trim()}" -> "${clean}"`);
      }
    }

    // Verify Email Formats
    const rawEmail = String(row.email || "").trim().toLowerCase();
    row.isEmailValid = isValidEmailAddress(rawEmail);
    if (!rawEmail) {
      row.email = "";
      row.status = "Error - Missing Email";
      row.sanitizationLogs.push("Disqualified: missing email address; row skipped for email dispatch.");
    } else if (!row.isEmailValid) {
      row.email = rawEmail;
      row.status = "Error - Invalid Email";
      row.sanitizationLogs.push(`Disqualified: invalid email syntax "${rawEmail}"; row skipped for email dispatch.`);
    } else if (row.email !== rawEmail) {
      row.email = rawEmail;
      row.sanitizationLogs.push(`Normalized email: "${rawEmail}"`);
    }
    // Parse Expected Salary Band
    if (this.presetKey === "engineering" && row.salary) {
      const raw = row.salary;
      let salaryRaw = raw.toLowerCase().replace(/,/g, "").trim();
      let lpa = 0;
      const numMatch = salaryRaw.match(/([\d.]+)/);
      if (numMatch) {
        lpa = parseFloat(numMatch[1]);
        if (lpa > 10000) lpa = lpa / 100000;
      }
      row.cleanedLPA = parseFloat(lpa.toFixed(2));
      row.salary = `${row.cleanedLPA} LPA`;
      if (raw !== row.salary) {
        row.sanitizationLogs.push(`Parsed LPA: "${raw.trim()}" -> "${row.salary}"`);
      }
    } else {
      row.cleanedLPA = 4.5; // Mock default for other presets
    }

    // Bangalore Location Matching
    {
      const locationValue = String(row.location || '').trim();
      const locRaw = locationValue.toLowerCase();
      const blrNames = ["bangalore", "bengaluru", "blr", "bng", "karnataka,Mumbai"];
      row.isBangalore = blrNames.some(alias => locRaw.includes(alias));
      row.cleanedLocation = row.isBangalore ? "Mumbai" : locationValue.split(" ").filter(Boolean).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
    }

    // Office Willingness
    {
      const officeValue = String(row.office || '').trim();
      const willingRaw = officeValue.toLowerCase();
      row.isOfficeWilling = ["y", "yes", "true", "1"].includes(willingRaw) || willingRaw.includes("yes") || willingRaw.includes("willing");
    }

    if (row.sanitizationLogs.length === 0) {
      row.sanitizationLogs.push("Clean row matched. No sanitization required.");
    }

    this.log(row.id, `Sanitize & Normalize: Processed fields. [Logs: ${row.sanitizationLogs.join(" | ")}]`, "process");
  }

  // EVALUATING GATES & CRITERIA METRICS
  evaluateGates(row) {
    if ((row.status || '').startsWith("Error")) {
      row.isQualified = false;
      row.decisionReason = "disqualified: missing or corrupted raw elements.";
      this.log(row.id, `AI Scorer: Disqualified candidate due to validation errors.`, "fail");
      return;
    }

    // Gating parameters
    const salaryPass = row.cleanedLPA >= this.salaryGateMin && row.cleanedLPA <= this.salaryGateMax;
    const officePass = this.officeWillingReq === "N" || row.isOfficeWilling;

    // Build scoring details
    let score = 5;
    const reasons = [];

    if (salaryPass) {
      score += 2;
      reasons.push(`Salary ${row.cleanedLPA} LPA matches the criteria range (${this.salaryGateMin}-${this.salaryGateMax} LPA).`);
    } else {
      score -= 3;
      reasons.push(`Expected salary ${row.cleanedLPA} LPA is out of budget (${this.salaryGateMin}-${this.salaryGateMax} LPA).`);
    }

    if (officePass) {
      score += 2;
      reasons.push("Willing to work from office (in-office required).");
    } else {
      score -= 3;
      reasons.push("Declined mandatory in-office work requirement.");
    }

    row.aiScore = Math.max(1, Math.min(10, score));

    if (salaryPass && officePass) {
      row.isQualified = true;
      row.decisionReason = reasons.join(" ");
      this.log(row.id, `AI Scorer: Qualified candidate with score ${row.aiScore}/10. Shortlist criteria met.`, "success");
    } else {
      row.isQualified = false;
      const fails = [];
      if (!salaryPass) fails.push(`Expected salary ${row.cleanedLPA} LPA out of bounds`);
      if (!officePass) fails.push("Remote restriction (in-office required)");
      row.decisionReason = `Disqualified: ` + fails.join(" & ") + ".";
      this.log(row.id, `AI Scorer: Disqualified candidate with score ${row.aiScore}/10. Failed requirement checks.`, "fail");
    }
  }

  // EMAIL HTML COMPILING TEMPLATES
  sendEmail(row, type, options = {}) {
    const recipientEmail = String(row.email || "").trim().toLowerCase();
    if (!isValidEmailAddress(recipientEmail)) {
      row.email = recipientEmail;
      row.isEmailValid = false;
      row.status = recipientEmail ? "Error - Invalid Email" : "Error - Missing Email";
      row.decisionReason = recipientEmail
        ? `Email dispatch skipped: invalid recipient email "${recipientEmail}".`
        : "Email dispatch skipped: missing recipient email.";
      this.log(row.id, row.decisionReason, "fail");
      this.recomputeStats();
      if (this.onStateChangeCallback) this.onStateChangeCallback();
      return false;
    }

    row.email = recipientEmail;
    row.isEmailValid = true;

    let subject = "";
    let body = "";
    let text = "";
    let assignmentLink = "";

    if (type === "shortlist") {
      subject = `Interview Invitation: Candidate Screening Shortlist - ${row.cleanedName || row.name}`;
      body = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <div style="background-color: #10b981; color: white; padding: 15px; border-radius: 6px 6px 0 0; margin: -20px -20px 20px -20px;">
            <h2 style="margin: 0; font-size: 18px;">🎉 Candidate shortlisting update</h2>
          </div>
          <p>Hi ${row.cleanedName || (row.name || '').trim()},</p>
          <p>Thank you for submitting your application. We have successfully processed your profile in our database.</p>
          <p>We are pleased to inform you that you have been shortlisted for an interview! Your AI screening score is <strong>${row.aiScore}/10</strong>.</p>
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; margin: 16px 0;">
            <h4 style="margin-top: 0; margin-bottom: 6px;">Shortlist Telemetry:</h4>
            <ul style="margin: 0; padding-left: 20px; font-size: 13px;">
              <li>Position: ${row.position || "Developer"}</li>
              <li>Office Mode: In-office (Bangalore)</li>
            </ul>
          </div>
          <p>Our HR representative will contact you shortly to schedule a convenient time slot.</p>
          <p>Warm regards,<br><strong>Dibiz Recruitment Team</strong></p>
        </div>
      `;
    } else if (type === "assignment") {
      const jobTitle = String(row.position || row.role || "the position").trim();
      assignmentLink = String(options.assignmentLink || row.assignmentLink || this.assignmentLink || "").trim();
      const customMessage = String(options.customMessage || "").trim();
      const templateName = String(options.templateName || "default").trim();
      const interviewLink = "https://calendly.com/team-dibizsolution/dibiz-hiring-drive";

      if (!assignmentLink || !isValidHttpUrl(assignmentLink)) {
        row.status = "Error - Missing Assignment Link";
        row.decisionReason = !assignmentLink
          ? "Email dispatch skipped: assignmentLink is required for assignment emails."
          : `Email dispatch skipped: invalid assignmentLink "${assignmentLink}".`;
        this.log(row.id, row.decisionReason, "fail");
        this.recomputeStats();
        if (this.onStateChangeCallback) this.onStateChangeCallback();
        return false;
      }

      const safeJobTitle = escapeHtml(jobTitle);
      const safeAssignmentLink = escapeHtml(assignmentLink);
      const safeInterviewLink = escapeHtml(interviewLink);

      let templateSubject = `Assignment for ${jobTitle} Role at Dibiz`;
      if (templateName === "engineering_junior") templateSubject = `Junior Developer Coding Challenge - Dibiz`;
      else if (templateName === "engineering_lead") templateSubject = `Frontend Lead Technical Assignment - Dibiz`;
      else if (templateName === "marketing_lead") templateSubject = `Marketing Campaign Strategy Task - Dibiz`;
      else if (templateName === "design_portfolio") templateSubject = `UI/UX Portfolio Redesign Challenge - Dibiz`;

      subject = options.subject || templateSubject;
      
      const customMessageHtml = customMessage 
        ? `<div style="background-color: #f1f5f9; border-left: 4px solid #8b5cf6; padding: 12px; margin: 16px 0; border-radius: 4px; font-style: italic;">
             <strong>Message from hiring team:</strong><br>${escapeHtml(customMessage)}
           </div>`
        : "";

      body = `
        <div style="font-family: Arial, Helvetica, sans-serif; max-width: 640px; margin: 0 auto; padding: 24px; color: #0f172a; line-height: 1.55;">
          <p style="margin: 0 0 16px;">Dear ${escapeHtml(row.cleanedName || row.name || "Candidate")},</p>
          <p style="margin: 0 0 20px;">As a part of the screening process for your application for the <strong>${safeJobTitle}</strong> Role at Dibiz, here's a technical assignment to test your skills.</p>
          
          ${customMessageHtml}

          <p style="margin: 24px 0;">
            <a href="${safeAssignmentLink}" target="_blank" rel="noopener noreferrer" style="background: #8b5cf6; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; display: inline-block; font-weight: 600;">View Assignment</a>
          </p>

          <h3 style="margin: 28px 0 12px; font-size: 18px; color: #0f172a;">Assignment Submission Process</h3>
          <ol style="margin: 0 0 24px; padding-left: 22px;">
            <li style="margin-bottom: 8px;">Complete the assignment.</li>
            <li style="margin-bottom: 8px;">Upload all files to a single Google Drive folder or GitHub repository.</li>
            <li style="margin-bottom: 8px;">Ensure the access is set to public / "Anyone with the link".</li>
            <li style="margin-bottom: 8px;">Book your Assignment Review Interview using the Calendly link below.</li>
            <li style="margin-bottom: 8px;">Paste the submission link while booking the interview.</li>
          </ol>

          <p style="margin: 24px 0;">
            <a href="${safeInterviewLink}" target="_blank" rel="noopener noreferrer" style="background: #2563eb; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; display: inline-block; font-weight: 600;">Book Interview</a>
          </p>

          <p style="margin: 28px 0 0;">Regards,<br><strong>Dibiz Hiring Team</strong></p>
        </div>
      `;
      text = `Dear ${row.cleanedName || row.name},\n\nAs a part of the screening process for your application for the ${jobTitle} Role at Dibiz, here's a quick assignment to test your skills.\n\n${customMessage ? `Message from hiring team:\n${customMessage}\n\n` : ""}View Assignment: ${assignmentLink}\n\nBook Interview: ${interviewLink}\n\nRegards,\nDibiz Hiring Team`;
    } else {
      subject = `Recruitment Update: Application Status - ${row.cleanedName || row.name}`;
      body = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #ef4444; margin-top: 0; font-size: 18px;">Application Update</h2>
          <p>Dear ${row.cleanedName || (row.name || '').trim()},</p>
          <p>Thank you for your interest in the position at Dibiz. We appreciate the time you took to apply.</p>
          <p>We have evaluated your details against our current organizational requirements. Unfortunately, we will not be moving forward with your application at this stage.</p>
          <div style="border-left: 3px solid #ef4444; padding-left: 10px; margin: 15px 0; color: #64748b; font-size: 12.5px; line-height: 1.4;">
            <strong>Feedback details:</strong> ${(row.decisionReason || '').replace("Disqualified: ", "")}
          </div>
          <p>We wish you the very best in your search and career journey.</p>
          <p>Warm regards,<br><strong>Dibiz Recruitment Team</strong></p>
        </div>
      `;
    }

    const emailData = {
      id: `MSG-${Date.now()}-${Math.floor(Math.random()*1000)}`,
      candidateName: row.cleanedName || row.name,
      to: recipientEmail,
      subject,
      body,
      text,
      assignmentLink,
      date: new Date().toLocaleTimeString(),
      type
    };

    this.sentEmails.push(emailData);

    if (this.onEmailSendCallback) {
      this.onEmailSendCallback(emailData);
    }

    return true;
  }

  // EXPORT ALL ROWS AS CSV
  exportAsCSV() {
    const sheet = this.getSelectedSheet();
    if (!sheet || sheet.headers.length === 0) return null;
    const csvRows = [sheet.headers.map(escapeCSVValue).join(",")];
    sheet.rows.forEach(row => {
      csvRows.push(sheet.headers.map((_, colIndex) => escapeCSVValue(row[colIndex] ?? "")).join(","));
    });
    return csvRows.join("\n");
  }

  // DETAILED PROCESSING STATS
  getProcessingStats() {
    this.recomputeStats();
    const validProcessed = this.stats.processed + this.stats.rejected;
    return {
      total: this.stats.total,
      shortlisted: this.stats.processed,
      rejected: this.stats.rejected,
      errors: this.stats.errors,
      pending: this.rows.filter(r => r.status === "Pending").length,
      inProgress: this.rows.filter(r => r.status === "In Progress").length,
      conversionRate: validProcessed > 0 ? Math.round((this.stats.processed / validProcessed) * 100) : 0,
      emailsSent: this.sentEmails.length
    };
  }
}
