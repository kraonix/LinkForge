import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const urlCreationTrend = new Trend('url_creation_duration');
const redirectTrend = new Trend('url_redirect_duration');

export const options = {
  stages: [
    { duration: '30s', target: 50 },  // Ramp-up to 50 users over 30s
    { duration: '1m', target: 50 },   // Stay at 50 users for 1 minute
    { duration: '30s', target: 100 }, // Ramp-up to 100 users over 30s
    { duration: '1m', target: 100 },  // Stay at 100 users for 1 minute
    { duration: '30s', target: 0 },   // Ramp-down to 0 users
  ],
  thresholds: {
    // 99% of requests must complete below 1.5s
    http_req_duration: ['p(99)<1500'], 
    // Error rate should be less than 1%
    errors: ['rate<0.01'], 
  },
};

const API_BASE_URL = 'http://localhost:8080/api/v1';
const REDIRECT_BASE_URL = 'http://localhost:8081';

export function setup() {
  // Register a test user
  const email = `loadtest_${Math.random().toString(36).substring(7)}@example.com`;
  const password = 'password123';
  
  const registerRes = http.post(`${API_BASE_URL}/register`, JSON.stringify({ email, password }), {
    headers: { 'Content-Type': 'application/json' },
  });
  
  check(registerRes, {
    'registered successfully': (r) => r.status === 201 || r.status === 200,
  });

  // Login to get token
  const loginRes = http.post(`${API_BASE_URL}/login`, JSON.stringify({ email, password }), {
    headers: { 'Content-Type': 'application/json' },
  });
  
  let token = '';
  if (loginRes.status === 200) {
    const body = loginRes.json();
    token = body.token;
  }
  
  return { token: token };
}

export default function (data) {
  // 1. Create a Short URL
  const originalUrl = `https://example.com/item/${Math.floor(Math.random() * 100000)}`;
  
  const createStart = new Date().getTime();
  const createRes = http.post(`${API_BASE_URL}/urls`, JSON.stringify({ original_url: originalUrl }), {
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${data.token}`
    },
  });
  const createEnd = new Date().getTime();
  urlCreationTrend.add(createEnd - createStart);
  
  const createSuccess = check(createRes, {
    'url created successfully': (r) => r.status === 201,
  });
  
  errorRate.add(!createSuccess);
  
  if (createSuccess) {
    const hash = createRes.json().hash;
    
    // Simulate thinking time
    sleep(1);
    
    // 2. Test the Redirect (Hits Cache/DB)
    const redirectStart = new Date().getTime();
    const redirectRes = http.get(`${REDIRECT_BASE_URL}/${hash}`, {
      redirects: 0 // We don't want k6 to automatically follow the 302 redirect
    });
    const redirectEnd = new Date().getTime();
    redirectTrend.add(redirectEnd - redirectStart);
    
    const redirectSuccess = check(redirectRes, {
        'redirect successful (302)': (r) => r.status === 302,
        'has location header': (r) => r.headers['Location'] === originalUrl,
    });
    
    errorRate.add(!redirectSuccess);
  }
  
  // Wait before next iteration
  sleep(Math.random() * 2);
}
