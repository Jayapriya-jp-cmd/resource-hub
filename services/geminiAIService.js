const axios = require('axios');

class GeminiAIService {
    constructor() {
        this.apiKey = process.env.GEMINI_API_KEY;
        this.model = process.env.GEMINI_MODEL || 'gemini-2.0-flash-exp';
        this.baseURL = 'https://generativelanguage.googleapis.com/v1beta';
    }

    // Analyze content for mental health categories
    async analyzeContentCategory(text) {
        try {
            const prompt = `
            Analyze this mental health related text and categorize it into one of these categories:
            1. Depression & Mood Disorders
            2. Anxiety & Stress Management
            3. Therapy & Treatment
            4. Mindfulness & Meditation
            5. Self-Care & Wellness
            6. Sleep & Rest
            7. Exercise & Physical Health

            Text: "${text}"

            Respond with only the category number (1-7) and a brief explanation in this format:
            Category: [number]
            Reason: [brief explanation]
            `;

            const response = await this.generateContent(prompt);
            
            // Parse the response
            const lines = response.split('\n');
            const categoryLine = lines.find(line => line.startsWith('Category:'));
            const reasonLine = lines.find(line => line.startsWith('Reason:'));
            
            const categoryId = categoryLine ? parseInt(categoryLine.split(':')[1].trim()) : 4;
            const reason = reasonLine ? reasonLine.split(':')[1].trim() : 'General mental health content';

            return {
                categoryId: Math.min(Math.max(categoryId, 1), 7),
                reason,
                confidence: 0.85
            };
        } catch (error) {
            console.error('Error analyzing content category:', error);
            return { categoryId: 4, reason: 'Default categorization', confidence: 0.5 };
        }
    }

    // Extract keywords and topics from content
    async extractKeywords(text, maxKeywords = 10) {
        try {
            const prompt = `
            Extract the most relevant mental health keywords from this text. 
            Focus on symptoms, treatments, techniques, emotions, and conditions.
            
            Text: "${text}"
            
            Return exactly ${maxKeywords} keywords in this format:
            1. keyword1
            2. keyword2
            ...
            `;

            const response = await this.generateContent(prompt);
            
            // Parse keywords from numbered list
            const keywords = response
                .split('\n')
                .filter(line => /^\d+\./.test(line.trim()))
                .map(line => line.replace(/^\d+\.\s*/, '').trim())
                .filter(keyword => keyword.length > 0)
                .slice(0, maxKeywords);

            return keywords;
        } catch (error) {
            console.error('Error extracting keywords:', error);
            return [];
        }
    }

    // Generate personalized recommendations based on user profile
    async generatePersonalizedQueries(userProfile) {
        try {
            const prompt = `
            Based on this user's mental health interests and behavior, generate search queries for finding relevant content:
            
            User Profile:
            - Preferred Categories: ${userProfile.preferredCategories?.map(c => c.categoryName).join(', ') || 'General mental health'}
            - Content Types: ${userProfile.preferredTypes?.map(t => t.type).join(', ') || 'All types'}
            - Difficulty Level: ${userProfile.difficultyLevel || 'intermediate'}
            - Engagement Level: ${userProfile.behaviorPattern?.engagementLevel || 'medium'}
            
            Generate 3 search queries in this format:
            Article Query: [query for finding articles]
            Video Query: [query for finding videos]
            Audio Query: [query for finding music/audio content]
            `;

            const response = await this.generateContent(prompt);
            
            // Parse queries
            const lines = response.split('\n');
            const articleQuery = lines.find(line => line.startsWith('Article Query:'))?.split(':')[1]?.trim() || 'mental health wellness';
            const videoQuery = lines.find(line => line.startsWith('Video Query:'))?.split(':')[1]?.trim() || 'meditation relaxation';
            const audioQuery = lines.find(line => line.startsWith('Audio Query:'))?.split(':')[1]?.trim() || 'calming music';

            return {
                article: articleQuery,
                video: videoQuery,
                music: audioQuery
            };
        } catch (error) {
            console.error('Error generating personalized queries:', error);
            return {
                article: 'mental health tips',
                video: 'meditation techniques',
                music: 'relaxation music'
            };
        }
    }

