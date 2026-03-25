import axios from 'axios';

async function test() {
  try {
    // Need to get a valid token. Or just hit it and see if we get 401 or 400.
    // If authGuard is before the controller, we will get 401. 
    // Wait, the user is logged in the frontend.
    // Let's create a login request to get a token first.
    
    // Login to get token
    const loginRes = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'admin@system.com', // guess email or just standard admin
      password: 'password123'
    }).catch(e => null);
    
    let token = '';
    if (loginRes && loginRes.data && loginRes.data.token) {
      token = loginRes.data.token;
    } else {
      // Let's try standard admin credentials
      const loginRes2 = await axios.post('http://localhost:5000/api/v1/auth/login', {
        email: 'tuan@system.com', 
        password: 'password'
      }).catch(e => null);
      if (loginRes2?.data?.token) token = loginRes2.data.token;
    }

    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    const res = await axios.get('http://localhost:5000/api/v1/meeting-reports/history', {
      params: {
        dateFrom: "2026-02-28",
        dateTo: "2026-03-30",
        roomId: "",
        departmentId: "",
        organizerId: "",
        meetingType: "",
        fromDate: "2026-02-28",
        toDate: "2026-03-30",
        page: "1",
        pageSize: "10"
      },
      headers
    });
    console.log("SUCCESS:", res.data);
  } catch (err) {
    console.log("ERROR STATUS:", err.response?.status);
    console.log("ERROR DATA:", err.response?.data);
  }
}

test();
