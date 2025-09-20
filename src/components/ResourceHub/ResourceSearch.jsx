import React from 'react';

const ResourceSearch = ({ value, onChange }) => {
    return (
        <div className="resource-search">
            <input
                type="text"
                placeholder="Search resources..."
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="search-input"
            />
        </div>
    );
};

export default ResourceSearch;
