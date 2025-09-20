const express = require('express');
const router = express.Router();
const recommendationController = require('../controllers/recommendationController');

// Test route
router.get('/test', (req, res) => {
    res.json({
        success: true,
        message: 'Recommendation routes are working!',
        timestamp: new Date().toISOString()
    });
});

// AI-powered recommendations
router.get('/ai', recommendationController.getAIRecommendations);

module.exports = router;
router.get('/', recommendationController.getRecommendations);

// Get user profile insights
router.get('/profile', recommendationController.getUserProfile);

// Get similar resources
router.get('/similar/:id', recommendationController.getSimilarResources);

// Get trending resources
router.get('/trending', recommendationController.getTrending);

module.exports = router;
