const express = require('express')
const cors = require('cors')
const pool = require('./db')

const app = express()
const PORT = 5000

app.use(cors())
app.use(express.json())

// Test backend
app.get('/', (req, res) => {
  res.send('CareerTrack Backend is running!')
})

// Get all applications
app.get('/api/applications', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM applications ORDER BY id DESC'
    )
    res.json(result.rows)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Add application
app.post('/api/applications', async (req, res) => {
  try {
    const { company, role, status, application_date } = req.body

    const result = await pool.query(
      `INSERT INTO applications (company, role, status, application_date)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [company, role, status || 'Applied', application_date]
    )

    res.status(201).json(result.rows[0])
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Update application
app.put('/api/applications/:id', async (req, res) => {
  try {
    const { company, role, status, application_date } = req.body

    const result = await pool.query(
      `UPDATE applications
       SET company = $1, role = $2, status = $3, application_date = $4
       WHERE id = $5 RETURNING *`,
      [company, role, status, application_date, req.params.id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Application not found' })
    }

    res.json(result.rows[0])
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Delete application
app.delete('/api/applications/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM applications WHERE id = $1 RETURNING *',
      [req.params.id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Application not found' })
    }

    res.json({ message: 'Application deleted successfully' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`)
})