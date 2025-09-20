import React from 'react';

const ResourceFilters = ({ filters, tags, onChange, onClear, hasActiveFilters }) => {
    return (
        <div className="resource-filters">
            <div className="filter-group">
                <label>Type:</label>
                <select
                    value={filters.type}
                    onChange={(e) => onChange({ type: e.target.value })}
                >
                    <option value="">All Types</option>
                    <option value="article">Articles</option>
                    <option value="video">Videos</option>
                    <option value="audio">Audio</option>
                    <option value="pdf">PDFs</option>
                    <option value="link">Links</option>
                    <option value="tool">Tools</option>
                </select>
            </div>

            <div className="filter-group">
                <label>Difficulty:</label>
                <select
                    value={filters.difficulty}
                    onChange={(e) => onChange({ difficulty: e.target.value })}
                >
                    <option value="">All Levels</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                </select>
            </div>

            <div className="filter-group">
                <label>Tags:</label>
                <select
                    value={filters.tags}
                    onChange={(e) => onChange({ tags: e.target.value })}
                >
                    <option value="">All Tags</option>
                    {tags.map(tag => (
                        <option key={tag.id} value={tag.name}>{tag.name}</option>
                    ))}
                </select>
            </div>

            {hasActiveFilters && (
                <button onClick={onClear} className="clear-filters-btn">
                    Clear Filters
                </button>
            )}
        </div>
    );
};

export default ResourceFilters;
