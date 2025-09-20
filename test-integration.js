require('dotenv').config();
const axios = require('axios');

async function testIntegration() {
    console.log('🧪 Testing Resource Hub Integration...\n');

    try {
        // Test if server is running
        const healthResponse = await axios.get('http://localhost:5000/');
        console.log('✅ Server is running');

        // Test AI recommendations
        const aiResponse = await axios.get('http://localhost:5000/api/recommendations/ai', {
            params: { limit: 5, includeExternal: true }
        });
        
        console.log('✅ AI Recommendations working');
        console.log('📊 Results:', {
            total: aiResponse.data.data.length,
            external: aiResponse.data.meta.externalCount,
            internal: aiResponse.data.meta.internalCount
        });

        console.log('\n📋 Sample content:');
        aiResponse.data.data.slice(0, 3).forEach((item, index) => {
            console.log(`${index + 1}. [${item.resource_type}] ${item.title} - ${item.source}`);
        });

    } catch (error) {
        console.error('❌ Integration test failed:', error.message);
        if (error.response) {
            console.error('Response:', error.response.data);
        }
    }
}

testIntegration();
