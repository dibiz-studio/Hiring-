const express = require('express');
const { google } = require('googleapis');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const app = express();

app.use(express.json());

app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
        return res.status(400).json({
            success: false,
            error: 'Invalid JSON request body.',
            code: 'INVALID_JSON_BODY'
        });
    }

    next(error);
});

// CORS middleware
app.use((req, res, next) => {
    const allowedOrigin = process.env.ALLOWED_ORIGIN || '*';
    res.header('Access-Control-Allow-Origin', allowedOrigin);
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

const googleScopes = [
    'https://www.googleapis.com/auth/spreadsheets'
];

function getEmailConfig() {
    const mode = String(process.env.EMAIL_MODE || 'mock').trim().toLowerCase();
    const user = process.env.SMTP_USER || process.env.EMAIL_USER || process.env.SENDER_EMAIL || '';
    const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS || process.env.SMTP_PASSWORD || '';
    const host = process.env.SMTP_HOST || '';
    const port = Number(process.env.SMTP_PORT || 587);

    return {
        mode,
        host,
        port,
        secure: String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || port === 465,
        user,
        pass,
        from: process.env.SMTP_FROM || process.env.SENDER_EMAIL || user
    };
}

function maskSecret(value) {
    if (!value) return null;
    return `${value.slice(0, 6)}...${value.slice(-4)}`;
}

function isEmailConfigReady(config) {
    return config.mode === 'mock' || !getMissingEmailConfig(config).length;
}

function getMissingEmailConfig(config) {
    if (config.mode === 'mock') return [];

    const missing = [];
    if (config.mode !== 'smtp') missing.push('EMAIL_MODE');
    if (!config.host) missing.push('SMTP_HOST');
    if (!config.user) missing.push('SMTP_USER');
    if (!config.pass) missing.push('SMTP_PASS');
    if (!isValidEmailAddress(config.from)) missing.push('SMTP_FROM');
    return missing;
}

function validateEmailStartupConfig() {
    const config = getEmailConfig();
    const missing = getMissingEmailConfig(config);
    if (!['mock', 'smtp'].includes(config.mode)) {
        console.error(`[email] Invalid EMAIL_MODE "${config.mode}". Use "mock" or "smtp".`);
        return { ok: false, missing: ['EMAIL_MODE'] };
    }

    if (config.mode === 'mock') {
        console.warn('[email] EMAIL_MODE=mock. Emails will be logged and marked successful, but no SMTP message will be sent.');
        return { ok: true, missing: [] };
    }

    if (missing.length) {
        console.error(`[email] SMTP configuration incomplete. Missing: ${missing.join(', ')}.`);
        console.error('[email] Add the missing values to dibiz-backend/.env and restart the backend.');
        return { ok: false, missing };
    }

    console.log('[email] SMTP configuration loaded:', {
        host: config.host,
        port: config.port,
        secure: config.secure,
        userExists: Boolean(config.user),
        passwordExists: Boolean(config.pass) ? true : false,
        from: config.from
    });

    return { ok: true, missing: [] };
}

function createMockEmailResponse(mailOptions) {
    const messageId = `mock-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    console.warn('[email] MOCK SEND. No email was delivered.', {
        to: mailOptions.to,
        from: mailOptions.from,
        subject: mailOptions.subject,
        htmlLength: mailOptions.html.length,
        messageId
    });

    return {
        messageId,
        accepted: [mailOptions.to],
        rejected: [],
        response: 'EMAIL_MODE=mock'
    };
}

// Validate email config on startup and return status
const _emailStartup = validateEmailStartupConfig();

function enforceEmailStartupConfig() {
    const cfg = getEmailConfig();
    console.log('[email] Startup EMAIL_MODE:', cfg.mode);
    console.log('[email] SMTP host:', cfg.host || '(none)');
    console.log('[email] SMTP port:', cfg.port);
    console.log('[email] SMTP secure:', cfg.secure);
    console.log('[email] SMTP user loaded:', Boolean(cfg.user));
    console.log('[email] SMTP pass loaded:', Boolean(cfg.pass));

    if (cfg.mode === 'smtp') {
        const missing = getMissingEmailConfig(cfg);
        if (missing.length) {
            console.error('[email] Aborting startup: missing SMTP configuration:', missing.join(', '));
            return { ok: false, missing };
        }
    }

    return { ok: true, missing: [] };
}

function resolveGoogleKeyFile() {
    const triedPaths = [];

    if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        const resolvedPath = path.resolve(process.env.GOOGLE_APPLICATION_CREDENTIALS);
        triedPaths.push(resolvedPath);
        if (fs.existsSync(resolvedPath)) {
            return { keyFile: resolvedPath, triedPaths };
        }
    }

    const localKeyFile = path.join(__dirname, 'service-account.json');
    triedPaths.push(localKeyFile);
    return {
        keyFile: fs.existsSync(localKeyFile) ? localKeyFile : null,
        triedPaths
    };
}

// Load or authenticate using a service account JSON key.
let auth;
let googleKeyFile;
let googleCredentials;
let googleAuthError;
let googleCredentialPaths = [];

function initializeGoogleAuth() {
    const resolvedGoogleKey = resolveGoogleKeyFile();
    googleKeyFile = resolvedGoogleKey.keyFile;
    googleCredentialPaths = resolvedGoogleKey.triedPaths;

    if (!googleKeyFile) {
        throw new Error(`Google credentials file not found. Tried: ${googleCredentialPaths.join(', ')}`);
    }

    const keyFileContents = fs.readFileSync(googleKeyFile, 'utf8');
    googleCredentials = JSON.parse(keyFileContents);

    auth = new google.auth.GoogleAuth({
        keyFilename: googleKeyFile,
        scopes: googleScopes
    });
}

try {
    initializeGoogleAuth();
} catch (error) {
    googleAuthError = error;
    console.error('Warning: Google Authentication setup failed.');
    console.error(error);
}

// API Endpoint: Health check
app.get('/api/health', (req, res) => {
    const authStatus = !!auth;
    const emailConfig = getEmailConfig();
    const emailReady = isEmailConfigReady(emailConfig);
    res.status(200).json({
        status: 'healthy',
        googleAuthInitialized: authStatus,
        serviceAvailability: {
            sheets: authStatus ? 'available' : 'unavailable',
            email: emailReady ? 'available' : 'unavailable'
        },
        googleCredentialsPath: googleKeyFile || null,
        googleCredentialPathsTried: googleCredentialPaths,
        googleServiceAccount: googleCredentials?.client_email || null,
        emailConfig: {
            provider: 'nodemailer',
            mode: emailConfig.mode,
            hostExists: Boolean(emailConfig.host),
            port: emailConfig.port,
            secure: emailConfig.secure,
            userExists: Boolean(emailConfig.user),
            passwordExists: Boolean(emailConfig.pass),
            fromExists: Boolean(emailConfig.from),
            fromValid: isValidEmailAddress(emailConfig.from)
        },
        timestamp: new Date().toISOString()
    });
});

function isValidEmailAddress(email) {
    return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(email || '').trim());
}

function isValidHttpUrl(value) {
    try {
        const url = new URL(String(value || '').trim());
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}

function createEmailError(message, code, status = 500, extra = {}) {
    const error = new Error(message);
    error.appCode = code;
    error.httpStatus = status;
    Object.assign(error, extra);
    return error;
}

function logEmailError(error) {
    console.error('[email] Send failed.');
    console.error('[email] Message:', error.message);
    if (error.appCode) console.error('[email] App code:', error.appCode);
    if (error.code) console.error('[email] Code:', error.code);
    if (error.name) console.error('[email] Name:', error.name);
    if (error.statusCode) console.error('[email] Status code:', error.statusCode);
    if (error.response?.status) console.error('[email] HTTP status:', error.response.status);
    if (error.response?.data) console.error('[email] API response:', JSON.stringify(error.response.data, null, 2));
    if (error.providerResponse) console.error('[email] Provider response:', JSON.stringify(error.providerResponse, null, 2));
    if (error.stack) console.error('[email] Stack:', error.stack);
}

// API Endpoint: send email
app.post('/api/send-email', async (req, res) => {
    const { to, subject, body, text, candidateName, assignmentLink } = req.body;
    const recipientEmail = String(to || '').trim().toLowerCase();
    const emailType = String(req.body?.type || '').trim();
    const normalizedAssignmentLink = String(assignmentLink || '').trim();
    const emailConfig = getEmailConfig();

    console.log('[email] Incoming /api/send-email request');
    console.log('[email] Incoming request payload:', {
        to: recipientEmail,
        subject,
        bodyLength: typeof body === 'string' ? body.length : 0,
        hasBody: typeof body === 'string' && body.trim().length > 0,
        hasText: typeof text === 'string' && text.trim().length > 0,
        hasAssignmentLink: Boolean(normalizedAssignmentLink),
        candidateName,
        type: emailType || null,
        id: req.body?.id || null
    });
    console.log('[email] Recipient email:', recipientEmail);
    console.log('[email] Provider config:', {
        provider: 'nodemailer',
        mode: emailConfig.mode,
        host: emailConfig.host,
        port: emailConfig.port,
        secure: emailConfig.secure,
        userExists: Boolean(emailConfig.user),
        user: emailConfig.user,
        passwordExists: Boolean(emailConfig.pass),
        passwordMasked: maskSecret(emailConfig.pass),
        from: emailConfig.from,
    });
    
    if (!recipientEmail || !subject || !body) {
        console.warn('[email] Invalid request body. Required fields: to, subject, body.');
        return res.status(400).json({ 
            success: false,
            error: 'Missing to, subject, or body in request body.', 
            code: 'INVALID_REQUEST_PARAMETERS' 
        });
    }

    if (!isValidEmailAddress(recipientEmail)) {
        console.warn('[email] Invalid recipient email. Skipping email send.', {
            candidateName,
            recipientEmail
        });
        return res.status(400).json({
            success: false,
            error: `Invalid recipient email "${recipientEmail}". Row skipped before email send.`,
            code: 'INVALID_RECIPIENT_EMAIL'
        });
    }

    if (emailType === 'assignment' && !isValidHttpUrl(normalizedAssignmentLink)) {
        console.warn('[email] Assignment email skipped: missing or invalid assignmentLink.', {
            candidateName,
            recipientEmail,
            hasAssignmentLink: Boolean(normalizedAssignmentLink)
        });
        return res.status(400).json({
            success: false,
            error: normalizedAssignmentLink
                ? `Invalid assignmentLink "${normalizedAssignmentLink}".`
                : 'assignmentLink is required for assignment emails.',
            code: 'ASSIGNMENT_LINK_REQUIRED'
        });
    }

    try {
        const missingEmailConfig = getMissingEmailConfig(emailConfig);
        if (missingEmailConfig.length) {
            throw createEmailError(
                `Email is not configured. Add ${missingEmailConfig.join(', ')} to dibiz-backend/.env and restart the backend.`,
                'EMAIL_CONFIG_INCOMPLETE',
                503,
                { missing: missingEmailConfig }
            );
        }

        const mailOptions = {
            from: emailConfig.from,
            to: recipientEmail,
            subject,
            html: body,
            text: typeof text === 'string' && text.trim() ? text : undefined
        };

        console.log('[email] EMAIL DEBUG', {
            candidateName,
            recipientEmail,
            senderEmail: emailConfig.from,
            userId: emailConfig.user,
            smtpHost: emailConfig.host,
            smtpPort: emailConfig.port,
            smtpSecure: emailConfig.secure
        });
        console.log('[email] Mail options summary:', {
            from: mailOptions.from,
            to: mailOptions.to,
            subject: mailOptions.subject,
            htmlLength: mailOptions.html.length
        });

        let response;
        if (emailConfig.mode === 'mock') {
            response = createMockEmailResponse(mailOptions);
        } else {
            const transporter = nodemailer.createTransport({
                host: emailConfig.host,
                port: emailConfig.port,
                secure: emailConfig.secure,
                auth: {
                    user: emailConfig.user,
                    pass: emailConfig.pass
                }
            });

            console.log('[email] Verifying SMTP configuration before send');
            try {
                await transporter.verify();
                console.log('[email] SMTP verified');
            } catch (verifyErr) {
                console.error('[email] SMTP verification failed:', verifyErr && verifyErr.message ? verifyErr.message : verifyErr);
                throw createEmailError('SMTP verification failed before sending email.', 'SMTP_VERIFY_FAILED', 502, { providerResponse: verifyErr });
            }

            console.log('[email] USING NODEMAILER SMTP');
            try {
                response = await transporter.sendMail(mailOptions);
            } catch (sendErr) {
                console.error('[email] Nodemailer sendMail error:', sendErr && sendErr.message ? sendErr.message : sendErr);
                throw sendErr;
            }
        }

        console.log('[email] NODEMAILER RESPONSE', JSON.stringify(response, null, 2));

        const messageId = response.messageId || null;
        if (!messageId) {
            throw createEmailError(
                'Nodemailer did not return a message id. Treating this as a failed send.',
                'NODEMAILER_MESSAGE_ID_MISSING',
                502,
                { providerResponse: response }
            );
        }

        console.log('[email] EMAIL SENT');
        console.log('[email] Message ID:', messageId);
        console.log('[email] Response:', JSON.stringify(response.data || response, null, 2));
        console.log('[email] Accepted:', [recipientEmail]);
        console.log('[email] Rejected:', []);

        res.status(200).json({
            success: true,
            status: 'success',
            provider: 'nodemailer',
            mode: emailConfig.mode,
            messageId,
            accepted: response.accepted || [recipientEmail],
            rejected: response.rejected || []
        });
    } catch (error) {
        logEmailError(error);
        res.status(error.httpStatus || 500).json({
            success: false,
            error: error.message || 'Failed to send email via Nodemailer.',
            code: error.appCode || 'NODEMAILER_SEND_ERROR',
            missing: error.missing || undefined,
            smtpCode: error.code || null,
            smtpCommand: error.command || null,
            smtpResponse: error.response || error.responseCode || error.providerResponse || null
        });
    }
});

const headerMap = {
    "id": "id",
    "candidate name": "name",
    "lead name": "name",
    "designer name": "name",
    "what's your full name?": "name",
    "email address": "email",
    "email": "email",
    "applied position": "position",
    "which creative hat do you wear best?": "position",
    "expected salary": "salary",
    "expected lpa / stipend": "salary",
    "salary": "salary",
    "current location": "location",
    "location": "location",
    "where do you live?": "location",
    "office willing": "office",
    "office willing? (y/n)": "office",
    "office": "office",
    "this role requires working from our malad west, mumbai office. are you comfortable with an in-office position?": "office",
    "status": "status",
    "processed date": "processedDate",
    "phone number": "phone",
    "phone": "phone",
    "mobile": "phone",
    "contact number": "phone",
    "campaign source": "source",
    "company size": "size",
    "score": "score",
    "portfolio url": "portfolio",
    "resume url": "resume",
    "resume link": "resume",
    "resume": "resume",
    "design experience": "experience",
    "tools used": "tools",
    "full name": "name",
    "your name": "name",
    "name": "name",
    "position applied": "position",
    "job title": "position",
    "title": "position",
    "preferred role": "position",
    "application for": "position",
    // Common timestamp / submission columns
    "timestamp": "submittedAt",
    "submitted at": "submittedAt",
    "submission time": "submittedAt",
    "submission date": "submittedAt",
    "date": "submittedAt",
    "time": "submittedAt",
    "created at": "submittedAt",
    "form timestamp": "submittedAt",
    "submitted timestamp": "submittedAt",
    // Role / position synonyms
    "role": "position",
    "position": "position",
};

function extractSpreadsheetId(url) {
    const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    return match ? match[1] : null;
}

function normalizeHeader(header) {
    return String(header || '')
        .trim()
        .toLowerCase()
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/\s+/g, ' ');
}

function quoteSheetName(sheetName) {
    return `'${String(sheetName).replace(/'/g, "''")}'`;
}

