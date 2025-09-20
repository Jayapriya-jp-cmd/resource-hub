require('dotenv').config();
const axios = require('axios');

async function testNewsAPI() {
    console.log('🧪 Testing NewsAPI directly...\n');

    try {
        const API_KEY = process.env.NEWS_API_KEY;
        console.log('API Key:', API_KEY ? 'Present' : 'Missing');

        const response = await axios.get('https://newsapi.org/v2/everything', {
            params: {
                q: 'mental health',
                language: 'en',
                sortBy: 'relevancy',
                pageSize: 3,
                apiKey: API_KEY
            }
        });

        console.log('✅ NewsAPI Response Status:', response.status);
        console.log('Articles found:', response.data.articles.length);
        
        response.data.articles.forEach((article, index) => {
            console.log(`\n${index + 1}. ${article.title}`);
            console.log(`   Source: ${article.source.name}`);
            console.log(`   URL: ${article.url}`);
            console.log(`   Published: ${article.publishedAt}`);
        });

    } catch (error) {
        console.error('❌ NewsAPI Error:', error.response?.data || error.message);
    }
}

testNewsAPI();
