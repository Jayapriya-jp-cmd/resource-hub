import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { resourceAPI } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';

const ResourceCard = ({ resource, featured = false, onUpdate }) => {
    const { user } = useAuth();
    const [favorited, setFavorited] = useState(
        resource.userInteractions?.some(i => i.interaction_type === 'favorite') || false
    );
    const [loading, setLoading] = useState(false);

    const handleFavorite = async (e) => {
        e.preventDefault();
        if (!user) return;
        
        setLoading(true);
        try {
            const response = await resourceAPI.toggleFavorite(resource.id);
            setFavorited(response.favorited);
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error('Error toggling favorite:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDuration = (minutes) => {
        if (!minutes) return null;
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
    };

    return (
        <div className={`resource-card ${featured ? 'featured' : ''}`}>
            {resource.image_url && (
                <div className="resource-image">
                    <img src={resource.image_url} alt={resource.title} />
                </div>
            )}
            
            <div className="resource-content">
                <div className="resource-header">
                    <div className="resource-meta">
                        <span className={`resource-type ${resource.resource_type}`}>
                            {resource.resource_type}
                        </span>
                        {resource.difficulty_level && (
                            <span className={`difficulty ${resource.difficulty_level}`}>
                                {resource.difficulty_level}
                            </span>
                        )}
                    </div>
                    
                    {user && (
                        <button
                            className={`favorite-btn ${favorited ? 'favorited' : ''}`}
                            onClick={handleFavorite}
                            disabled={loading}
                        >
                            ❤️
                        </button>
                    )}
                </div>

                <h3 className="resource-title">
                    <Link to={`/resources/${resource.id}`}>
                        {resource.title}
                    </Link>
                </h3>

                <p className="resource-description">
                    {resource.description}
                </p>

                <div className="resource-footer">
                    <div className="resource-stats">
                        {resource.rating > 0 && (
                            <span className="rating">
                                ⭐ {parseFloat(resource.rating).toFixed(1)}
                            </span>
                        )}
                        <span className="views">{resource.view_count} views</span>
                        {resource.duration_minutes && (
                            <span className="duration">{formatDuration(resource.duration_minutes)}</span>
                        )}
                    </div>

                    <div className="resource-category">
                        <span 
                            className="category-badge"
                            style={{ backgroundColor: resource.category_color }}
                        >
                            {resource.category_name}
                        </span>
                    </div>
                </div>

                {resource.tags && (
                    <div className="resource-tags">
                        {resource.tags.split(',').map(tag => (
                            <span key={tag} className="tag">{tag.trim()}</span>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ResourceCard;