const requiredWorkflowColumns = [
    'Status',
    'Candidate ID',
    'Last Updated',
    'Assignment Sent',
    'Screening Rejection Sent',
    'Hiring Email Sent',
    'Interview Rejection Sent',
    'Notes',
    'Role'
];

function getColLetter(index) {
    let temp = index;
    let letter = '';
    while (temp >= 0) {
        letter = String.fromCharCode((temp % 26) + 65) + letter;
        temp = Math.floor(temp / 26) - 1;
    }
    return letter;
}

async function ensureWorkflowColumns(sheetsApi, spreadsheetId, sheetName, headers) {
    const normalizedHeaders = headers.map(header => normalizeHeader(header));
    const nextHeaders = [...headers];
    let changed = false;

    requiredWorkflowColumns.forEach(columnName => {
        if (!normalizedHeaders.includes(normalizeHeader(columnName))) {
            nextHeaders.push(columnName);
            normalizedHeaders.push(normalizeHeader(columnName));
            changed = true;
        }
    });

    if (!changed) return { headers: nextHeaders, changed: false };

    await sheetsApi.spreadsheets.values.update({
        spreadsheetId,
        range: `${quoteSheetName(sheetName)}!A1:${getColLetter(nextHeaders.length - 1)}1`,
        valueInputOption: 'USER_ENTERED',
        requestBody: {
            values: [nextHeaders]
        }
    });

    console.log(`[sheets] Added missing workflow columns to "${sheetName}":`, nextHeaders);
    return { headers: nextHeaders, changed: true };
}

