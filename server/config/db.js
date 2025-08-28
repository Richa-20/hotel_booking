
import mongoose from "mongoose";
import config from "./config.js";

const connectDB = async () => {
    try {
        if (!config.mongodb_LINK) {
            throw new Error('MongoDB connection string is not defined in environment variables');
        }

        await mongoose.connect(config.mongodb_LINK);
        console.log('MongoDB connected successfully!');
        return true;
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
        throw error;
    }
}


export default connectDB