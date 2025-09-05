import multer from 'multer';
import path from 'path'

const MAX_SIZE = 10* 1024 * 1024

const createStorage = (dir) => multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, `./uploads/${dir}`)
    },
    filename: (req, file, cb) => {
        const randomNo = Math.round(Math.random() * 10)
        const newFileName = `${Date.now()}${randomNo}${path.extname(file.originalname)}`;
        cb(null, newFileName)
    }
})
const fileFilter = (req, file, cb) => {
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.mp4']
    const ext = path.extname(file.originalname).toLowerCase()

    if (!allowedExtensions.includes(ext)) { // Check file extension
        return cb( req.session.error = 'only jpg, png, webp are allowed'
        
         , false)
        // return cb(new Error('only jpg, png, webp are allowed'), false)
    }
    cb(null, true)
}

export const upload = multer();

// module.exports = upload;

export const roomImage = multer({
    storage: createStorage('roomImage'),
    limits: { fileSize: MAX_SIZE },
    fileFilter: fileFilter
})