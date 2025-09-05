import jwt from "jsonwebtoken";
import config from './config.js'

export const setUser = (user) => {
    return jwt.sign(user, config.JWT_SECRET)
}

export const getUser = (token) => {
    if (!token) { return null }
    return jwt.verify(token, config.JWT_SECRET)
}