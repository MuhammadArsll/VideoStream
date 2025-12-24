import http from 'k6/http';
import { check, sleep, group } from 'k6';

// ----------------------------------------------------
// CONFIGURATION
// ----------------------------------------------------
export const options = {
    // Define traffic stages
    stages: [
        { duration: '30s', target: 20 }, // Ramp up to 20 users
        { duration: '1m', target: 20 },  // Stay at 20 users
        { duration: '30s', target: 0 },  // Ramp down
    ],
    // Thresholds: Fail test if these aren't met
    thresholds: {
        http_req_duration: ['p(95)<500'], // 95% of requests must complete below 500ms
        http_req_failed: ['rate<0.01'],   // Error rate must be < 1%
    },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8000';

// ----------------------------------------------------
// TEST SCENARIO
// ----------------------------------------------------
export default function () {
    const email = `testuser_${__VU}@example.com`;
    const password = 'password123';

    // 1. SIGNUP (Try to register, ignore if already exists)
    // We do this to ensure the user exists for the login step.
    http.post(`${BASE_URL}/api/auth/signup`, JSON.stringify({
        email: email,
        password: password
    }), {
        headers: { 'Content-Type': 'application/json' },
    });

    // 2. LOGIN (Get Token)
    let authToken = '';
    group('Login', function () {
        const loginRes = http.post(`${BASE_URL}/api/auth/login`, JSON.stringify({
            email: email,
            password: password
        }), {
            headers: { 'Content-Type': 'application/json' },
        });

        // Check if login was successful
        const success = check(loginRes, {
            'login status is 200': (r) => r.status === 200,
            'has token': (r) => r.json('token') !== undefined,
        });

        if (success) {
            authToken = loginRes.json('token');
        }
    });

    // If login failed, we can't do anything else
    if (!authToken) {
        sleep(1);
        return; // Exit iteration
    }

    const params = {
        headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json',
        },
    };

    // 3. MAIN ACTIONS (Authenticated)
    group('Core Actions', function () {
        // A. Fetch All Videos
        const videosRes = http.get(`${BASE_URL}/api/videos/all`, params);
        check(videosRes, {
            'get videos status is 200': (r) => r.status === 200,
        });

        sleep(1);

        // B. Check Storage Quota
        const quotaRes = http.get(`${BASE_URL}/api/storage/quota`, params);
        check(quotaRes, {
            'get quota status is 200': (r) => r.status === 200,
        });

        sleep(1);
    });
}
