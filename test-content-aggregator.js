require('dotenv').config();
const contentAggregatorService = require('./services/contentAggregatorService');

async function testContentAggregator() {
    console.log('🧪 Testing Content Aggregator...\n');

    try {
        const userProfile = {
            preferredCategories: [{ categoryName: 'anxiety' }]
        };

        console.log('Fetching AI generated content...');
        const content = await contentAggregatorService.fetchAIGeneratedContent(userProfile, 6);
        
        console.log('✅ Content fetched:', content.length, 'items');
        
        content.forEach((item, index) => {
            console.log(`${index + 1}. [${item.resource_type}] ${item.title} - ${item.source}`);
        });

    } catch (error) {
        console.error('❌ Error testing content aggregator:', error);
    }
}

testContentAggregator();
