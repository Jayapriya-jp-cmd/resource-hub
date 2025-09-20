import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import ResourceHub from './components/ResourceHub/ResourceHub';
import ResourceDetail from './components/ResourceHub/ResourceDetail';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

function App() {
    return (
        <AuthProvider>
            <Router>
                <div className="App">
                    <nav style={{ padding: '1rem', backgroundColor: '#f8f9fa', borderBottom: '1px solid #dee2e6' }}>
                        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', gap: '1rem' }}>
                            <Link to="/" style={{ textDecoration: 'none', color: '#007bff' }}>Home</Link>
                            <Link to="/resources" style={{ textDecoration: 'none', color: '#007bff' }}>Resources</Link>
                        </div>
                    </nav>

                    <main>
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/resources" element={
                                <ErrorBoundary>
                                    <ResourceHub />
                                </ErrorBoundary>
                            } />
                            <Route path="/resources/:id" element={
                                <ErrorBoundary>
                                    <ResourceDetail />
                                </ErrorBoundary>
                            } />
                        </Routes>
                    </main>
                </div>
            </Router>
        </AuthProvider>
    );
}

function Home() {
    return (
        <div style={{ padding: '2rem', textAlign: 'center' }}>
            <h1>Mental Health Platform</h1>
            <p>Welcome to your mental health resource hub</p>
            <Link to="/resources" style={{ 
                display: 'inline-block',
                padding: '0.5rem 1rem',
                backgroundColor: '#007bff',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '4px'
            }}>
                Browse Resources
            </Link>
        </div>
    );
}

export default App;