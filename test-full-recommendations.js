const axios = require('axios');

async function testFullRecommendations() {
    console.log('🎯 Testing Full Recommendation System...\n');

    try {
        // Test AI recommendations endpoint
        console.log('1. Testing AI recommendations endpoint...');
        const response = await axios.get('http://localhost:5000/api/recommendations/ai', {
            params: {
                userId: 1,
                limit: 8,
                includeExternal: true
            }
        });

        console.log('✅ Response Status:', response.status);
        console.log('📊 Results:', {
            totalItems: response.data.data.length,
            externalCount: response.data.meta.externalCount,
            internalCount: response.data.meta.internalCount,
            avgConfidence: response.data.meta.avgConfidence
        });

        console.log('\n📋 Content Summary:');
        const contentTypes = {};
        const sources = {};

        response.data.data.forEach((item, index) => {
            contentTypes[item.resource_type] = (contentTypes[item.resource_type] || 0) + 1;
            sources[item.source] = (sources[item.source] || 0) + 1;
            
            console.log(`${index + 1}. [${item.resource_type}] ${item.title}`);
            console.log(`   Source: ${item.source} | External: ${item.isExternal ? 'Yes' : 'No'}`);
            if (item.reason) console.log(`   Reason: ${item.reason}`);
        });

        console.log('\n📈 Statistics:');
        console.log('Content Types:', contentTypes);
        console.log('Sources:', sources);

    } catch (error) {
        console.error('❌ Error testing recommendations:', error.response?.data || error.message);
    }
}

testFullRecommendations();
