require('dotenv').config();
const contentAggregatorService = require('./services/contentAggregatorService');

async function testContentDetailed() {
    console.log('🧪 Detailed Content Aggregator Test...\n');

    try {
        // Test articles separately
        console.log('1. Testing articles...');
        const articles = await contentAggregatorService.fetchMentalHealthArticles('anxiety', 3);
        console.log('Articles result:', articles.length, 'items');
        if (articles.length > 0) {
            console.log('First article:', articles[0].title, '-', articles[0].source);
        }

        // Test videos separately
        console.log('\n2. Testing videos...');
        const videos = await contentAggregatorService.fetchMentalHealthVideos('meditation', 3);
        console.log('Videos result:', videos.length, 'items');
        if (videos.length > 0) {
            console.log('First video:', videos[0].title, '-', videos[0].source);
        }

        // Test music separately
        console.log('\n3. Testing music...');
        const music = await contentAggregatorService.fetchMentalHealthMusic('relaxation', 2);
        console.log('Music result:', music.length, 'items');
        if (music.length > 0) {
            console.log('First track:', music[0].title, '-', music[0].source);
        }

        // Test combined
        console.log('\n4. Testing combined content...');
        const userProfile = {
            preferredCategories: [{ categoryName: 'anxiety' }]
        };

        const combined = await contentAggregatorService.fetchAIGeneratedContent(userProfile, 6);
        console.log('Combined result:', combined.length, 'items');
        
        combined.forEach((item, index) => {
            console.log(`${index + 1}. [${item.resource_type}] ${item.title} - ${item.source}`);
        });

    } catch (error) {
        console.error('❌ Error in detailed test:', error);
    }
}

testContentDetailed();
