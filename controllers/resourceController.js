const db = require('../config/database');
const { validationResult } = require('express-validator');

class ResourceController {
    // Get all resources with filtering and pagination
    async getAllResources(req, res) {
        try {
            const { 
                page = 1, 
                limit = 12, 
                category, 
                type, 
                search, 
                tags, 
                difficulty,
                featured,
                sort = 'created_at',
                order = 'DESC'
            } = req.query;

            const offset = (page - 1) * limit;
            let whereConditions = ['r.is_active = 1'];
            let queryParams = [];

            // Build WHERE conditions
            if (category) {
                whereConditions.push('r.category_id = ?');
                queryParams.push(category);
            }

            if (type) {
                whereConditions.push('r.resource_type = ?');
                queryParams.push(type);
            }

            if (search) {
                whereConditions.push('(r.title LIKE ? OR r.description LIKE ? OR r.content LIKE ?)');
                const searchTerm = `%${search}%`;
                queryParams.push(searchTerm, searchTerm, searchTerm);
            }

            if (difficulty) {
                whereConditions.push('r.difficulty_level = ?');
                queryParams.push(difficulty);
            }

            if (featured === 'true') {
                whereConditions.push('r.is_featured = 1');
            }

            // Tag filtering
            let tagJoin = '';
            if (tags) {
                const tagArray = tags.split(',');
                tagJoin = `
                    INNER JOIN resource_tag_relations rtr ON r.id = rtr.resource_id
                    INNER JOIN resource_tags rt ON rtr.tag_id = rt.id
                `;
                whereConditions.push(`rt.name IN (${tagArray.map(() => '?').join(',')})`);
                queryParams.push(...tagArray);
            }

            const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

            // Main query
            const query = `
                SELECT DISTINCT
                    r.*,
                    rc.name as category_name,
                    rc.color as category_color,
                    rc.icon as category_icon,
                    GROUP_CONCAT(DISTINCT rt.name) as tags,
                    COUNT(DISTINCT uri.id) as interaction_count,
                    AVG(CASE WHEN uri.interaction_type = 'rating' THEN uri.rating_value END) as avg_rating
                FROM resources r
                LEFT JOIN resource_categories rc ON r.category_id = rc.id
                LEFT JOIN resource_tag_relations rtr ON r.id = rtr.resource_id
                LEFT JOIN resource_tags rt ON rtr.tag_id = rt.id
                LEFT JOIN user_resource_interactions uri ON r.id = uri.resource_id
                ${tagJoin}
                ${whereClause}
                GROUP BY r.id
                ORDER BY r.${sort} ${order}
                LIMIT ? OFFSET ?
            `;

            queryParams.push(parseInt(limit), parseInt(offset));

            // Count query for pagination
            const countQuery = `
                SELECT COUNT(DISTINCT r.id) as total
                FROM resources r
                LEFT JOIN resource_categories rc ON r.category_id = rc.id
                ${tagJoin}
                ${whereClause}
            `;

            const [resources] = await db.execute(query, queryParams);
            const [countResult] = await db.execute(countQuery, queryParams.slice(0, -2));

            const total = countResult[0].total;
            const totalPages = Math.ceil(total / limit);

            res.json({
                success: true,
                data: {
                    resources,
                    pagination: {
                        currentPage: parseInt(page),
                        totalPages,
                        totalItems: total,
                        itemsPerPage: parseInt(limit)
                    }
                }
            });
        } catch (error) {
            console.error('Error fetching resources:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching resources',
                error: error.message
            });
        }
    }

    // Get single resource by ID
    async getResourceById(req, res) {
        try {
            const { id } = req.params;
            const userId = req.user?.id;

            const query = `
                SELECT 
                    r.*,
                    rc.name as category_name,
                    rc.color as category_color,
                    rc.icon as category_icon,
                    GROUP_CONCAT(DISTINCT rt.name) as tags,
                    AVG(CASE WHEN uri.interaction_type = 'rating' THEN uri.rating_value END) as avg_rating,
                    COUNT(CASE WHEN uri.interaction_type = 'rating' THEN 1 END) as rating_count
                FROM resources r
                LEFT JOIN resource_categories rc ON r.category_id = rc.id
                LEFT JOIN resource_tag_relations rtr ON r.id = rtr.resource_id
                LEFT JOIN resource_tags rt ON rtr.tag_id = rt.id
                LEFT JOIN user_resource_interactions uri ON r.id = uri.resource_id
                WHERE r.id = ? AND r.is_active = 1
                GROUP BY r.id
            `;

            const [results] = await db.execute(query, [id]);

            if (results.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Resource not found'
                });
            }

            const resource = results[0];

            // Get user interactions if user is authenticated
            if (userId) {
                const interactionQuery = `
                    SELECT interaction_type, rating_value
                    FROM user_resource_interactions
                    WHERE user_id = ? AND resource_id = ?
                `;
                const [interactions] = await db.execute(interactionQuery, [userId, id]);
                resource.userInteractions = interactions;
            }

            // Increment view count
            await db.execute(
                'UPDATE resources SET view_count = view_count + 1 WHERE id = ?',
                [id]
            );

            // Record view interaction if user is authenticated
            if (userId) {
                await db.execute(
                    `INSERT INTO user_resource_interactions (user_id, resource_id, interaction_type)
                     VALUES (?, ?, 'view')
                     ON DUPLICATE KEY UPDATE created_at = CURRENT_TIMESTAMP`,
                    [userId, id]
                );
            }

            res.json({
                success: true,
                data: resource
            });
        } catch (error) {
            console.error('Error fetching resource:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching resource',
                error: error.message
            });
        }
    }

    // Create new resource (admin only)
    async createResource(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    message: 'Validation failed',
                    errors: errors.array()
                });
            }

            const {
                title,
                description,
                content,
                resource_type,
                category_id,
                url,
                file_path,
                image_url,
                author,
                duration_minutes,
                difficulty_level,
                is_featured,
                tags
            } = req.body;

            // Insert resource
            const [result] = await db.execute(
                `INSERT INTO resources 
                (title, description, content, resource_type, category_id, url, file_path, 
                 image_url, author, duration_minutes, difficulty_level, is_featured)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [title, description, content, resource_type, category_id, url, file_path,
                 image_url, author, duration_minutes, difficulty_level, is_featured || false]
            );

            const resourceId = result.insertId;

            // Add tags if provided
            if (tags && Array.isArray(tags)) {
                for (const tagName of tags) {
                    // Create tag if it doesn't exist
                    await db.execute(
                        'INSERT IGNORE INTO resource_tags (name) VALUES (?)',
                        [tagName]
                    );

                    // Get tag ID
                    const [tagResult] = await db.execute(
                        'SELECT id FROM resource_tags WHERE name = ?',
                        [tagName]
                    );

                    // Link resource to tag
                    await db.execute(
                        'INSERT INTO resource_tag_relations (resource_id, tag_id) VALUES (?, ?)',
                        [resourceId, tagResult[0].id]
                    );
                }
            }

            res.status(201).json({
                success: true,
                message: 'Resource created successfully',
                data: { id: resourceId }
            });
        } catch (error) {
            console.error('Error creating resource:', error);
            res.status(500).json({
                success: false,
                message: 'Error creating resource',
                error: error.message
            });
        }
    }

    // Get categories
    async getCategories(req, res) {
        try {
            const query = `
                SELECT 
                    rc.*,
                    COUNT(r.id) as resource_count
                FROM resource_categories rc
                LEFT JOIN resources r ON rc.id = r.category_id AND r.is_active = 1
                WHERE rc.is_active = 1
                GROUP BY rc.id
                ORDER BY rc.sort_order, rc.name
            `;

            const [categories] = await db.execute(query);

            res.json({
                success: true,
                data: categories
            });
        } catch (error) {
            console.error('Error fetching categories:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching categories',
                error: error.message
            });
        }
    }

    // Get tags
    async getTags(req, res) {
        try {
            const query = `
                SELECT 
                    rt.*,
                    COUNT(r.id) as resource_count
                FROM resource_tags rt
                LEFT JOIN resource_tag_relations rtr ON rt.id = rtr.tag_id
                LEFT JOIN resources r ON rtr.resource_id = r.id AND r.is_active = 1
                GROUP BY rt.id
                HAVING resource_count > 0
                ORDER BY rt.name
            `;

            const [tags] = await db.execute(query);

            res.json({
                success: true,
                data: tags
            });
        } catch (error) {
            console.error('Error fetching tags:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching tags',
                error: error.message
            });
        }
    }

    // Toggle favorite
    async toggleFavorite(req, res) {
        try {
            const { id } = req.params;
            const userId = req.user.id;

            // Check if already favorited
            const [existing] = await db.execute(
                `SELECT id FROM user_resource_interactions 
                 WHERE user_id = ? AND resource_id = ? AND interaction_type = 'favorite'`,
                [userId, id]
            );

            if (existing.length > 0) {
                // Remove favorite
                await db.execute(
                    `DELETE FROM user_resource_interactions 
                     WHERE user_id = ? AND resource_id = ? AND interaction_type = 'favorite'`,
                    [userId, id]
                );

                res.json({
                    success: true,
                    message: 'Removed from favorites',
                    favorited: false
                });
            } else {
                // Add favorite
                await db.execute(
                    `INSERT INTO user_resource_interactions (user_id, resource_id, interaction_type)
                     VALUES (?, ?, 'favorite')`,
                    [userId, id]
                );

                res.json({
                    success: true,
                    message: 'Added to favorites',
                    favorited: true
                });
            }
        } catch (error) {
            console.error('Error toggling favorite:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating favorite status',
                error: error.message
            });
        }
    }

    // Rate resource
    async rateResource(req, res) {
        try {
            const { id } = req.params;
            const { rating } = req.body;
            const userId = req.user.id;

            if (!rating || rating < 1 || rating > 5) {
                return res.status(400).json({
                    success: false,
                    message: 'Rating must be between 1 and 5'
                });
            }

            // Insert or update rating
            await db.execute(
                `INSERT INTO user_resource_interactions (user_id, resource_id, interaction_type, rating_value)
                 VALUES (?, ?, 'rating', ?)
                 ON DUPLICATE KEY UPDATE rating_value = ?, created_at = CURRENT_TIMESTAMP`,
                [userId, id, rating, rating]
            );

            // Update resource average rating
            const [avgResult] = await db.execute(
                `SELECT AVG(rating_value) as avg_rating
                 FROM user_resource_interactions
                 WHERE resource_id = ? AND interaction_type = 'rating'`,
                [id]
            );

            await db.execute(
                'UPDATE resources SET rating = ? WHERE id = ?',
                [avgResult[0].avg_rating || 0, id]
            );

            res.json({
                success: true,
                message: 'Rating submitted successfully',
                averageRating: avgResult[0].avg_rating
            });
        } catch (error) {
            console.error('Error rating resource:', error);
            res.status(500).json({
                success: false,
                message: 'Error submitting rating',
                error: error.message
            });
        }
    }

    // Get user's favorite resources
    async getUserFavorites(req, res) {
        try {
            const userId = req.user.id;
            const { page = 1, limit = 12 } = req.query;
            const offset = (page - 1) * limit;

            const query = `
                SELECT 
                    r.*,
                    rc.name as category_name,
                    rc.color as category_color,
                    rc.icon as category_icon,
                    GROUP_CONCAT(DISTINCT rt.name) as tags,
                    uri.created_at as favorited_at
                FROM resources r
                INNER JOIN user_resource_interactions uri ON r.id = uri.resource_id
                LEFT JOIN resource_categories rc ON r.category_id = rc.id
                LEFT JOIN resource_tag_relations rtr ON r.id = rtr.resource_id
                LEFT JOIN resource_tags rt ON rtr.tag_id = rt.id
                WHERE uri.user_id = ? AND uri.interaction_type = 'favorite' AND r.is_active = 1
                GROUP BY r.id
                ORDER BY uri.created_at DESC
                LIMIT ? OFFSET ?
            `;

            const [favorites] = await db.execute(query, [userId, parseInt(limit), parseInt(offset)]);

            // Get total count
            const [countResult] = await db.execute(
                `SELECT COUNT(*) as total
                 FROM user_resource_interactions uri
                 INNER JOIN resources r ON uri.resource_id = r.id
                 WHERE uri.user_id = ? AND uri.interaction_type = 'favorite' AND r.is_active = 1`,
                [userId]
            );

            const total = countResult[0].total;
            const totalPages = Math.ceil(total / limit);

            res.json({
                success: true,
                data: {
                    resources: favorites,
                    pagination: {
                        currentPage: parseInt(page),
                        totalPages,
                        totalItems: total,
                        itemsPerPage: parseInt(limit)
                    }
                }
            });
        } catch (error) {
            console.error('Error fetching user favorites:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching favorites',
                error: error.message
            });
        }
    }
}

module.exports = new ResourceController();
