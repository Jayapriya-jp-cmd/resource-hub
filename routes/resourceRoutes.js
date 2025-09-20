const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Test route
router.get('/test', (req, res) => {
    res.json({
        success: true,
        message: 'Resource routes are working!',
        timestamp: new Date().toISOString()
    });
});

// Simple resources route
router.get('/', async (req, res) => {
    try {
        console.log('GET /api/resources called with query:', req.query);
        
        // Simple query to get resources
        const query = `
            SELECT 
                r.*,
                rc.name as category_name,
                rc.color as category_color
            FROM resources r
            LEFT JOIN resource_categories rc ON r.category_id = rc.id
            WHERE r.is_active = 1
            ORDER BY r.created_at DESC
            LIMIT 12
        `;

        const [resources] = await db.execute(query);
        
        console.log('Found resources:', resources.length);

        res.json({
            success: true,
            data: resources,
            pagination: {
                page: 1,
                limit: 12,
                total: resources.length,
                totalPages: 1
            }
        });
    } catch (error) {
        console.error('Error in /api/resources:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching resources',
            error: error.message
        });
    }
});

// Categories route
router.get('/categories', async (req, res) => {
    try {
        console.log('GET /api/resources/categories called');
        
        const query = `
            SELECT *
            FROM resource_categories
            WHERE is_active = 1
            ORDER BY sort_order, name
        `;

        const [categories] = await db.execute(query);
        
        res.json({
            success: true,
            data: categories
        });
    } catch (error) {
        console.error('Error in /api/resources/categories:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching categories',
            error: error.message
        });
    }
});

// Tags route
router.get('/tags', async (req, res) => {
    try {
        console.log('GET /api/resources/tags called');
        
        const query = `SELECT * FROM resource_tags ORDER BY name`;
        const [tags] = await db.execute(query);
        
        res.json({
            success: true,
            data: tags
        });
    } catch (error) {
        console.error('Error in /api/resources/tags:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching tags',
            error: error.message
        });
    }
});

// Single resource route
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        console.log('GET /api/resources/:id called with id:', id);
        
        const query = `
            SELECT 
                r.*,
                rc.name as category_name,
                rc.color as category_color
            FROM resources r
            LEFT JOIN resource_categories rc ON r.category_id = rc.id
            WHERE r.id = ? AND r.is_active = 1
        `;

        const [resources] = await db.execute(query, [id]);
        
        if (resources.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Resource not found'
            });
        }

        res.json({
            success: true,
            data: resources[0]
        });
    } catch (error) {
        console.error('Error in /api/resources/:id:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching resource',
            error: error.message
        });
    }
});

module.exports = router;
