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

export const STATUS = Object.freeze({
  NEW: "New",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  ASSIGNMENT_SENT: "Assignment Sent",
  ASSIGNMENT_SUBMITTED: "Assignment Submitted",
  INTERVIEW_SCHEDULED: "Interview Scheduled",
  HIRED: "Hired",
  UNHIRED: "Unhired",
  COMPLETED: "Completed"
});

export const SHEET_COLUMNS = Object.freeze({
  STATUS: "Status",
  CANDIDATE_ID: "Candidate ID",
  LAST_UPDATED: "Last Updated",
  ASSIGNMENT_SENT: "Assignment Sent",
  SCREENING_REJECTION_SENT: "Screening Rejection Sent",
  HIRING_EMAIL_SENT: "Hiring Email Sent",
  INTERVIEW_REJECTION_SENT: "Interview Rejection Sent",
  NOTES: "Notes",
  ROLE: "Role"
});

export const REQUIRED_SHEET_COLUMNS = Object.freeze([
  SHEET_COLUMNS.STATUS,
  SHEET_COLUMNS.CANDIDATE_ID,
  SHEET_COLUMNS.LAST_UPDATED,
  SHEET_COLUMNS.ASSIGNMENT_SENT,
  SHEET_COLUMNS.SCREENING_REJECTION_SENT,
  SHEET_COLUMNS.HIRING_EMAIL_SENT,
  SHEET_COLUMNS.INTERVIEW_REJECTION_SENT,
  SHEET_COLUMNS.NOTES,
  SHEET_COLUMNS.ROLE
]);

