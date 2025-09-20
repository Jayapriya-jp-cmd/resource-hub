import React from 'react';

const CategoryTabs = ({ categories, activeCategory, onChange }) => {
    return (
        <div className="category-tabs">
            <button
                className={`category-tab ${!activeCategory ? 'active' : ''}`}
                onClick={() => onChange('')}
            >
                All Categories
            </button>
            {categories.map(category => (
                <button
                    key={category.id}
                    className={`category-tab ${activeCategory == category.id ? 'active' : ''}`}
                    onClick={() => onChange(category.id.toString())}
                    style={{ borderColor: category.color }}
                >
                    {category.name} ({category.resource_count})
                </button>
            ))}
        </div>
    );
};

export default CategoryTabs;