// API Endpoint: get sheet data
app.get('/api/get-sheet', async (req, res) => {
    const { url } = req.query;

    if (!url) {
        return res.status(400).json({ 
            error: 'Missing spreadsheet url parameter.', 
            code: 'MISSING_URL_PARAM' 
        });
    }

    const spreadsheetId = extractSpreadsheetId(url);
    if (!spreadsheetId) {
        return res.status(400).json({ 
            error: 'Invalid Google Spreadsheet URL format.', 
            code: 'INVALID_URL_FORMAT' 
        });
    }

    try {
        if (!auth) {
            try {
                initializeGoogleAuth();
            } catch (innerError) {
                googleAuthError = innerError;
                console.error('Google Auth initialization retry failed.', innerError);
                return res.status(500).json({
                    error: googleAuthError.message,
                    code: 'GOOGLE_AUTH_NOT_INITIALIZED',
                    credentialPathsTried: googleCredentialPaths
                });
            }
        }

        const sheetsApi = google.sheets({ version: 'v4', auth });

        // Fetch spreadsheet metadata to discover all worksheets
        const metadata = await sheetsApi.spreadsheets.get({ spreadsheetId });
        const sheetEntries = (metadata.data.sheets || []).map(s => s.properties?.title).filter(Boolean);

        console.log('[sheets] Spreadsheet ID:', spreadsheetId);
        console.log('[sheets] Worksheets found:', sheetEntries);

        const sheets = [];

        for (let i = 0; i < sheetEntries.length; i++) {
            const title = sheetEntries[i];
            try {
                const resp = await sheetsApi.spreadsheets.values.get({
                    spreadsheetId,
                    range: `${quoteSheetName(title)}!A:ZZZ`,
                    valueRenderOption: 'FORMATTED_VALUE',
                    dateTimeRenderOption: 'FORMATTED_STRING'
                });

                const values = resp.data.values || [];
                const headerRow = values[0] || [];
                const dataRows = values.slice(1);
                const initialMaxColumns = Math.max(
                    headerRow.length,
                    ...dataRows.map(row => Array.isArray(row) ? row.length : 0)
                );

                const initialHeaders = Array.from({ length: initialMaxColumns }, (_, colIndex) => {
                    const value = headerRow[colIndex];
                    return value === undefined || value === null ? '' : String(value);
                });
                const ensured = await ensureWorkflowColumns(sheetsApi, spreadsheetId, title, initialHeaders);
                const headers = ensured.headers;
                const maxColumns = headers.length;
                const rows = dataRows.map((row, rowIndex) => ({
                    rowNumber: rowIndex + 2,
                    values: Array.from({ length: maxColumns }, (_, colIndex) => {
                        const value = Array.isArray(row) ? row[colIndex] : undefined;
                        return value === undefined || value === null ? '' : String(value);
                    })
                }));

                console.log(`[sheets] Worksheet "${title}" columns:`, headers);
                sheets.push({ name: title, headers, rows });
            } catch (sheetErr) {
                console.error(`[sheets] Failed to fetch values for sheet "${title}":`, sheetErr && sheetErr.message ? sheetErr.message : sheetErr);
                sheets.push({ name: title, headers: [], rows: [], error: sheetErr && sheetErr.message ? sheetErr.message : 'Failed to fetch sheet values.' });
            }
        }

        res.json({
            sheetNames: sheetEntries,
            selectedSheetName: sheetEntries[0] || '',
            sheets
        });
    } catch (error) {
        const status = error.code === 403 || error.code === 404 ? error.code : 502;
        console.error('Failed to fetch from Google Sheets API:', error.message);
        res.status(status).json({
            error: 'Failed to fetch live Google Sheet data.',
            code: 'GOOGLE_SHEETS_FETCH_ERROR',
            details: error.message
        });
    }
});

