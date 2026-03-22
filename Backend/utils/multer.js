const multer = require('multer');
const path = require('path');

module.exports = multer({
    storage: multer.diskStorage({}),
    fileFilter: (req, file, cb) => {
        let ext = path.extname(file.originalname);
        if(ext !== ".jpg" && ext !== ".jpeg" && ext !== ".png" && ext !== ".gif" && 
           ext !== ".mp4" && ext !== ".avi" && ext !== ".mov" && ext !== ".wmv" && 
           ext !== ".mkv" && ext !== ".flv" && ext !== ".webm"){
            cb(new Error("File type is not supported"), false);
            return;
        }
        cb(null, true);
    }
}); 