require('dotenv').config();
const axios = require('axios');

async function testAllAPIs() {
    console.log('🧪 Testing all external APIs...\n');

    // Test NewsAPI
    console.log('📰 Testing NewsAPI...');
    try {
        const newsResponse = await axios.get('https://newsapi.org/v2/everything', {
            params: {
                q: 'mental health',
                language: 'en',
                pageSize: 2,
                apiKey: process.env.NEWS_API_KEY
            }
        });
        console.log('✅ NewsAPI working:', newsResponse.data.articles.length, 'articles found');
    } catch (error) {
        console.log('❌ NewsAPI error:', error.response?.data?.message || error.message);
    }

    // Test YouTube API
    console.log('\n🎥 Testing YouTube API...');
    try {
        const youtubeResponse = await axios.get('https://www.googleapis.com/youtube/v3/search', {
            params: {
                part: 'snippet',
                q: 'meditation anxiety',
                type: 'video',
                maxResults: 2,
                key: process.env.YOUTUBE_API_KEY
            }
        });
        console.log('✅ YouTube API working:', youtubeResponse.data.items.length, 'videos found');
    } catch (error) {
        console.log('❌ YouTube API error:', error.response?.data?.error?.message || error.message);
    }

    // Test Spotify API
    console.log('\n🎵 Testing Spotify API...');
    try {
        const auth = Buffer.from(`${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`).toString('base64');
        
        const tokenResponse = await axios.post('https://accounts.spotify.com/api/token', 
            'grant_type=client_credentials',
            {
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }
        );

        const searchResponse = await axios.get('https://api.spotify.com/v1/search', {
            params: {
                q: 'meditation relaxation',
                type: 'track',
                limit: 2
            },
            headers: {
                'Authorization': `Bearer ${tokenResponse.data.access_token}`
            }
        });

        console.log('✅ Spotify API working:', searchResponse.data.tracks.items.length, 'tracks found');
    } catch (error) {
        console.log('❌ Spotify API error:', error.response?.data?.error_description || error.message);
    }

    // Test Gemini API
    console.log('\n🤖 Testing Gemini API...');
    try {
        const geminiResponse = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
                contents: [{
                    parts: [{
                        text: "Say hello in one word"
                    }]
                }]
            },
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );
        console.log('✅ Gemini API working:', geminiResponse.data.candidates[0].content.parts[0].text.trim());
    } catch (error) {
        console.log('❌ Gemini API error:', error.response?.data?.error?.message || error.message);
    }

    console.log('\n🏁 API testing complete!');
}

testAllAPIs();
