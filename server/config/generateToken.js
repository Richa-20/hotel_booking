import jwt from "jsonwebtoken";
import config from './config.js'

// export const generateToken = (id) => {
//     return jsonwebtoken.sign({ id }, process.env.JWT_SECRET, {
//         expiresIn: "30d",
//     });
// };


export const setUser = (user) => {
    return jwt.sign(user, config.private_key)
}

export const getUser = (token) => {
    if (!token) { return null }
    return jwt.verify(token, config.private_key)
}