    // Analyze user sentiment and mood from interactions
    async analyzeMoodFromInteractions(interactions) {
        try {
            const recentInteractions = interactions.slice(0, 10);
            const interactionText = recentInteractions
                .map(i => `${i.title}: ${i.description}`)
                .join('\n');

            const prompt = `
            Analyze the mood and mental health state based on these recent content interactions:
            
            ${interactionText}
            
            Provide analysis in this format:
            Mood: [positive/neutral/concerning]
            Interests: [main areas of interest]
            Recommendations: [type of content to recommend]
            Support Level: [low/medium/high - how much support they might need]
            `;

            const response = await this.generateContent(prompt);
            
            // Parse analysis
            const lines = response.split('\n');
            const mood = lines.find(line => line.startsWith('Mood:'))?.split(':')[1]?.trim() || 'neutral';
            const interests = lines.find(line => line.startsWith('Interests:'))?.split(':')[1]?.trim() || 'general wellness';
            const recommendations = lines.find(line => line.startsWith('Recommendations:'))?.split(':')[1]?.trim() || 'balanced content';
            const supportLevel = lines.find(line => line.startsWith('Support Level:'))?.split(':')[1]?.trim() || 'medium';

            return {
                mood,
                interests,
                recommendations,
                supportLevel,
                timestamp: new Date()
            };
        } catch (error) {
            console.error('Error analyzing mood:', error);
            return {
                mood: 'neutral',
                interests: 'general wellness',
                recommendations: 'balanced content',
                supportLevel: 'medium',
                timestamp: new Date()
            };
        }
    }

    // Generate content summaries and insights
    async generateContentInsights(content) {
        try {
            const prompt = `
            Analyze this mental health content and provide insights:
            
            Title: ${content.title}
            Description: ${content.description}
            Type: ${content.resource_type}
            
            Provide insights in this format:
            Key Benefits: [main benefits for mental health]
            Target Audience: [who would benefit most]
            Difficulty Level: [beginner/intermediate/advanced]
            Time Investment: [estimated time needed]
            Mood Impact: [how it might affect mood - uplifting/calming/educational]
            `;

            const response = await this.generateContent(prompt);
            
            // Parse insights
            const lines = response.split('\n');
            const keyBenefits = lines.find(line => line.startsWith('Key Benefits:'))?.split(':')[1]?.trim() || 'General wellness support';
            const targetAudience = lines.find(line => line.startsWith('Target Audience:'))?.split(':')[1]?.trim() || 'General audience';
            const difficultyLevel = lines.find(line => line.startsWith('Difficulty Level:'))?.split(':')[1]?.trim() || 'intermediate';
            const timeInvestment = lines.find(line => line.startsWith('Time Investment:'))?.split(':')[1]?.trim() || 'Variable';
            const moodImpact = lines.find(line => line.startsWith('Mood Impact:'))?.split(':')[1]?.trim() || 'Positive';

            return {
                keyBenefits,
                targetAudience,
                difficultyLevel,
                timeInvestment,
                moodImpact
            };
        } catch (error) {
            console.error('Error generating content insights:', error);
            return {
                keyBenefits: 'Supports mental wellness',
                targetAudience: 'General audience',
                difficultyLevel: 'intermediate',
                timeInvestment: 'Variable',
                moodImpact: 'Positive'
            };
        }
    }

    // Core method to call Gemini API
    async generateContent(prompt, maxTokens = null) {
        try {
            if (!this.apiKey || this.apiKey === 'your_gemini_api_key_here') {
                throw new Error('Gemini API key not configured');
            }

            const url = `${this.baseURL}/models/${this.model}:generateContent?key=${this.apiKey}`;
            
            const requestBody = {
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    maxOutputTokens: maxTokens || parseInt(process.env.GEMINI_MAX_TOKENS) || 1000,
                    temperature: 0.7
                }
            };

            const response = await axios.post(url, requestBody, {
                headers: {
                    'Content-Type': 'application/json'
                },
                timeout: 30000
            });

            if (response.data.candidates && response.data.candidates[0]) {
                return response.data.candidates[0].content.parts[0].text;
            } else {
                throw new Error('No content generated');
            }
        } catch (error) {
            console.error('Gemini API error:', error.response?.data || error.message);
            throw error;
        }
    }

    // Check if API key is configured
    isConfigured() {
        return this.apiKey && this.apiKey !== 'your_gemini_api_key_here';
    }
}

module.exports = new GeminiAIService();