// API Endpoint: update sheet row status and tracking fields
app.post('/api/update-sheet-row', async (req, res) => {
    const { url, sheetName, rowNumber, updates } = req.body;
    const sheetRowNumber = Number(rowNumber);
    if (!url || !sheetName || !Number.isInteger(sheetRowNumber) || sheetRowNumber < 2 || !updates || typeof updates !== 'object' || Array.isArray(updates) || Object.keys(updates).length === 0) {
        return res.status(400).json({ error: 'Missing required parameters: url, sheetName, rowNumber, or updates. rowNumber must be a Google Sheet data row number (2 or greater).' });
    }
    const spreadsheetId = extractSpreadsheetId(url);
    if (!spreadsheetId) {
        return res.status(400).json({ error: 'Invalid Google Spreadsheet URL format.' });
    }

    try {
        if (!auth) {
            try {
                initializeGoogleAuth();
            } catch (innerError) {
                googleAuthError = innerError;
                console.error('Google Auth initialization retry failed.', innerError);
                return res.status(500).json({
                    error: googleAuthError.message,
                    code: 'GOOGLE_AUTH_NOT_INITIALIZED'
                });
            }
        }

        const sheetsApi = google.sheets({ version: 'v4', auth });

        // 1. Fetch current values to locate the candidate row and headers
        const resp = await sheetsApi.spreadsheets.values.get({
            spreadsheetId,
            range: `${quoteSheetName(sheetName)}!A:ZZZ`,
            valueRenderOption: 'FORMATTED_VALUE'
        });

        const values = resp.data.values || [];
        if (values.length === 0) {
            return res.status(404).json({ error: 'Sheet is empty or has no header row.' });
        }

        const headers = values[0].map(h => String(h || '').trim());
        const rowIndex = sheetRowNumber - 2;
        const dataRows = values.slice(1);
        const existingRow = dataRows[rowIndex] || [];

        // Map updates to column headers. If header does not exist, we will append it.
        const headerUpdates = [];
        const cellUpdates = [];

        const getOrCreateColumn = (columnName) => {
            let colIndex = headers.findIndex(h => h.toLowerCase() === columnName.toLowerCase());
            if (colIndex === -1) {
                headers.push(columnName);
                colIndex = headers.length - 1;
                headerUpdates.push({ colIndex, val: columnName });
            }
            return colIndex;
        };

        const updateMapping = {
            status: 'Status',
            processedDate: 'Processed Date',
            assignmentLink: 'Assignment Link',
            assignmentSentDate: 'Assignment Sent Date',
            assignmentSent: 'Assignment Sent',
            screeningRejectionSent: 'Screening Rejection Sent',
            hiringEmailSent: 'Hiring Email Sent',
            interviewRejectionSent: 'Interview Rejection Sent',
            lastUpdated: 'Last Updated',
            notes: 'Notes',
            role: 'Role',
            sentBy: 'Sent By',
            emailSent: 'Email Sent',
            assignmentEmailSent: 'Assignment Email Sent',
            hiredEmailSent: 'Hiring Email Sent',
            interviewRejectionEmailSent: 'Interview Rejection Email Sent',
            processCompleted: 'Process Completed',
            score: 'Score',
            decisionReason: 'Decision Reason'
        };

        for (const [key, val] of Object.entries(updates)) {
            if (val === undefined || val === null) continue;
            const columnName = updateMapping[key] || key;
            const colIndex = getOrCreateColumn(columnName);
            cellUpdates.push({ colIndex, val: String(val) });
        }

        const dataToUpdate = [];

        const getColLetter = (index) => {
            let temp = index;
            let letter = '';
            while (temp >= 0) {
                letter = String.fromCharCode((temp % 26) + 65) + letter;
                temp = Math.floor(temp / 26) - 1;
            }
            return letter;
        };

        // If we added headers, update the header row (row 1)
        if (headerUpdates.length > 0) {
            dataToUpdate.push({
                range: `${quoteSheetName(sheetName)}!A1:${getColLetter(headers.length - 1)}1`,
                values: [headers]
            });
        }

        // Update the cell values on the specific candidate row
        const rowData = [...existingRow];
        cellUpdates.forEach(({ colIndex, val }) => {
            while (rowData.length <= colIndex) {
                rowData.push('');
            }
            rowData[colIndex] = val;
        });

        dataToUpdate.push({
            range: `${quoteSheetName(sheetName)}!A${sheetRowNumber}:${getColLetter(rowData.length - 1)}${sheetRowNumber}`,
            values: [rowData]
        });

        // Execute batchUpdate values
        await sheetsApi.spreadsheets.values.batchUpdate({
            spreadsheetId,
            requestBody: {
                valueInputOption: 'USER_ENTERED',
                data: dataToUpdate
            }
        });

        res.json({ success: true, rowNumber: sheetRowNumber, message: `Successfully updated row ${sheetRowNumber}.` });
    } catch (error) {
        console.error('Failed to update Google Sheet row:', error.message);
        res.status(502).json({
            error: 'Failed to update Google Sheet row.',
            details: error.message
        });
    }
});


