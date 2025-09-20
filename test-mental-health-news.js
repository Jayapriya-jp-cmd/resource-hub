require('dotenv').config();
const axios = require('axios');

async function testMentalHealthNews() {
    console.log('🧪 Testing Mental Health Specific News...\n');

    const queries = [
        'anxiety depression treatment',
        'mental health therapy',
        'stress management wellness',
        'meditation mindfulness'
    ];

    for (const query of queries) {
        try {
            console.log(`\n📰 Testing query: "${query}"`);
            
            const response = await axios.get('https://newsapi.org/v2/everything', {
                params: {
                    q: query,
                    language: 'en',
                    sortBy: 'relevancy',
                    pageSize: 2,
                    apiKey: process.env.NEWS_API_KEY
                }
            });

            console.log(`Found ${response.data.articles.length} articles`);
            
            response.data.articles.forEach((article, index) => {
                console.log(`${index + 1}. ${article.title}`);
                console.log(`   Source: ${article.source.name}`);
            });

        } catch (error) {
            console.error(`❌ Error with query "${query}":`, error.response?.data || error.message);
        }
    }
}

testMentalHealthNews();
