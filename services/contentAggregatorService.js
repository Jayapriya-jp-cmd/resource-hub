const axios = require('axios');
const spotifyService = require('./spotifyService');

class ContentAggregatorService {
    constructor() {
        this.cache = new Map();
        this.cacheTTL = 3600000; // 1 hour
    }

    async fetchAIGeneratedContent(userProfile, limit = 15) {
        try {
            const totalLimit = limit;
            const articleLimit = Math.ceil(totalLimit * 0.4);
            const videoLimit = Math.ceil(totalLimit * 0.4);
            const musicLimit = Math.ceil(totalLimit * 0.2);

            const queries = this.generateQueriesFromProfile(userProfile);
            
            const [articles, videos, music] = await Promise.all([
                this.fetchMentalHealthArticles(queries.article, articleLimit),
                this.fetchMentalHealthVideos(queries.video, videoLimit),
                this.fetchMentalHealthMusic(queries.music, musicLimit)
            ]);

            const allContent = [...articles, ...videos, ...music];
            return this.shuffleArray(allContent).slice(0, totalLimit);
        } catch (error) {
            console.error('Error fetching AI generated content:', error);
            return this.getAllMockContent(limit);
        }
    }

    async fetchMentalHealthArticles(query = 'mental health', limit = 10) {
        try {
            const articles = await this.fetchFromNewsAPI(query, limit);
            
            if (!articles || articles.length === 0) {
                return this.getMockArticles(query, limit);
            }

            return articles.map((article, index) => ({
                id: `news_${Date.now()}_${index}`,
                title: article.title || 'Untitled Article',
                description: article.description || 'No description available',
                content: article.content || article.description || 'Content not available',
                url: article.url || '#',
                author: article.author || 'Unknown Author',
                resource_type: 'article',
                category_id: this.classifyMentalHealthCategory(article.title + ' ' + article.description),
                difficulty_level: 'intermediate',
                external_id: article.url,
                image_url: article.urlToImage || process.env.DEFAULT_ARTICLE_IMAGE,
                published_date: new Date(article.publishedAt || Date.now()),
                source: article.source?.name || 'News Source',
                is_active: 1,
                view_count: Math.floor(Math.random() * 1000),
                rating: Math.random() * 2 + 3,
                rating_count: Math.floor(Math.random() * 50) + 10
            }));
        } catch (error) {
            console.error('Error fetching articles:', error);
            return this.getMockArticles(query, limit);
        }
    }

    async fetchMentalHealthVideos(query = 'mental health meditation', limit = 10) {
        try {
            const videos = await this.fetchFromYouTubeAPI(query, limit);
            
            return videos.map(video => ({
                id: `video_${video.id}`,
                title: video.snippet.title,
                description: video.snippet.description.substring(0, 500),
                content: `Video duration: ${this.parseDuration(video.contentDetails?.duration)}`,
                url: `https://www.youtube.com/watch?v=${video.id}`,
                author: video.snippet.channelTitle,
                resource_type: 'video',
                category_id: this.classifyMentalHealthCategory(video.snippet.title),
                difficulty_level: 'beginner',
                external_id: video.id,
                image_url: video.snippet.thumbnails?.high?.url,
                published_date: new Date(video.snippet.publishedAt),
                source: 'YouTube',
                is_active: 1,
                view_count: parseInt(video.statistics?.viewCount) || 0,
                rating: 4.5,
                rating_count: parseInt(video.statistics?.commentCount) || 0
            }));
        } catch (error) {
            console.error('Error fetching videos:', error);
            return this.getMockVideos(query, limit);
        }
    }

    async fetchMentalHealthMusic(query = 'meditation relaxation', limit = 10) {
        try {
            const musicTracks = await this.fetchFromSpotifyAPI(query, limit);
            
            return musicTracks.map(track => ({
                id: `audio_${track.id}`,
                title: track.name,
                description: `${track.artists.map(a => a.name).join(', ')} - Relaxation music`,
                content: `Duration: ${Math.floor(track.duration_ms / 60000)}:${String(Math.floor((track.duration_ms % 60000) / 1000)).padStart(2, '0')}`,
                url: track.external_urls?.spotify,
                author: track.artists.map(a => a.name).join(', '),
                resource_type: 'audio',
                category_id: 4,
                difficulty_level: 'beginner',
                external_id: track.id,
                image_url: track.album?.images?.[0]?.url,
                published_date: new Date(),
                source: 'Spotify',
                is_active: 1,
                view_count: track.popularity || 0,
                rating: Math.min(track.popularity / 20, 5),
                rating_count: 1
            }));
        } catch (error) {
            console.error('Error fetching music:', error);
            return this.getMockMusic(query, limit);
        }
    }

    async fetchFromNewsAPI(query, limit) {
        try {
            const API_KEY = process.env.NEWS_API_KEY;
            if (!API_KEY) return [];

            const response = await axios.get('https://newsapi.org/v2/everything', {
                params: {
                    q: query,
                    language: 'en',
                    sortBy: 'relevancy',
                    pageSize: limit,
                    apiKey: API_KEY
                },
                timeout: 10000
            });

            return response.data.articles || [];
        } catch (error) {
            console.error('NewsAPI error:', error);
            return [];
        }
    }

