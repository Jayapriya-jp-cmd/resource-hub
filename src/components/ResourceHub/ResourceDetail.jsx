import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { resourceAPI } from '../../services/api';

const ResourceDetail = () => {
    const { id } = useParams();
    const [resource, setResource] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchResource = async () => {
            try {
                setLoading(true);
                const response = await resourceAPI.getResource(id);
                setResource(response.data);
            } catch (error) {
                console.error('Error fetching resource:', error);
                setError('Failed to load resource');
            } finally {
                setLoading(false);
            }
        };

        fetchResource();
    }, [id]);

    if (loading) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
                <h2>Loading...</h2>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
                <h2>Error: {error}</h2>
                <Link to="/resources">← Back to Resources</Link>
            </div>
        );
    }

    if (!resource) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
                <h2>Resource not found</h2>
                <Link to="/resources">← Back to Resources</Link>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
            <Link to="/resources" style={{ color: '#007bff', textDecoration: 'none', marginBottom: '1rem', display: 'inline-block' }}>
                ← Back to Resources
            </Link>
            
            <article>
                <header style={{ marginBottom: '2rem' }}>
                    <h1>{resource.title}</h1>
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                        <span style={{ 
                            padding: '0.25rem 0.5rem', 
                            backgroundColor: '#e9ecef', 
                            borderRadius: '4px',
                            fontSize: '0.875rem'
                        }}>
                            {resource.resource_type}
                        </span>
                        {resource.category_name && (
                            <span style={{ 
                                padding: '0.25rem 0.5rem', 
                                backgroundColor: resource.category_color || '#007bff',
                                color: 'white',
                                borderRadius: '4px',
                                fontSize: '0.875rem'
                            }}>
                                {resource.category_name}
                            </span>
                        )}
                        {resource.difficulty_level && (
                            <span style={{ 
                                padding: '0.25rem 0.5rem', 
                                backgroundColor: '#6c757d',
                                color: 'white',
                                borderRadius: '4px',
                                fontSize: '0.875rem'
                            }}>
                                {resource.difficulty_level}
                            </span>
                        )}
                    </div>
                </header>

                <div style={{ marginBottom: '2rem' }}>
                    <h3>Description</h3>
                    <p>{resource.description}</p>
                </div>

                {resource.content && (
                    <div style={{ marginBottom: '2rem' }}>
                        <h3>Content</h3>
                        <div style={{ 
                            padding: '1rem', 
                            backgroundColor: '#f8f9fa', 
                            borderRadius: '4px',
                            lineHeight: '1.6'
                        }}>
                            {resource.content}
                        </div>
                    </div>
                )}

                {resource.author && (
                    <div style={{ marginBottom: '1rem' }}>
                        <strong>Author:</strong> {resource.author}
                    </div>
                )}

                {resource.url && (
                    <div style={{ marginBottom: '1rem' }}>
                        <a 
                            href={resource.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={{ 
                                color: '#007bff',
                                textDecoration: 'none',
                                padding: '0.5rem 1rem',
                                border: '1px solid #007bff',
                                borderRadius: '4px',
                                display: 'inline-block'
                            }}
                        >
                            View External Resource →
                        </a>
                    </div>
                )}

                <div style={{ 
                    marginTop: '2rem', 
                    paddingTop: '1rem', 
                    borderTop: '1px solid #dee2e6',
                    fontSize: '0.875rem',
                    color: '#6c757d'
                }}>
                    {resource.rating > 0 && (
                        <div>Rating: {parseFloat(resource.rating).toFixed(1)}/5</div>
                    )}
                    <div>Views: {resource.view_count}</div>
                    {resource.tags && (
                        <div style={{ marginTop: '0.5rem' }}>
                            <strong>Tags:</strong> {resource.tags}
                        </div>
                    )}
                </div>
            </article>
        </div>
    );
};

export default ResourceDetail;
