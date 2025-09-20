const db = require('../config/database');

class RecommendationEngine {
    constructor() {
        this.cache = new Map();
        this.cacheTTL = process.env.RECOMMENDATION_CACHE_TTL || 3600; // 1 hour
    }

    // Content-based filtering: recommend similar resources
    async getContentBasedRecommendations(resourceId, limit = 5) {
        try {
            const query = `
                SELECT DISTINCT r2.*,
                    rc.name as category_name,
                    rc.color as category_color,
                    (
                        CASE WHEN r1.category_id = r2.category_id THEN 3 ELSE 0 END +
                        CASE WHEN r1.difficulty_level = r2.difficulty_level THEN 2 ELSE 0 END +
                        CASE WHEN r1.resource_type = r2.resource_type THEN 1 ELSE 0 END
                    ) as similarity_score
                FROM resources r1
                JOIN resources r2 ON r1.id != r2.id
                LEFT JOIN resource_categories rc ON r2.category_id = rc.id
                WHERE r1.id = ? AND r2.is_active = 1
                ORDER BY similarity_score DESC, r2.rating DESC, r2.view_count DESC
                LIMIT ?
            `;

            const [recommendations] = await db.execute(query, [resourceId, limit]);
            return recommendations;
        } catch (error) {
            console.error('Error getting content-based recommendations:', error);
            return [];
        }
    }

    // Collaborative filtering: recommend based on user behavior
    async getCollaborativeRecommendations(userId, limit = 5) {
        try {
            const query = `
                SELECT DISTINCT r.*,
                    rc.name as category_name,
                    rc.color as category_color,
                    COUNT(uri2.user_id) as similar_user_interactions
                FROM user_resource_interactions uri1
                JOIN user_resource_interactions uri2 ON uri1.resource_id = uri2.resource_id AND uri1.user_id != uri2.user_id
                JOIN resources r ON uri2.resource_id = r.id
                LEFT JOIN resource_categories rc ON r.category_id = rc.id
                WHERE uri1.user_id = ? 
                    AND r.is_active = 1
                    AND r.id NOT IN (
                        SELECT resource_id FROM user_resource_interactions WHERE user_id = ?
                    )
                GROUP BY r.id
                ORDER BY similar_user_interactions DESC, r.rating DESC
                LIMIT ?
            `;

            const [recommendations] = await db.execute(query, [userId, userId, limit]);
            return recommendations;
        } catch (error) {
            console.error('Error getting collaborative recommendations:', error);
            return [];
        }
    }

    // Popularity-based recommendations
    async getPopularRecommendations(limit = 5, excludeIds = []) {
        try {
            const excludeClause = excludeIds.length > 0 ? 
                `AND r.id NOT IN (${excludeIds.map(() => '?').join(',')})` : '';

            const query = `
                SELECT r.*,
                    rc.name as category_name,
                    rc.color as category_color,
                    (r.view_count * 0.3 + COALESCE(r.rating, 0) * r.rating_count * 0.7) as popularity_score
                FROM resources r
                LEFT JOIN resource_categories rc ON r.category_id = rc.id
                WHERE r.is_active = 1 ${excludeClause}
                ORDER BY popularity_score DESC, r.created_at DESC
                LIMIT ?
            `;

            const params = [...excludeIds, limit];
            const [recommendations] = await db.execute(query, params);
            return recommendations;
        } catch (error) {
            console.error('Error getting popular recommendations:', error);
            return [];
        }
    }

    // Category-based recommendations
    async getCategoryRecommendations(categoryId, excludeIds = [], limit = 5) {
        try {
            const excludeClause = excludeIds.length > 0 ? 
                `AND r.id NOT IN (${excludeIds.map(() => '?').join(',')})` : '';

            const query = `
                SELECT r.*,
                    rc.name as category_name,
                    rc.color as category_color
                FROM resources r
                LEFT JOIN resource_categories rc ON r.category_id = rc.id
                WHERE r.category_id = ? AND r.is_active = 1 ${excludeClause}
                ORDER BY r.rating DESC, r.view_count DESC
                LIMIT ?
            `;

            const params = [categoryId, ...excludeIds, limit];
            const [recommendations] = await db.execute(query, params);
            return recommendations;
        } catch (error) {
            console.error('Error getting category recommendations:', error);
            return [];
        }
    }

    // Main recommendation function that combines all methods
    async getRecommendations(userId = null, resourceId = null, options = {}) {
        const {
            limit = 10,
            includePopular = true,
            includeSimilar = true,
            includeCollaborative = true
        } = options;

        const cacheKey = `recommendations_${userId || 'anonymous'}_${resourceId || 'none'}_${JSON.stringify(options)}`;
        
        // Check cache first
        if (this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.cacheTTL * 1000) {
                return cached.data;
            }
        }

        let allRecommendations = [];
        const seenIds = new Set();

        try {
            // Content-based recommendations (if resourceId provided)
            if (resourceId && includeSimilar) {
                const similar = await this.getContentBasedRecommendations(resourceId, Math.floor(limit * 0.4));
                similar.forEach(rec => {
                    if (!seenIds.has(rec.id)) {
                        allRecommendations.push({ ...rec, reason: 'Similar content' });
                        seenIds.add(rec.id);
                    }
                });
            }

            // Collaborative filtering (if userId provided)
            if (userId && includeCollaborative) {
                const collaborative = await this.getCollaborativeRecommendations(userId, Math.floor(limit * 0.3));
                collaborative.forEach(rec => {
                    if (!seenIds.has(rec.id)) {
                        allRecommendations.push({ ...rec, reason: 'Users like you also viewed' });
                        seenIds.add(rec.id);
                    }
                });
            }

            // Popular recommendations to fill remaining slots
            if (includePopular) {
                const remainingSlots = limit - allRecommendations.length;
                if (remainingSlots > 0) {
                    const popular = await this.getPopularRecommendations(remainingSlots, Array.from(seenIds));
                    popular.forEach(rec => {
                        if (!seenIds.has(rec.id)) {
                            allRecommendations.push({ ...rec, reason: 'Popular content' });
                            seenIds.add(rec.id);
                        }
                    });
                }
            }

            // Cache the results
            this.cache.set(cacheKey, {
                data: allRecommendations,
                timestamp: Date.now()
            });

            return allRecommendations;

        } catch (error) {
            console.error('Error generating recommendations:', error);
            return [];
        }
    }

    // Clear cache
    clearCache() {
        this.cache.clear();
    }
}

module.exports = new RecommendationEngine();
