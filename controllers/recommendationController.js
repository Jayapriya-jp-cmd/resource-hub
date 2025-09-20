const aiRecommendationEngine = require('../services/aiRecommendationEngine');

const recommendationController = {
    // Get AI-powered personalized recommendations
    getAIRecommendations: async (req, res) => {
        try {
            const userId = req.user?.id || req.query.userId;
            const { 
                resourceId, 
                limit = 10,
                includeReasons = true,
                includeExternal = true,
                contentTypes = 'all' // 'all', 'articles', 'videos', 'audio'
            } = req.query;

            if (!userId) {
                const popular = await aiRecommendationEngine.getPopularRecommendations(parseInt(limit));
                return res.json({
                    success: true,
                    data: popular,
                    meta: {
                        count: popular.length,
                        type: 'popular',
                        userId: 'anonymous'
                    }
                });
            }

            const recommendations = await aiRecommendationEngine.getAIRecommendations(
                userId,
                { 
                    limit: parseInt(limit), 
                    resourceId: resourceId ? parseInt(resourceId) : null,
                    includeExternal: includeExternal === 'true'
                }
            );

            // Filter by content type if specified
            let filteredRecommendations = recommendations;
            if (contentTypes !== 'all') {
                const types = contentTypes.split(',');
                filteredRecommendations = recommendations.filter(rec => 
                    types.includes(rec.resource_type)
                );
            }

            res.json({
                success: true,
                data: filteredRecommendations,
                meta: {
                    count: filteredRecommendations.length,
                    userId,
                    type: 'ai_personalized',
                    contentTypes,
                    avgConfidence: filteredRecommendations.reduce((sum, rec) => sum + rec.confidence, 0) / filteredRecommendations.length,
                    externalCount: filteredRecommendations.filter(rec => rec.isExternal).length,
                    internalCount: filteredRecommendations.filter(rec => !rec.isExternal).length
                }
            });
        } catch (error) {
            console.error('Error getting AI recommendations:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching AI recommendations',
                error: error.message
            });
        }
    },

    // Get user profile insights
    getUserProfile: async (req, res) => {
        try {
            const userId = req.user?.id || req.query.userId;
            
            if (!userId) {
                return res.status(400).json({
                    success: false,
                    message: 'User ID required'
                });
            }

            const profile = await aiRecommendationEngine.buildUserProfile(userId);
            
            res.json({
                success: true,
                data: profile,
                meta: {
                    userId,
                    generatedAt: new Date()
                }
            });
        } catch (error) {
            console.error('Error getting user profile:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching user profile',
                error: error.message
            });
        }
    },

    // Get personalized recommendations (original function)
    getRecommendations: async (req, res) => {
        try {
            const userId = req.user?.id || null;
            const { 
                resourceId, 
                limit = 10, 
                type = 'mixed'
            } = req.query;

            // For now, use AI recommendations as default
            return await recommendationController.getAIRecommendations(req, res);
        } catch (error) {
            console.error('Error getting recommendations:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching recommendations',
                error: error.message
            });
        }
    },

    // Get similar resources
    getSimilarResources: async (req, res) => {
        try {
            const { id } = req.params;
            const { limit = 5 } = req.query;

            // Use AI engine for similar resources
            const similar = await aiRecommendationEngine.getAIRecommendations(
                null, // No user context for similarity
                { 
                    limit: parseInt(limit), 
                    resourceId: parseInt(id) 
                }
            );

            res.json({
                success: true,
                data: similar,
                meta: {
                    count: similar.length,
                    resourceId: id,
                    type: 'similar'
                }
            });
        } catch (error) {
            console.error('Error getting similar resources:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching similar resources',
                error: error.message
            });
        }
    },

    // Get trending/popular resources
    getTrending: async (req, res) => {
        try {
            const { limit = 10 } = req.query;

            const trending = await aiRecommendationEngine.getPopularRecommendations(parseInt(limit));

            res.json({
                success: true,
                data: trending,
                meta: {
                    count: trending.length,
                    type: 'trending'
                }
            });
        } catch (error) {
            console.error('Error getting trending resources:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching trending resources',
                error: error.message
            });
        }
    }
};

module.exports = recommendationController;
