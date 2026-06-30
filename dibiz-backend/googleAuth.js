const { google } = require('googleapis');
const { GoogleAuth } = google.auth;

const GOOGLE_SHEETS_SCOPES = [
    'https://www.googleapis.com/auth/spreadsheets'
];

function createGoogleAuthError(message, code, status = 500, details = {}) {
    const error = new Error(message);
    error.appCode = code;
    error.httpStatus = status;
    Object.assign(error, details);
    return error;
}

function parseGoogleServiceAccount() {
    const rawCredentials = process.env.GOOGLE_SERVICE_ACCOUNT;

    if (!rawCredentials || !rawCredentials.trim()) {
        throw createGoogleAuthError(
            'GOOGLE_SERVICE_ACCOUNT environment variable is missing.',
            'GOOGLE_SERVICE_ACCOUNT_MISSING',
            500
        );
    }

    let credentials;
    try {
        credentials = JSON.parse(rawCredentials);
    } catch (error) {
        throw createGoogleAuthError(
            'GOOGLE_SERVICE_ACCOUNT contains invalid JSON.',
            'GOOGLE_SERVICE_ACCOUNT_INVALID_JSON',
            500,
            { details: error.message }
        );
    }

    if (!credentials || typeof credentials !== 'object' || Array.isArray(credentials)) {
        throw createGoogleAuthError(
            'GOOGLE_SERVICE_ACCOUNT must be a JSON object.',
            'GOOGLE_SERVICE_ACCOUNT_INVALID',
            500
        );
    }

    const requiredFields = ['client_email', 'private_key'];
    const missingFields = requiredFields.filter(field => !credentials[field]);
    if (missingFields.length) {
        throw createGoogleAuthError(
            `GOOGLE_SERVICE_ACCOUNT is missing required field(s): ${missingFields.join(', ')}.`,
            'GOOGLE_SERVICE_ACCOUNT_INVALID',
            500
        );
    }

    return {
        ...credentials,
        private_key: String(credentials.private_key).replace(/\\n/g, '\n')
    };
}

function createGoogleSheetsAuth() {
    const credentials = parseGoogleServiceAccount();

    const auth = new GoogleAuth({
        credentials,
        scopes: GOOGLE_SHEETS_SCOPES
    });

    return { auth, credentials };
}

async function createGoogleSheetsClient() {
    try {
        const { auth, credentials } = createGoogleSheetsAuth();
        const client = await auth.getClient();
        await client.getAccessToken();

        return {
            sheetsApi: google.sheets({ version: 'v4', auth: client }),
            auth,
            credentials
        };
    } catch (error) {
        if (error.appCode) {
            throw error;
        }

        throw createGoogleAuthError(
            'Google authentication failed.',
            'GOOGLE_AUTH_FAILED',
            500,
            { details: error.message }
        );
    }
}

module.exports = {
    GOOGLE_SHEETS_SCOPES,
    createGoogleAuthError,
    createGoogleSheetsAuth,
    createGoogleSheetsClient,
    parseGoogleServiceAccount
};
