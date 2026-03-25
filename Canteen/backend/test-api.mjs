async function test() {
  try {
    const loginRes = await fetch('http://localhost:5000/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@system.com', password: 'password123' })
    });
    
    let token = '';
    const loginData = await loginRes.json();
    if (loginData?.token) {
      token = loginData.token;
    } else {
      const loginRes2 = await fetch('http://localhost:5000/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'tuan@system.com', password: 'password' })
      });
      const loginData2 = await loginRes2.json();
      if (loginData2?.token) token = loginData2.token;
    }

    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    const url = 'http://localhost:5000/api/v1/meeting-reports/history?dateFrom=2026-02-28&dateTo=2026-03-30&roomId=&departmentId=&organizerId=&meetingType=&fromDate=2026-02-28&toDate=2026-03-30&page=1&pageSize=10';
    
    const res = await fetch(url, { headers });
    const data = await res.json();
    console.log("STATUS:", res.status);
    console.log("RESPONSE:", JSON.stringify(data, null, 2));
  } catch (err) {
    console.log("ERROR EXECUTING FETCH:", err.message);
  }
}

test();
