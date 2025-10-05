import * as fs from "fs"
import * as multer from "multer"
import * as path from "path"

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Determine folder based on request path or file type
        let uploadDir = 'uploads/general'; // Default

        if (req.path.includes('/img')) {
            uploadDir = 'uploads/imgs';
        } else if (req.path.includes('/video')) {
            uploadDir = 'uploads/videos';
        } else if (req.path.includes('/document')) {
            uploadDir = 'uploads/documents';
        } else if (req.path.includes('/large-file')) {
            uploadDir = 'uploads/large-file';
        }

        // Create directory if it doesn't exist
        try {
            fs.mkdirSync(uploadDir, { recursive: true });
        } catch (error) {
            console.log('Directory already exists or creation failed:', error.message);
        }

        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9) + '-' + file.originalname
        cb(null, uniqueSuffix)
    }
})

export { storage }