    async fetchFromYouTubeAPI(query, limit) {
        try {
            const API_KEY = process.env.YOUTUBE_API_KEY;
            if (!API_KEY) return this.getMockVideos(query, limit);

            const searchResponse = await axios.get('https://www.googleapis.com/youtube/v3/search', {
                params: {
                    part: 'snippet',
                    q: query,
                    type: 'video',
                    maxResults: limit,
                    key: API_KEY
                }
            });

            const videoIds = searchResponse.data.items.map(item => item.id.videoId).join(',');
            
            const detailsResponse = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
                params: {
                    part: 'snippet,contentDetails,statistics',
                    id: videoIds,
                    key: API_KEY
                }
            });

            return detailsResponse.data.items || [];
        } catch (error) {
            console.error('YouTube API error:', error);
            return this.getMockVideos(query, limit);
        }
    }

    async fetchFromSpotifyAPI(query, limit) {
        try {
            if (!spotifyService.isConfigured()) {
                return this.getMockMusic(query, limit);
            }

            const tracks = await spotifyService.searchTracks(`${query} meditation`, limit);
            return tracks || [];
        } catch (error) {
            console.error('Spotify API error:', error);
            return this.getMockMusic(query, limit);
        }
    }

    // Helper methods
    classifyMentalHealthCategory(text) {
        const keywords = {
            1: ['depression', 'sad', 'mood'],
            2: ['anxiety', 'stress', 'worry'],
            3: ['therapy', 'counseling'],
            4: ['meditation', 'mindfulness'],
            5: ['wellness', 'health']
        };

        const lowerText = text.toLowerCase();
        for (const [categoryId, terms] of Object.entries(keywords)) {
            if (terms.some(term => lowerText.includes(term))) {
                return parseInt(categoryId);
            }
        }
        return 4;
    }

    generateQueriesFromProfile(userProfile) {
        const topCategory = userProfile?.preferredCategories?.[0]?.categoryName || 'mental health';
        
        return {
            article: `${topCategory} mental health tips`,
            video: `${topCategory} meditation therapy`,
            music: `relaxation ${topCategory} music`
        };
    }

    getAllMockContent(limit) {
        const articles = this.getMockArticles('mental health', Math.ceil(limit * 0.4));
        const videos = this.getMockVideos('meditation', Math.ceil(limit * 0.4));
        const music = this.getMockMusic('relaxation', Math.ceil(limit * 0.2));
        
        return [...articles, ...videos, ...music].slice(0, limit);
    }

    getMockArticles(query, limit) {
        return Array.from({ length: Math.min(limit, 3) }, (_, i) => ({
            id: `mock_article_${i}`,
            title: `Understanding Mental Health: Guide ${i + 1}`,
            description: 'Learn about mental health strategies and coping mechanisms.',
            content: 'Comprehensive guide to mental wellness...',
            url: 'https://example.com/article',
            author: 'Dr. Sample',
            resource_type: 'article',
            category_id: 2,
            difficulty_level: 'intermediate',
            external_id: `mock_${i}`,
            image_url: process.env.DEFAULT_ARTICLE_IMAGE,
            published_date: new Date(),
            source: 'Mental Health Today',
            is_active: 1,
            view_count: 100,
            rating: 4.5,
            rating_count: 10
        }));
    }

    getMockVideos(query, limit) {
        return Array.from({ length: Math.min(limit, 3) }, (_, i) => ({
            id: `mock_video_${i}`,
            title: `Guided Meditation ${i + 1}`,
            description: 'A calming meditation session for stress relief.',
            content: 'Video duration: 10:00',
            url: 'https://youtube.com/watch?v=example',
            author: 'Meditation Channel',
            resource_type: 'video',
            category_id: 4,
            difficulty_level: 'beginner',
            external_id: `mock_video_${i}`,
            image_url: process.env.DEFAULT_VIDEO_IMAGE,
            published_date: new Date(),
            source: 'YouTube',
            is_active: 1,
            view_count: 1000,
            rating: 4.8,
            rating_count: 50
        }));
    }

    getMockMusic(query, limit) {
        return Array.from({ length: Math.min(limit, 2) }, (_, i) => ({
            id: `mock_audio_${i}`,
            title: `Relaxing Sounds ${i + 1}`,
            description: 'Peaceful music for meditation and relaxation.',
            content: 'Duration: 15:00',
            url: 'https://open.spotify.com/track/example',
            author: 'Nature Sounds',
            resource_type: 'audio',
            category_id: 4,
            difficulty_level: 'beginner',
            external_id: `mock_audio_${i}`,
            image_url: process.env.DEFAULT_AUDIO_IMAGE,
            published_date: new Date(),
            source: 'Spotify',
            is_active: 1,
            view_count: 500,
            rating: 4.6,
            rating_count: 20
        }));
    }

    parseDuration(duration) {
        if (!duration) return '0:00';
        const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
        if (!match) return '0:00';
        
        const hours = (match[1] || '').replace('H', '');
        const minutes = (match[2] || '').replace('M', '');
        const seconds = (match[3] || '').replace('S', '');
        
        if (hours) {
            return `${hours}:${minutes.padStart(2, '0')}:${seconds.padStart(2, '0')}`;
        }
        return `${minutes || '0'}:${seconds.padStart(2, '0')}`;
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
}

module.exports = new ContentAggregatorService();
