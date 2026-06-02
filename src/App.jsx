import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Admin from './pages/Admin.jsx'
import { Login, Signup } from './pages/Auth.jsx'
import Success from './pages/Success.jsx'
import Privacy from './pages/Privacy.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/"          element={<Landing />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/admin"     element={<Admin />} />
      <Route path="/login"     element={<Login />} />
      <Route path="/signup"    element={<Signup />} />
      <Route path="/success"   element={<Success />} />
      <Route path="/privacy"   element={<Privacy />} />
    </Routes>
  )
}