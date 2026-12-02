import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'https://careertrack-aid1.onrender.com/api/applications'

function App() {
  const [applications, setApplications] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [error, setError] = useState('')

  const emptyForm = {
    company: '',
    role: '',
    status: 'Applied',
    date: '',
  }

  const [form, setForm] = useState(emptyForm)

  // Load applications from PostgreSQL
  useEffect(() => {
    fetch(API_URL)
      .then(response => {
        if (!response.ok) throw new Error('Could not load applications')
        return response.json()
      })
      .then(data => setApplications(data.map(app => ({
        ...app,
        date: app.application_date,
      }))))
      .catch(() => setError('Unable to connect to the server.'))
  }, [])

  // Add or update application
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const applicationData = {
      company: form.company,
      role: form.role,
      status: form.status,
      application_date: form.date,
    }

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(applicationData),
        }
      )

      if (!response.ok) throw new Error('Could not save application')

      const savedApp = await response.json()
      const updatedApp = {
        ...savedApp,
        date: savedApp.application_date,
      }

      if (editingId) {
        setApplications(prev =>
          prev.map(app => app.id === editingId ? updatedApp : app)
        )
      } else {
        setApplications(prev => [updatedApp, ...prev])
      }

      setForm(emptyForm)
      setEditingId(null)
      setShowForm(false)
    } catch (error) {
      setError(error.message)
    }
  }

  // Edit application
  const editApplication = (app) => {
    setForm({
      company: app.company,
      role: app.role,
      status: app.status,
      date: app.date,
    })

    setEditingId(app.id)
    setShowForm(true)
  }

  // Delete application
  const deleteApplication = async (id) => {
    if (!window.confirm('Are you sure you want to delete this application?')) {
      return
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Could not delete application')

      setApplications(prev => prev.filter(app => app.id !== id))
    } catch (error) {
      setError(error.message)
    }
  }

  const updateForm = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const total = applications.length
  const applied = applications.filter(app => app.status === 'Applied').length
  const interviews = applications.filter(app => app.status === 'Interview').length
  const rejected = applications.filter(app => app.status === 'Rejected').length
  const offers = applications.filter(app => app.status === 'Offer').length

  const filteredApplications = applications.filter(app => {
    const matchesSearch =
      app.company.toLowerCase().includes(search.toLowerCase()) ||
      app.role.toLowerCase().includes(search.toLowerCase())

    const matchesFilter = filter === 'All' || app.status === filter

    return matchesSearch && matchesFilter
  })

  return (
    <div className="app-container">
      <aside className="sidebar">
        <h2>CareerTrack.</h2>

        <nav>
          <a className="active" href="#dashboard">Dashboard</a>
          <a href="#applications">Applications</a>
        </nav>

        <div className="sidebar-bottom">
          <p>Stay focused.</p>
          <span>Your next opportunity is waiting.</span>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back! Here's your job search overview.</p>
          </div>

          <button className="add-btn" onClick={() => {
            setForm(emptyForm)
            setEditingId(null)
            setShowForm(!showForm)
          }}>
            + Add Application
          </button>
        </header>

        {error && <p className="error-message">{error}</p>}

        <section className="stats-grid">
          <div className="stat-card">
            <span>Total Applications</span>
            <h2>{total}</h2>
          </div>

          <div className="stat-card">
            <span>Applied</span>
            <h2>{applied}</h2>
          </div>

          <div className="stat-card">
            <span>Interviews</span>
            <h2>{interviews}</h2>
          </div>

          <div className="stat-card">
            <span>Rejected</span>
            <h2>{rejected}</h2>
          </div>

          <div className="stat-card">
            <span>Offers</span>
            <h2>{offers}</h2>
          </div>
        </section>

        {showForm && (
          <section className="form-card">
            <h2>{editingId ? 'Edit Application' : 'Add New Application'}</h2>

            <form onSubmit={handleSubmit}>
              <input
                type="text"
                name="company"
                placeholder="Company Name"
                value={form.company}
                onChange={updateForm}
                required
              />

              <input
                type="text"
                name="role"
                placeholder="Job Role"
                value={form.role}
                onChange={updateForm}
                required
              />

              <select name="status" value={form.status} onChange={updateForm}>
                <option>Applied</option>
                <option>Interview</option>
                <option>Rejected</option>
                <option>Offer</option>
              </select>

              <input
                type="date"
                name="date"
                value={form.date}
                onChange={updateForm}
                required
              />

              <button type="submit" className="add-btn">
                {editingId ? 'Update Application' : 'Save Application'}
              </button>

              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  setShowForm(false)
                  setEditingId(null)
                  setForm(emptyForm)
                }}
              >
                Cancel
              </button>
            </form>
          </section>
        )}

        <section className="applications-section" id="applications">
          <div className="section-heading">
            <div>
              <h2>Recent Applications</h2>
              <p>Manage and track your job opportunities.</p>
            </div>
          </div>

          <div className="toolbar">
            <input
              type="text"
              placeholder="Search company or job role..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <select value={filter} onChange={e => setFilter(e.target.value)}>
              <option>All</option>
              <option>Applied</option>
              <option>Interview</option>
              <option>Rejected</option>
              <option>Offer</option>
            </select>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Job Role</th>
                  <th>Applied Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredApplications.map(app => (
                  <tr key={app.id}>
                    <td>{app.company}</td>
                    <td>{app.role}</td>
                    <td>{app.date}</td>
                    <td>
                      <span className={`status ${app.status.toLowerCase()}`}>
                        {app.status}
                      </span>
                    </td>
                    <td>
                      <button className="edit-btn" onClick={() => editApplication(app)}>
                        Edit
                      </button>

                      <button className="delete-btn" onClick={() => deleteApplication(app.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredApplications.length === 0 && (
                  <tr>
                    <td colSpan="5">No applications found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App