
import { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [userid, setUserid] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [resources, setResources] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  // Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post(
        'http://localhost:5000/api/auth/login',
        { userid, password }
      );

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userid', response.data.user.userid);

      setToken(response.data.token);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // Fetch resources
  const fetchResources = async () => {
    try {
      const response = await axios.get(
        'http://localhost:5000/api/resources',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setResources(response.data.resources);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to fetch resources');
    }
  };

  useEffect(() => {
    if (token) {
      fetchResources();
    }
  }, [token]);

  // Update availability
  const updateAvailability = async (id, currentAvailability) => {
    try {
      await axios.put(
        `http://localhost:5000/api/resources/${id}`,
        { availability: !currentAvailability },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      fetchResources();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update resource');
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userid');
    setToken('');
    setResources([]);
    setUserid('');
    setPassword('');
    setError('');
  };

  // Filter resources
  const filteredResources = resources.filter((resource) => {
    if (filter === 'available') return resource.availability === 1 || resource.availability === true;
    if (filter === 'unavailable') return resource.availability === 0 || resource.availability === false;
    return true;
  });

  // Dashboard
  if (token) {
    return (
      <div className="container mt-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Resource Management Dashboard</h2>
          <button className="btn btn-danger" onClick={handleLogout}>
            Logout
          </button>
        </div>

        <p>Welcome, {localStorage.getItem('userid')}</p>

        {error && <div className="alert alert-danger">{error}</div>}

        <div className="mb-3">
          <label className="form-label me-2">Filter:</label>
          <select
            className="form-select"
            style={{ width: '220px' }}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Resources</option>
            <option value="available">Available</option>
            <option value="unavailable">Not Available</option>
          </select>
        </div>

        <table className="table table-bordered table-striped">
          <thead className="table-dark">
            <tr>
              <th>Resource ID</th>
              <th>Resource Name</th>
              <th>Availability</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredResources.map((resource) => (
              <tr key={resource.resourceId}>
                <td>{resource.resourceId}</td>
                <td>{resource.resourcename}</td>
                <td>
                  {resource.availability ? 'Available' : 'Not Available'}
                </td>
                <td>
                  <button
                    className={`btn btn-sm ${
                      resource.availability ? 'btn-warning' : 'btn-success'
                    }`}
                    onClick={() =>
                      updateAvailability(
                        resource.resourceId,
                        resource.availability
                      )
                    }
                  >
                    {resource.availability ? 'Mark Unavailable' : 'Mark Available'}
                  </button>
                </td>
              </tr>
            ))}

            {filteredResources.length === 0 && (
              <tr>
                <td colSpan="4" className="text-center">
                  No resources found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }

  // Login screen
  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Resource Management System</h2>
        <p>Login to manage your resources</p>

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="form-label">User ID</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter User ID"
              value={userid}
              onChange={(e) => setUserid(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;