export const ROLE_CONFIGS = Object.freeze({
  default: {
    name: "General Role",
    passScore: 6,
    keywords: [],
    prompt: "Evaluate the candidate against the role requirements and assign a practical hiring-screening score.",
    requirements: ["Valid email", "Relevant experience or role alignment"],
    assignmentLink: "https://dibiz.com/careers/assignment",
    assignmentTemplate: "general",
    interviewQuestions: ["Walk us through a recent project.", "What made you apply for this role?"],
    templates: {
      assignmentSubject: "Assignment for {{role}} Role at Dibiz",
      hiringSubject: "Welcome to Dibiz - {{role}}",
      rejectionSubject: "Recruitment Update: {{role}} Application"
    }
  },
  "frontend developer": {
    name: "Frontend Developer",
    passScore: 6,
    keywords: ["frontend", "react", "javascript", "typescript", "html", "css", "ui"],
    prompt: "Score React, JavaScript, UI engineering, responsive CSS, API integration, and product polish.",
    requirements: ["React or equivalent frontend framework", "Strong JavaScript", "Responsive UI execution"],
    assignmentLink: "https://dibiz.com/careers/frontend-assignment",
    assignmentTemplate: "engineering_lead",
    interviewQuestions: ["How do you structure a reusable component?", "How do you debug rendering performance?"],
    templates: {
      assignmentSubject: "Frontend Developer Assignment - Dibiz",
      hiringSubject: "Welcome to Dibiz - Frontend Developer",
      rejectionSubject: "Recruitment Update: Frontend Developer"
    }
  },
  "backend developer": {
    name: "Backend Developer",
    passScore: 6,
    keywords: ["backend", "node", "express", "api", "database", "sql", "mongodb"],
    prompt: "Score API design, data modeling, reliability, authentication, and integration experience.",
    requirements: ["Backend API experience", "Database fundamentals", "Production debugging mindset"],
    assignmentLink: "https://dibiz.com/careers/backend-assignment",
    assignmentTemplate: "engineering_junior",
    interviewQuestions: ["How would you design an idempotent endpoint?", "How do you handle failed background jobs?"],
    templates: {
      assignmentSubject: "Backend Developer Assignment - Dibiz",
      hiringSubject: "Welcome to Dibiz - Backend Developer",
      rejectionSubject: "Recruitment Update: Backend Developer"
    }
  },
  "graphic designer": {
    name: "Graphic Designer",
    passScore: 6,
    keywords: ["graphic", "photoshop", "illustrator", "branding", "creative", "adobe"],
    prompt: "Score brand design, layout, typography, campaign creatives, and portfolio quality.",
    requirements: ["Portfolio", "Adobe/Figma tooling", "Campaign or brand design examples"],
    assignmentLink: "https://dibiz.com/careers/graphic-design-assignment",
    assignmentTemplate: "design_portfolio",
    interviewQuestions: ["How do you translate a brief into visual directions?", "Which portfolio project best shows your range?"],
    templates: {
      assignmentSubject: "Graphic Design Assignment - Dibiz",
      hiringSubject: "Welcome to Dibiz - Graphic Designer",
      rejectionSubject: "Recruitment Update: Graphic Designer"
    }
  },
  "ui/ux designer": {
    name: "UI/UX Designer",
    passScore: 6,
    keywords: ["ui", "ux", "figma", "prototype", "wireframe", "user research", "design system"],
    prompt: "Score product thinking, UX process, Figma craft, prototyping, and design-system awareness.",
    requirements: ["UI/UX portfolio", "Figma proficiency", "User flow and product reasoning"],
    assignmentLink: "https://dibiz.com/careers/ui-ux-assignment",
    assignmentTemplate: "design_portfolio",
    interviewQuestions: ["How do you validate a user flow?", "What makes a design system practical?"],
    templates: {
      assignmentSubject: "UI/UX Design Assignment - Dibiz",
      hiringSubject: "Welcome to Dibiz - UI/UX Designer",
      rejectionSubject: "Recruitment Update: UI/UX Designer"
    }
  },
  "shopify developer": {
    name: "Shopify Developer",
    passScore: 6,
    keywords: ["shopify", "liquid", "theme", "ecommerce", "checkout", "storefront"],
    prompt: "Score Shopify theme work, Liquid, ecommerce UX, integrations, and store performance.",
    requirements: ["Shopify/Liquid experience", "Ecommerce project examples", "Frontend implementation ability"],
    assignmentLink: "https://dibiz.com/careers/shopify-assignment",
    assignmentTemplate: "engineering_junior",
    interviewQuestions: ["How do you customize a Shopify theme safely?", "How do you improve conversion on product pages?"],
    templates: {
      assignmentSubject: "Shopify Developer Assignment - Dibiz",
      hiringSubject: "Welcome to Dibiz - Shopify Developer",
      rejectionSubject: "Recruitment Update: Shopify Developer"
    }
  },
  "sales executive": {
    name: "Sales Executive",
    passScore: 6,
    keywords: ["sales", "lead", "crm", "closing", "pipeline", "client"],
    prompt: "Score lead handling, communication, CRM discipline, follow-up habits, and closing ability.",
    requirements: ["Sales or client-facing experience", "Communication strength", "Follow-up discipline"],
    assignmentLink: "https://dibiz.com/careers/sales-assignment",
    assignmentTemplate: "marketing_lead",
    interviewQuestions: ["How do you handle a cold lead?", "How do you track follow-ups?"],
    templates: {
      assignmentSubject: "Sales Executive Assignment - Dibiz",
      hiringSubject: "Welcome to Dibiz - Sales Executive",
      rejectionSubject: "Recruitment Update: Sales Executive"
    }
  },
  "hr recruiter": {
    name: "HR Recruiter",
    passScore: 6,
    keywords: ["hr", "recruiter", "sourcing", "screening", "hiring", "interview"],
    prompt: "Score sourcing, screening judgment, candidate communication, and hiring operations.",
    requirements: ["Recruiting or HR operations experience", "Candidate communication", "Screening discipline"],
    assignmentLink: "https://dibiz.com/careers/hr-assignment",
    assignmentTemplate: "general",
    interviewQuestions: ["How do you qualify a candidate quickly?", "How do you keep candidates warm?"],
    templates: {
      assignmentSubject: "HR Recruiter Assignment - Dibiz",
      hiringSubject: "Welcome to Dibiz - HR Recruiter",
      rejectionSubject: "Recruitment Update: HR Recruiter"
    }
  },
  marketing: {
    name: "Marketing",
    passScore: 6,
    keywords: ["marketing", "campaign", "seo", "social", "content", "performance"],
    prompt: "Score campaign thinking, content judgment, analytics, SEO/social awareness, and execution.",
    requirements: ["Marketing campaign experience", "Content or performance examples", "Analytical judgment"],
    assignmentLink: "https://dibiz.com/careers/marketing-assignment",
    assignmentTemplate: "marketing_lead",
    interviewQuestions: ["How do you plan a campaign?", "Which metric tells you a campaign is working?"],
    templates: {
      assignmentSubject: "Marketing Assignment - Dibiz",
      hiringSubject: "Welcome to Dibiz - Marketing",
      rejectionSubject: "Recruitment Update: Marketing"
    }
  }
});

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

