const db = require('../config/database');
const contentAggregatorService = require('./contentAggregatorService');

class AIRecommendationEngine {
    constructor() {
        this.cache = new Map();
        this.userProfiles = new Map();
    }

    async getAIRecommendations(userId, options = {}) {
        try {
            const { limit = 10, includeExternal = true } = options;
            
            let userProfile = this.getDefaultProfile(userId);
            if (userId) {
                userProfile = await this.buildUserProfile(userId);
            }

            const internalLimit = includeExternal ? Math.ceil(limit * 0.4) : limit;
            const internalRecommendations = await this.getInternalRecommendations(userId, internalLimit);

            let allRecommendations = [...internalRecommendations];

            if (includeExternal) {
                const externalLimit = limit - internalRecommendations.length;
                if (externalLimit > 0) {
                    const externalContent = await contentAggregatorService.fetchAIGeneratedContent(userProfile, externalLimit);
                    
                    const processedExternal = externalContent.map(content => ({
                        ...content,
                        reason: 'AI-curated content for you',
                        confidence: 85,
                        isExternal: true
                    }));

                    allRecommendations = [...allRecommendations, ...processedExternal];
                }
            }

            return allRecommendations.slice(0, limit);
        } catch (error) {
            console.error('Error getting AI recommendations:', error);
            return await this.getPopularRecommendations(limit);
        }
    }

    async buildUserProfile(userId) {
        try {
            // Try to get user interactions from database
            const query = `
                SELECT r.*, rc.name as category_name
                FROM user_resource_interactions uri
                JOIN resources r ON uri.resource_id = r.id
                LEFT JOIN resource_categories rc ON r.category_id = rc.id
                WHERE uri.user_id = ?
                LIMIT 10
            `;

            const [interactions] = await db.execute(query, [userId]);
            
            if (interactions.length === 0) {
                return this.getDefaultProfile(userId);
            }

            return {
                userId,
                preferredCategories: [{ categoryName: interactions[0].category_name || 'mental health' }],
                preferredTypes: [{ type: 'article', count: 1 }],
                difficultyLevel: 'beginner',
                lastUpdated: new Date()
            };
        } catch (error) {
            console.error('Error building user profile:', error);
            return this.getDefaultProfile(userId);
        }
    }

    getDefaultProfile(userId) {
        return {
            userId,
            preferredCategories: [{ categoryName: 'mental health' }],
            preferredTypes: [{ type: 'article', count: 1 }],
            difficultyLevel: 'beginner',
            lastUpdated: new Date()
        };
    }

    async getInternalRecommendations(userId, limit) {
        try {
            const query = `
                SELECT r.*, rc.name as category_name, rc.color as category_color
                FROM resources r
                LEFT JOIN resource_categories rc ON r.category_id = rc.id
                WHERE r.is_active = 1
                ORDER BY r.rating DESC, r.view_count DESC
                LIMIT ?
            `;

            const [resources] = await db.execute(query, [limit]);

            return resources.map(resource => ({
                ...resource,
                reason: 'From our curated library',
                confidence: 70,
                isExternal: false
            }));
        } catch (error) {
            console.error('Error getting internal recommendations:', error);
            return [];
        }
    }

    async getPopularRecommendations(limit) {
        try {
            const query = `
                SELECT r.*, rc.name as category_name, rc.color as category_color
                FROM resources r
                LEFT JOIN resource_categories rc ON r.category_id = rc.id
                WHERE r.is_active = 1
                ORDER BY r.view_count DESC
                LIMIT ?
            `;

            const [resources] = await db.execute(query, [limit]);
            return resources.map(resource => ({
                ...resource,
                reason: 'Popular content',
                confidence: 70,
                isExternal: false
            }));
        } catch (error) {
            console.error('Error getting popular recommendations:', error);
            return [];
        }
    }
}

module.exports = new AIRecommendationEngine();
