const axios = require('axios');

async function debugRecommendations() {
    console.log('🔍 Debugging recommendation endpoints...\n');

    const baseURL = 'http://localhost:5000/api';

    try {
        // Test if server is running
        console.log('1. Testing server health...');
        const healthResponse = await axios.get(`http://localhost:5000/`);
        console.log('✅ Server is running:', healthResponse.data.message);

        // Test recommendation test route
        console.log('\n2. Testing recommendation test route...');
        const testResponse = await axios.get(`${baseURL}/recommendations/test`);
        console.log('✅ Recommendation routes loaded:', testResponse.data.message);

        // Test AI recommendations with detailed error info
        console.log('\n3. Testing AI recommendations...');
        try {
            const aiResponse = await axios.get(`${baseURL}/recommendations/ai`, {
                params: {
                    userId: 1,
                    limit: 5
                }
            });
            console.log('✅ AI recommendations working:', aiResponse.data);
        } catch (aiError) {
            console.log('❌ AI recommendations error:', aiError.response?.data || aiError.message);
            console.log('Error details:', aiError.response?.status, aiError.response?.statusText);
        }

    } catch (error) {
        console.error('❌ Server connection error:', error.message);
        console.log('Make sure your backend server is running on port 5000');
    }
}

debugRecommendations();