function getRowCells(row) {
  if (Array.isArray(row)) return row;
  if (Array.isArray(row?.cells)) return row.cells;
  if (Array.isArray(row?.values)) return row.values;
  return [];
}

function getRowNumber(row, index) {
  const value = Number(row?.rowNumber);
  return Number.isInteger(value) && value >= 2 ? value : index + 2;
}

function normalizeSheetNameForMatch(sheetName) {
  return String(sheetName || "").trim().toLowerCase();
}

function resolveSheetName(sheetNames, requestedSheetName) {
  const names = Array.isArray(sheetNames) ? sheetNames.map(String) : [];
  const requested = String(requestedSheetName || "");
  return names.find(name => name === requested)
    || names.find(name => normalizeSheetNameForMatch(name) === normalizeSheetNameForMatch(requested))
    || "";
}

export function normalizeStatusValue(status) {
  return String(status ?? "").trim();
}

export function isNewCandidateStatus(status) {
  const normalized = normalizeStatusValue(status);
  return normalized === "" || normalized.toLowerCase() === STATUS.NEW.toLowerCase();
}

export function isTruthyFlag(value) {
  const normalized = String(value ?? "").trim().toLowerCase();
  return ["true", "yes", "y", "1", "sent", "completed"].includes(normalized);
}

export function getCanonicalStatus(status) {
  const normalized = normalizeStatusValue(status).toLowerCase();
  const match = Object.values(STATUS).find(value => value.toLowerCase() === normalized);
  return match || normalizeStatusValue(status);
}

