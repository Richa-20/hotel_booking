import dotenv from 'dotenv';
dotenv.config();
const config = {
    port: process.env.PORT || 3000,
    
    // mongodb_LINK :'mongodb://localhost:27017/real_estate',
    private_key: process.env.PRIVATE_KEY,
    mongodb_LINK: process.env.MONGODB_LINK,
    SITE_URL: process.env.SITE_URL,
    EMAIL_USER: process.env.EMAIL_USER
    
}

export default config
