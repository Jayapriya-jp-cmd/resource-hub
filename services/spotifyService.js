const axios = require('axios');

class SpotifyService {
    constructor() {
        this.clientId = process.env.SPOTIFY_CLIENT_ID;
        this.clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
        this.accessToken = null;
        this.tokenExpiry = null;
    }

    async getAccessToken() {
        try {
            if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
                return this.accessToken;
            }

            const auth = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');
            
            const response = await axios.post('https://accounts.spotify.com/api/token', 
                'grant_type=client_credentials',
                {
                    headers: {
                        'Authorization': `Basic ${auth}`,
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                }
            );

            this.accessToken = response.data.access_token;
            this.tokenExpiry = Date.now() + (response.data.expires_in * 1000);
            
            return this.accessToken;
        } catch (error) {
            console.error('Error getting Spotify access token:', error);
            return null;
        }
    }

    async searchTracks(query, limit = 10) {
        try {
            const token = await this.getAccessToken();
            if (!token) return [];
            
            const response = await axios.get('https://api.spotify.com/v1/search', {
                params: {
                    q: query,
                    type: 'track',
                    limit: limit,
                    market: 'US'
                },
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            return response.data.tracks.items;
        } catch (error) {
            console.error('Error searching Spotify tracks:', error);
            return [];
        }
    }

    isConfigured() {
        return this.clientId && this.clientSecret && 
               this.clientId !== 'your_actual_client_id_from_spotify' &&
               this.clientSecret !== 'your_actual_client_secret_from_spotify';
    }
}

module.exports = new SpotifyService();
