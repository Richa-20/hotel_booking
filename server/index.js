import express from 'express';
const app = express();
import dotenv from 'dotenv'
dotenv.config()
import config from "./config/config.js"
import connectDB from "./config/db.js";
app.use(express.json());


app.get('/', (req, res) => {
    res.send('Hello World');
});

app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`)
    connectDB()
});
