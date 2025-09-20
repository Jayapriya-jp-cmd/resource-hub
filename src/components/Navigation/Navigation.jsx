import React from 'react';
import { Link } from 'react-router-dom';
import './Navigation.css';

const Navigation = () => {
    return (
        <nav>
            <Link to="/" className="nav-link">
                Home
            </Link>
            <Link to="/about" className="nav-link">
                About
            </Link>
            <Link to="/services" className="nav-link">
                Services
            </Link>
            <Link to="/resources" className="nav-link">
                Resources
            </Link>
            <Link to="/contact" className="nav-link">
                Contact
            </Link>
        </nav>
    );
};

export default Navigation;