// Production Static Serving
if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(__dirname, '../dist');
    app.use(express.static(distPath));
    
    app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api')) {
            return next();
        }
        res.sendFile(path.join(distPath, 'index.html'));
    });
}

const PORT = process.env.PORT || 5000;

if (require.main === module) {
    const _enforce = enforceEmailStartupConfig();
    if (!_enforce.ok) {
        console.error('[email] Server startup aborted due to missing email configuration. See errors above.');
        process.exit(1);
    }

    // Try to start server on preferred port, but fall back automatically if port is in use.
    const desiredPort = Number(process.env.PORT) || 5000;
    const MAX_PORT_ATTEMPTS = 10;

    async function startServer() {
        for (let i = 0; i < MAX_PORT_ATTEMPTS; i++) {
            const tryPort = desiredPort + i;
            try {
                const server = await new Promise((resolve, reject) => {
                    const s = app.listen(tryPort, () => resolve(s));
                    s.on('error', reject);
                });

                console.log(`Backend server is running on port ${tryPort}`);

                server.on('error', (err) => {
                    console.error('[server] Runtime server error:', err);
                    process.exit(1);
                });

                return;
            } catch (err) {
                if (err && err.code === 'EADDRINUSE') {
                    console.warn(`[server] Port ${tryPort} already in use, trying next port...`);
                    continue;
                }
                console.error('[server] Failed to start server:', err);
                process.exit(1);
            }
        }

        console.error(`[server] Could not bind to any port in range ${desiredPort}-${desiredPort + MAX_PORT_ATTEMPTS - 1}`);
        process.exit(1);
    }

    startServer();
}

module.exports = app;