export function hasEmailLockedStatus(status, type = "") {
  const normalized = normalizeStatusValue(status).toLowerCase();
  const emailType = String(type || "").trim().toLowerCase();

  if (emailType === "assignment") return normalized === "assignment sent";
  if (emailType === "rejection") return normalized === "rejected";
  if (emailType === "selection" || emailType === "selected") return normalized === "selected";

  return normalized === "assignment sent" || normalized === "rejected" || normalized === "selected";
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
    this.isProcessingWorkflow = false;
    
    this.onLogCallback = null;
    this.onStateChangeCallback = null;
    this.onEmailSendCallback = null;
    this.onStatusUpdateCallback = null;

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
      rows: config.rows.map((row, index) => ({
        rowNumber: index + 2,
        cells: config.headers.map(header => {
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
        })
      }))
    }];
    this.rows = config.rows.map((r, index) => ({
      ...r,
      rowNumber: index + 2,
      rowKey: `row-${index + 2}`,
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

  clearWorkflowState({ selectedSheetName = this.selectedSheetName, clearWorkbook = false, clearLogs = true } = {}) {
    this.selectedSheetName = String(selectedSheetName || "");
    this.rows = [];
    if (clearWorkbook) {
      this.sheets = [];
    }
    this.activeRowIndex = -1;
    this.activeNodeIndex = -1;
    this.sentEmails = [];
    this.stats = {
      total: 0,
      processed: 0,
      rejected: 0,
      errors: 0
    };
    if (clearLogs) {
      this.logs = [];
    }
    if (this.onStateChangeCallback) this.onStateChangeCallback();
  }

  setWorkbook(workbook) {
    const sheets = Array.isArray(workbook?.sheets) ? workbook.sheets : [];
    this.sheetNames = Array.isArray(workbook?.sheetNames) ? workbook.sheetNames.map(String) : sheets.map(sheet => String(sheet?.name || ""));
    this.sheets = sheets.map(sheet => ({
      name: String(sheet?.name || ""),
      headers: Array.isArray(sheet?.headers) ? sheet.headers.map(header => header === undefined || header === null ? "" : String(header)) : [],
      rows: Array.isArray(sheet?.rows)
        ? sheet.rows.map((row, index) => ({
            rowNumber: getRowNumber(row, index),
            cells: getRowCells(row).map(cell => cell === undefined || cell === null ? "" : String(cell))
          }))
        : [],
      error: sheet?.error ? String(sheet.error) : ""
    }));
    const requestedSheet = String(workbook?.selectedSheetName || "");
    const resolvedSheet = resolveSheetName(this.sheetNames, requestedSheet);
    this.selectedSheetName = resolvedSheet
      ? resolvedSheet
      : this.sheetNames[0] || this.sheets[0]?.name || "";
    this.syncRowsFromSelectedSheet();
    this.activeRowIndex = -1;
    this.activeNodeIndex = -1;
    this.sentEmails = [];
    this.logs = [];
    this.recomputeStats();
    this.log("System", this.sheetNames.length ? `Loaded spreadsheet with ${this.sheetNames.length} sheet(s).` : "Loaded spreadsheet with no sheets.", "system");
    this.log("System", `Selected Sheet: ${this.selectedSheetName || "None"}`, "system");
    this.log("System", `Rows Loaded: ${this.rows.length}`, "system");
    this.log("System", `Processing Queue Size: ${this.rows.length}`, "system");
    this.log("System", `Current Role: ${this.rows[0]?.role || this.rows[0]?.position || this.selectedSheetName || "None"}`, "system");
    this.log("System", `Current Spreadsheet: ${this.sheetLink || "None"}`, "system");
    if (this.onStateChangeCallback) this.onStateChangeCallback();
  }

  selectSheet(sheetName) {
    this.selectedSheetName = resolveSheetName(this.sheetNames, sheetName) || String(sheetName || "");
    this.syncRowsFromSelectedSheet();
    this.activeRowIndex = -1;
    this.activeNodeIndex = -1;
    this.sentEmails = [];
    this.recomputeStats();
    this.log("System", `Selected sheet: ${this.selectedSheetName || "None"}`, "system");
    if (this.onStateChangeCallback) this.onStateChangeCallback();
  }

  getSelectedSheet() {
    return this.sheets.find(sheet => sheet.name === this.selectedSheetName)
      || this.sheets.find(sheet => normalizeSheetNameForMatch(sheet.name) === normalizeSheetNameForMatch(this.selectedSheetName))
      || this.sheets[0]
      || null;
  }

  syncRowsFromSelectedSheet() {
    const sheet = this.getSelectedSheet();
    const headers = sheet?.headers || [];
    const rows = sheet?.rows || [];
    this.rows = rows.map((rowData, index) => {
      const rowNumber = getRowNumber(rowData, index);
      const normalizedCells = getRowCells(rowData)
        .map(cell => cell === undefined || cell === null ? "" : String(cell));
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
      const statusValue = normalizeStatusValue(findValue("status"));
      const fallbackId = `Row ${rowNumber}`;
      const idValue = findValue("candidate id", "id");
      return {
        rowNumber,
        rowKey: `row-${rowNumber}`,
        rawCells: normalizedCells,
        rawValues: rowObject,
        id: idValue || fallbackId,
        name: findValue("candidate name", "lead name", "designer name", "name", "full name", "full name as per aadhaar", "your name"),
        email: findValue("email address", "email", "e-mail"),
        phone: findValue("phone number", "phone", "contact number"),
        role: findValue("role", "position", "applied position", "job role", "applied role"),
        position: findValue("position", "applied position", "role", "job role", "applied role"),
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
        lastUpdated: findValue("last updated"),
        assignmentSent: findValue("assignment sent", "assignment email sent"),
        screeningRejectionSent: findValue("screening rejection sent", "screening rejection email sent"),
        hiringEmailSent: findValue("hiring email sent"),
        interviewRejectionSent: findValue("interview rejection sent", "interview rejection email sent"),
        notes: findValue("notes"),
        status: statusValue,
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
    this.stats.processed = this.rows.filter(r => r && ([STATUS.APPROVED, STATUS.INTERVIEW_SCHEDULED, STATUS.ASSIGNMENT_SENT, STATUS.HIRED, STATUS.COMPLETED].includes(getCanonicalStatus(r.status)))).length;
    this.stats.rejected = this.rows.filter(r => r && [STATUS.REJECTED, STATUS.UNHIRED].includes(getCanonicalStatus(r.status))).length;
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

  notifyStatusUpdate(row, updates) {
    if (!row || !updates || typeof updates !== "object") return;
    if (this.onStatusUpdateCallback) {
      return this.onStatusUpdateCallback(row, updates);
    }
    return undefined;
  }

  addRow(data) {
    const prefix = this.presetKey === "engineering" ? "ENG" : (this.presetKey === "marketing" ? "MKT" : "DSN");
    const newId = `${prefix}-0${this.rows.length + 1}`;
    
    const newRow = {
      id: newId,
      rowNumber: this.rows.length + 2,
      rowKey: `local-${Date.now()}-${this.rows.length + 1}`,
      ...data,
      status: "",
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
    this.rows = config.rows.map((r, index) => ({
      ...r,
      rowNumber: index + 2,
      rowKey: `row-${index + 2}`,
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

  getRoleConfig(row) {
    const roleName = String(row?.role || row?.position || "").trim().toLowerCase();
    if (!roleName) return ROLE_CONFIGS.default;
    if (ROLE_CONFIGS[roleName]) return ROLE_CONFIGS[roleName];
    const partialKey = Object.keys(ROLE_CONFIGS).find(key => key !== "default" && (roleName.includes(key) || key.includes(roleName)));
    return partialKey ? ROLE_CONFIGS[partialKey] : {
      ...ROLE_CONFIGS.default,
      name: String(row?.role || row?.position || "General Role").trim() || ROLE_CONFIGS.default.name
    };
  }

  nowTimestamp() {
    return new Date().toISOString();
  }

  markHistory(row, ...nodes) {
    row.history = Array.isArray(row.history) ? row.history : [];
    nodes.forEach(node => {
      if (node) row.history.push(node);
    });
  }

  async persistRow(row, updates) {
    const enrichedUpdates = {
      ...updates,
      lastUpdated: updates.lastUpdated || this.nowTimestamp()
    };
    Object.assign(row, enrichedUpdates);
    this.log(row.id, `Google Sheet Updated: ${Object.entries(enrichedUpdates).map(([key, value]) => `${key}=${value}`).join(", ")}`, "success");
    try {
      await this.notifyStatusUpdate(row, enrichedUpdates);
      return true;
    } catch (error) {
      this.log(row.id, `Error Details: Google Sheet update failed: ${error.message}`, "fail");
      return false;
    }
  }

  analyzeCandidate(row) {
    this.sanitizeRow(row);
    const roleConfig = this.getRoleConfig(row);
    const searchableText = [
      row.role,
      row.position,
      row.resume,
      row.portfolio,
      row.experience,
      row.tools,
      row.rawValues ? Object.values(row.rawValues).join(" ") : ""
    ].join(" ").toLowerCase();

    let score = 4;
    const reasons = [`Role prompt: ${roleConfig.prompt}`];
    const matchedKeywords = roleConfig.keywords.filter(keyword => searchableText.includes(keyword));

    if (row.isEmailValid) score += 1;
    if (matchedKeywords.length) {
      score += Math.min(3, matchedKeywords.length);
      reasons.push(`Matched role signals: ${matchedKeywords.join(", ")}.`);
    }
    if (row.portfolio || row.resume) {
      score += 1;
      reasons.push("Candidate supplied resume or portfolio evidence.");
    }
    if (row.experience || row.salary || row.tools) {
      score += 1;
      reasons.push("Candidate supplied screening details for evaluation.");
    }

    row.aiScore = Math.max(1, Math.min(10, score));
    row.isQualified = row.aiScore >= roleConfig.passScore && row.isEmailValid;
    row.decisionReason = `${row.isQualified ? "Qualified" : "Disqualified"} for ${roleConfig.name}. Score ${row.aiScore}/10. Requirements: ${roleConfig.requirements.join("; ")}. ${reasons.join(" ")}`;
    this.log(row.id, `Analyzing Candidate: ${roleConfig.name}; score ${row.aiScore}/10; ${row.isQualified ? "passes" : "fails"} threshold ${roleConfig.passScore}.`, row.isQualified ? "success" : "fail");
    return { roleConfig, passed: row.isQualified };
  }

  async processAllCandidates() {
    if (this.isProcessingWorkflow) {
      this.log("System", "Workflow run ignored because another execution is already active.", "system");
      return false;
    }

    this.isProcessingWorkflow = true;
    this.activeRowIndex = -1;
    this.activeNodeIndex = -1;
    this.log("System", "Workflow Started", "system");
    this.log("System", `Spreadsheet Loaded: ${this.selectedSheetName || "active sheet"}`, "system");
    this.log("System", `Candidates Loaded: ${this.rows.length}`, "system");
    this.log("System", `Selected Sheet: ${this.selectedSheetName || "None"}`, "system");
    this.log("System", `Processing Queue Size: ${this.rows.length}`, "system");
    this.log("System", `Current Role: ${this.rows[0]?.role || this.rows[0]?.position || this.selectedSheetName || "None"}`, "system");
    this.log("System", `Current Spreadsheet: ${this.sheetLink || "None"}`, "system");

    for (let index = 0; index < this.rows.length; index += 1) {
      const row = this.rows[index];
      if (!row) continue;
      this.activeRowIndex = index;
      row.currentNode = "node-read";
      this.markHistory(row, "node-read");
      const status = getCanonicalStatus(row.status);
      this.log(row.id, `Processing Candidate: ${row.name || row.email || row.id || `Row ${row.rowNumber || index + 2}`}`, "process");
      this.log(row.id, `Reading Row ${row.rowNumber || index + 2}.`, "process");
      this.log(row.id, `Current Status: ${status || "(blank)"}.`, "process");

      try {
        if (!String(row.email || "").trim()) {
          this.log(row.id, "Error Details: email is missing; skipping candidate and continuing.", "fail");
          await this.persistRow(row, {
            notes: "Skipped: missing email address."
          });
          continue;
        }

        if (isNewCandidateStatus(status)) {
          row.currentNode = "node-route";
          this.markHistory(row, "node-sanitize", "node-route");
          this.log(row.id, "Analyzing Candidate: blank/New status detected.", "process");
          const { roleConfig, passed } = this.analyzeCandidate(row);

          if (passed) {
            if (isTruthyFlag(row.assignmentSent)) {
              this.log(row.id, "Skipping Candidate: Assignment Sent flag is already TRUE.", "system");
              await this.persistRow(row, {
                status: STATUS.ASSIGNMENT_SENT,
                assignmentSent: "TRUE"
              });
              continue;
            }

            row.currentNode = "node-assignment-email";
            this.markHistory(row, "node-assignment-email");
            const assignmentLink = String(this.assignmentLink || row.assignmentLink || roleConfig.assignmentLink || "").trim();
            const sent = await this.sendEmail(row, "assignment", {
              assignmentLink,
              templateName: roleConfig.assignmentTemplate,
              subject: roleConfig.templates.assignmentSubject.replace("{{role}}", roleConfig.name)
            });
            if (sent) {
              this.log(row.id, "Assignment Email Sent", "success");
              await this.persistRow(row, {
                status: STATUS.ASSIGNMENT_SENT,
                assignmentSent: "TRUE",
                assignmentLink,
                role: roleConfig.name,
                score: row.aiScore,
                decisionReason: row.decisionReason,
                notes: row.decisionReason
              });
            }
          } else {
            if (isTruthyFlag(row.screeningRejectionSent)) {
              this.log(row.id, "Skipping Candidate: Screening Rejection Sent flag is already TRUE.", "system");
              continue;
            }

            row.currentNode = "node-reject-email";
            this.markHistory(row, "node-reject-email");
            const sent = await this.sendEmail(row, "rejection", {
              subject: roleConfig.templates.rejectionSubject.replace("{{role}}", roleConfig.name)
            });
            if (sent) {
              this.log(row.id, "Rejection Email Sent", "fail");
            }
            await this.persistRow(row, {
              status: STATUS.REJECTED,
              screeningRejectionSent: sent ? "TRUE" : row.screeningRejectionSent,
              role: roleConfig.name,
              score: row.aiScore,
              decisionReason: row.decisionReason,
              notes: sent ? row.decisionReason : `Rejected; email failed or skipped. ${row.decisionReason}`
            });
          }
          continue;
        }

        if (status === STATUS.HIRED) {
          if (isTruthyFlag(row.hiringEmailSent)) {
            this.log(row.id, "Skipping Candidate: Hiring Email Sent is already TRUE.", "system");
            continue;
          }
          row.currentNode = "node-portfolio-req";
          this.markHistory(row, "node-portfolio-req");
          const sent = await this.sendEmail(row, "hired");
          if (sent) {
            this.log(row.id, "Hiring Email Sent.", "success");
            await this.persistRow(row, {
              status: STATUS.COMPLETED,
              hiringEmailSent: "TRUE",
              notes: "Hiring email sent; workflow completed."
            });
          }
          continue;
        }

        if (status === STATUS.UNHIRED) {
          if (isTruthyFlag(row.interviewRejectionSent)) {
            this.log(row.id, "Skipping Candidate: Interview Rejection Sent is already TRUE.", "system");
            continue;
          }
          row.currentNode = "node-reject-email";
          this.markHistory(row, "node-reject-email");
          const sent = await this.sendEmail(row, "interview-rejection");
          if (sent) {
            this.log(row.id, "Interview Failure Email Sent.", "fail");
            await this.persistRow(row, {
              status: STATUS.COMPLETED,
              interviewRejectionSent: "TRUE",
              notes: "Interview rejection email sent; workflow completed."
            });
          }
          continue;
        }

        this.log(row.id, `Skipping Candidate: status "${status}" does not require an automatic action.`, "system");
      } catch (error) {
        this.stats.errors += 1;
        this.log(row.id, `Error Details: ${error.message}`, "fail");
      } finally {
        row.currentNode = null;
      }
    }

    this.activeRowIndex = -1;
    this.activeNodeIndex = -1;
    this.isProcessingWorkflow = false;
    this.recomputeStats();
    this.log("System", "Workflow Finished", "success");
    if (this.onStateChangeCallback) this.onStateChangeCallback();
    return false;
  }

  // NODE BY NODE STEP RUNNER
  step() {
    if (this.activeRowIndex === -1) {
      let skippedExisting = 0;
      const pendingIndex = this.rows.findIndex(r => {
        if (isNewCandidateStatus(r?.status)) return true;
        skippedExisting += 1;
        return false;
      });
      if (pendingIndex === -1) {
        this.log("System", skippedExisting
          ? `No new candidates found. Skipped ${skippedExisting} row(s) with existing Status values.`
          : "No new candidates found. Awaiting inputs.", "success");
        this.activeNodeIndex = -1;
        if (this.onStateChangeCallback) this.onStateChangeCallback();
        return false;
      }
      this.activeRowIndex = pendingIndex;
      this.activeNodeIndex = 0; // "node-start"
      
      const row = this.rows[pendingIndex];
      if (skippedExisting > 0) {
        this.log("System", `Skipped ${skippedExisting} row(s) with existing Status values before the next new candidate.`, "system");
      }
      row.status = "AI Screening";
      row.currentNode = "node-start";
      row.history.push("node-start");
      this.notifyStatusUpdate(row, { status: row.status });

      this.log(row.id, `=== SCREENING ROW: ${row.id} (${(row.name || '').trim()}) ===`, "process");
      this.log(row.id, `Step 1: Process scheduled trigger loaded. Status set to "AI Screening".`, "process");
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
      } else if (this.shortlistAction === "coding_assignment") {
        nextNode = "node-assignment-email";
        nextNodeIndex = WORKFLOW_NODES.indexOf("node-assignment-email");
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
        this.notifyStatusUpdate(row, { status: row.status });
        this.log(row.id, `AI Scorer: Candidate qualified and marked as "Approved". No email sent automatically.`, "success");
        break;

      case "node-assignment-email":
        if (this.sendEmail(row, "assignment")) {
          this.log(row.id, `Email: Sent coding assignment project files.`, "success");
          row.status = "Assignment Sent";
          this.notifyStatusUpdate(row, { status: row.status });
        }
        break;

      case "node-reject-email":
        if (this.sendEmail(row, "rejection")) {
          this.log(row.id, `Email: Sent polite rejection email explanation.`, "fail");
          row.status = "Rejected";
          this.notifyStatusUpdate(row, { status: row.status });
        }
        break;

      case "node-merge":
        this.log(row.id, `Merge: Paths consolidated. Awaiting spreadsheet updates.`, "process");
        break;

      case "node-update-status":
        row.processedDate = new Date().toISOString().split('T')[0];
        this.notifyStatusUpdate(row, {
          status: row.status,
          processedDate: row.processedDate
        });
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
  async sendEmail(row, type, options = {}) {
    if (options.blockByStatus && !options.force && hasEmailLockedStatus(row?.status, type)) {
      this.log(row.id, `Email: Skipped ${type} email because current Status is "${row.status}". Use the Admin Dashboard resend action to send manually.`, "system");
      return false;
    }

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
      subject = options.subject || `Interview Invitation: Candidate Screening Shortlist - ${row.cleanedName || row.name}`;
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
    } else if (type === "hired") {
      subject = options.subject || `Welcome to Dibiz - Application Selected`;
      body = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #10b981; margin-top: 0; font-size: 18px;">Congratulations</h2>
          <p>Dear ${escapeHtml(row.cleanedName || (row.name || '').trim() || "Candidate")},</p>
          <p>We are pleased to inform you that you have been selected for the ${escapeHtml(row.position || row.role || "role")} at Dibiz.</p>
          <p>Our HR team will contact you with the next steps and onboarding details.</p>
          <p>Warm regards,<br><strong>Dibiz Hiring Team</strong></p>
        </div>
      `;
      text = `Dear ${row.cleanedName || row.name || "Candidate"},\n\nCongratulations. You have been selected for the ${row.position || row.role || "role"} at Dibiz.\n\nOur HR team will contact you with next steps.\n\nRegards,\nDibiz Hiring Team`;
    } else if (type === "interview-rejection") {
      subject = options.subject || `Recruitment Update: Interview Result`;
      body = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #ef4444; margin-top: 0; font-size: 18px;">Interview Update</h2>
          <p>Dear ${escapeHtml(row.cleanedName || (row.name || '').trim() || "Candidate")},</p>
          <p>Thank you for completing the assignment and interview process with Dibiz.</p>
          <p>After reviewing the interview outcome, we will not be moving forward with your application at this stage.</p>
          <p>We appreciate your time and wish you success in your career search.</p>
          <p>Warm regards,<br><strong>Dibiz Hiring Team</strong></p>
        </div>
      `;
      text = `Dear ${row.cleanedName || row.name || "Candidate"},\n\nThank you for completing the assignment and interview process with Dibiz. After reviewing the interview outcome, we will not be moving forward at this stage.\n\nRegards,\nDibiz Hiring Team`;
    } else {
      subject = options.subject || `Recruitment Update: Application Status - ${row.cleanedName || row.name}`;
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

    if (this.onEmailSendCallback) {
      const result = await this.onEmailSendCallback(emailData);
      if (result === false) return false;
    }

    this.sentEmails.push(emailData);

    return true;
  }

  // EXPORT ALL ROWS AS CSV
  exportAsCSV() {
    const sheet = this.getSelectedSheet();
    if (!sheet || sheet.headers.length === 0) return null;
    const csvRows = [sheet.headers.map(escapeCSVValue).join(",")];
    sheet.rows.forEach(row => {
      const cells = getRowCells(row);
      csvRows.push(sheet.headers.map((_, colIndex) => escapeCSVValue(cells[colIndex] ?? "")).join(","));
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
      pending: this.rows.filter(r => isNewCandidateStatus(r.status)).length,
      inProgress: this.rows.filter(r => r.status === "AI Screening").length,
      conversionRate: validProcessed > 0 ? Math.round((this.stats.processed / validProcessed) * 100) : 0,
      emailsSent: this.sentEmails.length
    };
  }
}
