const axios = require('axios');

async function testRecommendationEndpoints() {
    console.log('🧪 Testing recommendation endpoints...\n');

    const baseURL = 'http://localhost:5000/api';

    try {
        // Test AI recommendations
        console.log('🤖 Testing AI recommendations...');
        const aiResponse = await axios.get(`${baseURL}/recommendations/ai`, {
            params: {
                userId: 1,
                limit: 5,
                includeExternal: true
            }
        });
        console.log('✅ AI recommendations working:', aiResponse.data.data.length, 'items');
        console.log('External content:', aiResponse.data.meta.externalCount);
        console.log('Internal content:', aiResponse.data.meta.internalCount);

        // Test regular resources
        console.log('\n📚 Testing regular resources...');
        const resourcesResponse = await axios.get(`${baseURL}/resources`);
        console.log('✅ Resources working:', resourcesResponse.data.data.length, 'items');

        // Test categories
        console.log('\n📁 Testing categories...');
        const categoriesResponse = await axios.get(`${baseURL}/resources/categories`);
        console.log('✅ Categories working:', categoriesResponse.data.data.length, 'items');

        console.log('\n🏁 All endpoints working!');

    } catch (error) {
        console.error('❌ Error testing endpoints:', error.response?.data || error.message);
    }
}

testRecommendationEndpoints();
