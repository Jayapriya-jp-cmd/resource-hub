import React, { useState, useEffect } from 'react';
import { resourceAPI, recommendationAPI } from '../../services/api';

const ResourceHub = () => {
    const [resources, setResources] = useState([]);
    const [aiRecommendations, setAiRecommendations] = useState([]);
    const [categories, setCategories] = useState([]);
    const [tags, setTags] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('all'); // 'all', 'database', 'ai'
    const [filters, setFilters] = useState({
        category: '',
        type: '',
        difficulty: '',
        search: '',
        tags: []
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch database resources
            const resourcesResponse = await resourceAPI.getResources({
                page: 1,
                limit: 12,
                sort: 'created_at',
                order: 'DESC'
            });
            
            if (resourcesResponse && resourcesResponse.data) {
                setResources(Array.isArray(resourcesResponse.data) ? resourcesResponse.data : []);
            } else {
                setResources([]);
            }

            // Fetch AI recommendations
            const aiResponse = await recommendationAPI.getAIRecommendations({
                userId: 1, // You can get this from user context
                limit: 15,
                includeExternal: true,
                contentTypes: 'all'
            });
            
            if (aiResponse && aiResponse.data) {
                setAiRecommendations(Array.isArray(aiResponse.data) ? aiResponse.data : []);
            } else {
                setAiRecommendations([]);
            }

            // Fetch categories and tags
            const categoriesResponse = await resourceAPI.getCategories();
            if (categoriesResponse && categoriesResponse.data) {
                setCategories(Array.isArray(categoriesResponse.data) ? categoriesResponse.data : []);
            } else {
                setCategories([]);
            }

            const tagsResponse = await resourceAPI.getTags();
            if (tagsResponse && tagsResponse.data) {
                setTags(Array.isArray(tagsResponse.data) ? tagsResponse.data : []);
            } else {
                setTags([]);
            }

        } catch (error) {
            console.error('Error fetching data:', error);
            setError('Failed to load resources');
            setResources([]);
            setAiRecommendations([]);
            setCategories([]);
            setTags([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCategoryFilter = (categoryId) => {
        setFilters(prev => ({
            ...prev,
            category: prev.category === categoryId ? '' : categoryId
        }));
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
    };

    // Get current resources based on active tab
    const getCurrentResources = () => {
        let currentResources = [];
        
        switch (activeTab) {
            case 'database':
                currentResources = resources;
                break;
            case 'ai':
                currentResources = aiRecommendations;
                break;
            case 'all':
            default:
                // Combine and shuffle database and AI resources
                currentResources = [...resources, ...aiRecommendations];
                break;
        }

        // Apply filters
        if (filters.category) {
            currentResources = currentResources.filter(resource => 
                resource.category_id?.toString() === filters.category
            );
        }

        if (filters.type) {
            currentResources = currentResources.filter(resource => 
                resource.resource_type === filters.type
            );
        }

        return currentResources;
    };

    if (loading) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
                <h2>Loading resources...</h2>
                <p>Fetching personalized content for you...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
                <h2>Error: {error}</h2>
                <button 
                    onClick={fetchData}
                    style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                >
                    Try Again
                </button>
            </div>
        );
    }

    const currentResources = getCurrentResources();

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
            <header style={{ marginBottom: '2rem' }}>
                <h1>Mental Health Resources</h1>
                <p>Discover tools, articles, videos, and audio content to support your mental wellbeing</p>
            </header>

            {/* Content Type Tabs */}
            <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                    {{
                        all: `All Content (${resources.length + aiRecommendations.length})`,
                        database: `Our Library (${resources.length})`,
                        ai: `AI Curated (${aiRecommendations.length})`
                    }[activeTab]}
                </div>
                
                {/* Content Type Filter */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {['all', 'article', 'video', 'audio'].map(type => (
                        <button
                            key={type}
                            onClick={() => setFilters(prev => ({ ...prev, type: prev.type === type ? '' : type }))}
                            style={{
                                padding: '0.5rem 1rem',
                                border: '1px solid #dee2e6',
                                backgroundColor: filters.type === type ? '#6c757d' : 'white',
                                color: filters.type === type ? 'white' : '#6c757d',
                                borderRadius: '20px',
                                cursor: 'pointer',
                                fontSize: '0.875rem'
                            }}
                        >
                            {type === 'all' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Categories Filter */}
            {Array.isArray(categories) && categories.length > 0 && (
                <div style={{ marginBottom: '2rem' }}>
                    <h3>Browse by Category</h3>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                        <button
                            onClick={() => handleCategoryFilter('')}
                            style={{
                                padding: '0.5rem 1rem',
                                border: '1px solid #dee2e6',
                                backgroundColor: !filters.category ? '#007bff' : 'white',
                                color: !filters.category ? 'white' : '#007bff',
                                borderRadius: '4px',
                                cursor: 'pointer'
                            }}
                        >
                            All Categories
                        </button>
                        {categories.map(category => (
                            <button
                                key={category.id}
                                onClick={() => handleCategoryFilter(category.id.toString())}
                                style={{
                                    padding: '0.5rem 1rem',
                                    border: '1px solid #dee2e6',
                                    backgroundColor: filters.category === category.id.toString() ? category.color || '#007bff' : 'white',
                                    color: filters.category === category.id.toString() ? 'white' : category.color || '#007bff',
                                    borderRadius: '4px',
                                    cursor: 'pointer'
                                }}
                            >
                                {category.name} ({category.resource_count || 0})
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Resources Grid */}
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3>Resources ({currentResources.length})</h3>
                    {activeTab === 'ai' && (
                        <div style={{ fontSize: '0.875rem', color: '#6c757d' }}>
                            ✨ Powered by AI - Personalized for you
                        </div>
                    )}
                </div>
                
                {currentResources.length > 0 ? (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                        gap: '1.5rem',
                        marginTop: '1rem'
                    }}>
                        {currentResources.map((resource, index) => (
                            <ResourceCard key={`${resource.external_id || resource.id}-${index}`} resource={resource} />
                        ))}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '2rem' }}>
                        <p>No resources found. Try adjusting your filters.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

// Enhanced Resource Card Component
const ResourceCard = ({ resource }) => {
    if (!resource) return null;

    const getResourceTypeIcon = (type) => {
        switch (type) {
            case 'video': return '🎥';
            case 'audio': return '🎵';
            case 'article': return '📄';
            default: return '📋';
        }
    };

    const getSourceBadge = (isExternal, source) => {
        if (isExternal) {
            return (
                <span style={{
                    padding: '0.25rem 0.5rem',
                    backgroundColor: '#fd7e14',
                    color: 'white',
                    borderRadius: '12px',
                    fontSize: '0.7rem',
                    fontWeight: '500'
                }}>
                    AI • {source}
                </span>
            );
        }
        return (
            <span style={{
                padding: '0.25rem 0.5rem',
                backgroundColor: '#28a745',
                color: 'white',
                borderRadius: '12px',
                fontSize: '0.7rem',
                fontWeight: '500'
            }}>
                Library
            </span>
        );
    };

    return (
        <div style={{
            border: '1px solid #dee2e6',
            borderRadius: '12px',
            padding: '1.5rem',
            backgroundColor: 'white',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            transition: 'transform 0.2s, box-shadow 0.2s',
            cursor: 'pointer'
        }}
        onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.15)';
        }}
        onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
        }}
        onClick={() => window.open(resource.url, '_blank')}
        >
            {/* Resource Image */}
            {resource.image_url && (
                <div style={{ marginBottom: '1rem' }}>
                    <img 
                        src={resource.image_url} 
                        alt={resource.title}
                        style={{
                            width: '100%',
                            height: '160px',
                            objectFit: 'cover',
                            borderRadius: '8px'
                        }}
                    />
                </div>
            )}

            <div style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <h4 style={{ margin: '0', color: '#333', fontSize: '1.1rem', lineHeight: '1.3' }}>
                        {getResourceTypeIcon(resource.resource_type)} {resource.title || 'Untitled Resource'}
                    </h4>
                    {getSourceBadge(resource.isExternal, resource.source)}
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                    <span style={{
                        padding: '0.25rem 0.5rem',
                        backgroundColor: '#e9ecef',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: '500'
                    }}>
                        {resource.resource_type || 'unknown'}
                    </span>
                    {resource.category_name && (
                        <span style={{
                            padding: '0.25rem 0.5rem',
                            backgroundColor: resource.category_color || '#007bff',
                            color: 'white',
                            borderRadius: '4px',
                            fontSize: '0.75rem',
                            fontWeight: '500'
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
                            fontSize: '0.75rem'
                        }}>
                            {resource.difficulty_level}
                        </span>
                    )}
                </div>
            </div>
            
            <p style={{ 
                color: '#666', 
                fontSize: '0.9rem', 
                lineHeight: '1.4',
                margin: '0 0 1rem 0',
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
            }}>
                {resource.description || 'No description available.'}
            </p>

            {/* AI Recommendation Reason */}
            {resource.reason && resource.isExternal && (
                <div style={{
                    padding: '0.5rem',
                    backgroundColor: '#fff3cd',
                    border: '1px solid #ffeaa7',
                    borderRadius: '4px',
                    fontSize: '0.8rem',
                    marginBottom: '1rem'
                }}>
                    💡 {resource.reason} {resource.confidence && `(${resource.confidence}% match)`}
                </div>
            )}
            
            <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                fontSize: '0.8rem',
                color: '#888'
            }}>
                <div>
                    <span>👁️ {resource.view_count || 0}</span>
                    {resource.author && (
                        <span style={{ marginLeft: '1rem' }}>
                            👤 {resource.author}
                        </span>
                    )}
                </div>
                {resource.rating && resource.rating > 0 && (
                    <span>⭐ {parseFloat(resource.rating).toFixed(1)}</span>
                )}
            </div>
        </div>
    );
};

export default ResourceHub;
