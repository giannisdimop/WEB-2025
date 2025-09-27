// function to check if the user is logged in by looking for the token in localStorage
function isLoggedIn() {
  const token = localStorage.getItem('token');
  return token ? true : false;
}

window.addEventListener('load', updateUIBasedOnLoginStatus); 

// Function to manage UI elements based on login status
function updateUIBasedOnLoginStatus() {
  if (isLoggedIn()) {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('logoutButton').style.display = 'inline';
  } else {
    document.getElementById('loginSection').style.display = 'block';
    document.getElementById('logoutButton').style.display = 'none';
  }
  initAnnouncementsSection();
}

function initAnnouncementsSection() {
  const filterSelect = document.getElementById('announcementTimeFilter');
  const announcementsList = document.getElementById('announcementsList');
  const modal = document.getElementById('announcementViewModal');
  const closeModalBtn = document.getElementById('announcementViewCloseBtn');
  const modalTitle = document.getElementById('announcementModalTitle');
  const modalDate = document.getElementById('announcementModalDate');
  const modalText = document.getElementById('announcementModalText');

  if (!filterSelect || !announcementsList || !modal || !closeModalBtn) {
    console.warn('Announcements section or modal not found in DOM.');
    return;
  }

  filterSelect.addEventListener('change', () => {
    fetchAnnouncements(filterSelect.value);
  });

  closeModalBtn.addEventListener('click', () => {
    modal.style.display = 'none';
  });

  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  });

  fetchAnnouncements('all');

  // Return the announcements
  async function fetchAnnouncements(timeFilter) {
    try {
      const url = new URL('http://localhost:5000/public/announcements');
      const now = new Date();
      let fromDate = null;

      switch (timeFilter) {
        case 'today':
          fromDate = new Date();
          fromDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          fromDate = new Date();
          fromDate.setDate(fromDate.getDate() - 7);
          break;
        case 'month':
          fromDate = new Date();
          fromDate.setMonth(fromDate.getMonth() - 1);
          break;
        case 'year':
          fromDate = new Date();
          fromDate.setFullYear(fromDate.getFullYear() - 1);
          break;
      }

      if (fromDate) {
        url.searchParams.set('from', fromDate.toISOString());
      }

      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to load announcements');
      const announcements = await res.json();

      announcementsList.innerHTML = '';

      if (announcements.length === 0) {
        announcementsList.innerHTML = '<li>No announcements found.</li>';
        return;
      }
      console.log("This is the announcements: ", announcements);
      
      announcements.forEach(item => {
        const li = document.createElement('li');
        li.classList.add('announcement-item');
        li.style.cursor = 'pointer';
        li.innerHTML = `
          <strong>${item.title}</strong> <span style="color: #888;">(${new Date(item.created_at).toLocaleDateString()})</span>
        `;

        li.addEventListener('click', () => {
          modalTitle.textContent = item.title;
          modalDate.textContent = new Date(item.created_at).toLocaleDateString();
          modalText.innerHTML = item.text.replace(/\n/g, '<br>'); // regex
          modal.style.display = 'block';
        });

        announcementsList.appendChild(li);
      });
    } catch (err) {
      console.error('Error fetching announcements:', err);
      announcementsList.innerHTML = '<li>Could not load announcements.</li>';
    }
  }
}

// Handle Create User Form Submission
// document.getElementById('createUserForm').addEventListener('submit', async (event) => {
//   event.preventDefault(); // Prevent the form from reloading the page

//   const username = document.getElementById('username').value;
//   const password = document.getElementById('password').value;
//   const name = document.getElementById('name').value;
//   const email = document.getElementById('email').value;
//   const role = document.getElementById('role').value;

//   const userData = {
//     username,
//     password,
//     name,
//     email,
//     role
//   };

//   try {
//     const response = await fetch('http://localhost:5000/register', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(userData)
//     });

//     if (response.ok) {
//       const result = await response.json();
//       alert('User created successfully: ' + result.message);
//     } else {
//       const error = await response.json();
//       alert('Error creating user: ' + error.message);
//     }
//   } catch (error) {
//     console.error('Error:', error);
//     alert('An error occurred while creating the user.');
//   }
// });

// Handle Login Form Submission
document.getElementById('loginForm').addEventListener('submit', async (event) => {
  event.preventDefault(); // Prevent the form from reloading the page
  const username = document.getElementById('loginUsername').value;
  const password = document.getElementById('loginPassword').value;

  if (!username || !password) {
      document.getElementById('loginStatus').innerText = 'Please enter both username and password.';
      return;
  }

  const loginData = { username, password };

  try {
    const response = await fetch('http://localhost:5000/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginData)
    });

    if (response.ok) {
      const result = await response.json();
      const token = result.token;
      const role = result.role;  // Get the role from the response
      const roleId = result.roleId;  // Get the roleId from the response
      const username = result.username
      
      // Store the token, role, and roleId in localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('username', username);
      localStorage.setItem('role', role);  // Store the role for later use
      if (roleId) {
        localStorage.setItem('roleId', roleId);  // Store the roleId for later use
      }
      

      // Clear the login form fields
      document.getElementById('loginUsername').value = '';
      document.getElementById('loginPassword').value = '';
      document.getElementById('loginStatus').innerText = 'Login successful!';
      
      if (role === 'student' ) {
        window.location.href = 'studentDashboard.html';  // Redirect to the dashboard page

      } else if (role === 'professor') {
        window.location.href = 'professorDashboard.html';
      } else if (role === 'secretariat') {
        'aaaaaaaaaaaaaaaaa';
        window.location.href = 'secretariatDashboard.html';
      }
      
      // updateUIBasedOnLoginStatus();
    } else {
      const error = await response.json();
      document.getElementById('loginStatus').innerText = 'Error: ' + error.message;
    }
  } catch (error) {
    console.error('Error:', error);
    document.getElementById('loginStatus').innerText = 'An error occurred during login.';
  }
});

// Handle Logout
document.getElementById('logoutButton').addEventListener('click', () => {
  // clear local storage
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  localStorage.removeItem('roleId');
  localStorage.removeItem('username');

  // wut
  document.getElementById('loginStatus').innerText = '';

  // Send a request to the backend to logout (clear the session)
  fetch('http://localhost:5000/logout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    }
  })
    .then(response => response.json())
    .then(data => {
      // Handle the response, like updating the UI or redirecting
      console.log(data.message);
      updateUIBasedOnLoginStatus(); // Update UI after logout
      // window.location.href = 'index.html'; // redirect for pages other than index
    })
    .catch(error => {
      console.error('Error logging out:', error);
    });
});