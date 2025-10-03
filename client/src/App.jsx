import { Routes, Route, NavLink } from 'react-router-dom'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'

export default function App(){
  return (
    <div className="d-flex flex-column min-vh-100">
      <header className="navbar navbar-expand-lg navbar-dark bg-primary px-3">
        <NavLink to="/" className="navbar-brand">OnePage</NavLink>
        <nav className="navbar-nav ms-auto">
          <NavLink to="/" end className="nav-link">Home</NavLink>
          <NavLink to="/about-us" className="nav-link">About</NavLink>
          <NavLink to="/contact-us" className="nav-link">Contact</NavLink>
        </nav>
      </header>

      <main className="container flex-grow-1 py-4">
        <Routes>
          <Route path="/" element={<Home/>} />
          <Route path="/about-us" element={<About/>} />
          <Route path="/contact-us" element={<Contact/>} />
        </Routes>
      </main>

      <footer className="bg-secondary text-center text-light py-3 mt-auto">
        © {new Date().getFullYear()} OnePage · <a href="#" className="text-light">Privacy</a>
      </footer>
    </div>
  )
}
