import { Controller, Post, UploadedFile, UseInterceptors, BadRequestException, Param, UploadedFiles, Body, Get, Query } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { storage } from './oos';
import * as path from 'path';
import * as fs from 'fs';

@Controller('upload')
export class UploadController {

    @Post('img')
    @UseInterceptors(FileInterceptor('file', {
        dest: 'uploads/imgs',
        storage: storage,
        limits: {
            fileSize: 1024 * 1024 * 25 // 3MB
        },
        fileFilter(req, file, cb) {
            const extName = path.extname(file.originalname);
            if (['.jpg', '.png', '.gif'].includes(extName)) {
                cb(null, true);
            } else {
                cb(new BadRequestException("Upload file Error!"), false);
            }
        }
    }))
    uploadimg(@UploadedFile() file: Express.Multer.File) {
        console.log('Uploaded file:', file.path);
        return {
            message: 'img uploaded successfully',
            path: file.path,
            filename: file.filename,
            originalName: file.originalname,
            size: file.size
        };
    }

    @Post('video')
    @UseInterceptors(FileInterceptor('file', {
        dest: 'uploads/videos',
        storage: storage,
        limits: {
            fileSize: 1024 * 1024 * 100 // 100MB cho video
        },
        fileFilter(req, file, cb) {
            const extName = path.extname(file.originalname).toLowerCase();
            if (['.mp4', '.avi', '.mov', '.mkv', '.webm'].includes(extName)) {
                cb(null, true);
            } else {
                cb(new BadRequestException("Only video files are allowed!"), false);
            }
        }
    }))
    uploadVideo(@UploadedFile() file: Express.Multer.File) {
        console.log('Uploaded video:', file.path);
        return {
            message: 'Video uploaded successfully',
            path: file.path,
            filename: file.filename,
            originalName: file.originalname,
            size: file.size,
            type: 'video'
        };
    }

    @Post('document')
    @UseInterceptors(FileInterceptor('file', {
        dest: 'uploads/documents',
        storage: storage,
        limits: {
            fileSize: 1024 * 1024 * 10 // 10MB cho document
        },
        fileFilter(req, file, cb) {
            const extName = path.extname(file.originalname).toLowerCase();
            if (['.pdf', '.doc', '.docx', '.txt', '.xlsx'].includes(extName)) {
                cb(null, true);
            } else {
                cb(new BadRequestException("Only document files are allowed!"), false);
            }
        }
    }))
    uploadDocument(@UploadedFile() file: Express.Multer.File) {
        return {
            message: 'Document uploaded successfully',
            path: file.path,
            filename: file.filename,
            originalName: file.originalname,
            size: file.size,
            type: 'document'
        };
    }

    @Post('large-file')
    @UseInterceptors(FilesInterceptor('files', 20, {
        dest: 'uploads/large-file',
        storage: storage,
        limits: {
            fileSize: 1024 * 1024 * 1024 * 1
        },
        // fileFilter(req, file, cb) {
        //     const extName = path.extname(file.originalname).toLowerCase();
        //     if (['.pdf', '.doc', '.docx', '.txt', '.xlsx'].includes(extName)) {
        //         cb(null, true);
        //     } else {
        //         cb(new BadRequestException("Only document files are allowed!"), false);
        //     }
        // }
    }))
    uploadLargeFile(@UploadedFiles() files: Array<Express.Multer.File>, @Body() body: { name: string }) {
        console.log('Uploaded file body: ', body)
        console.log('Upload files:', files)

        //1. Get filename
        const filename = body.name.match(/(.+)-\d+$/)?.[1] ?? body.name;
        const nameDir = 'uploads/large-file/chunks-' + filename

        //2. Mkdir
        if (!fs.existsSync(nameDir)) {
            fs.mkdirSync(nameDir)
        }

        //3.cp
        fs.cpSync(files[0].path, nameDir + '/' + body.name)

        //4. remove Temp File
        fs.rmSync(files[0].path)
    }

    @Get('merge/:file')
    mergeFile(
        @Param("file") filename: string,
    ) {
        const nameDir = 'uploads/large-file/chunks-' + filename;

        const files = fs.readdirSync(nameDir)

        let startPos = 0, countFile = 0

        files.map(file => {
            const filePath = nameDir + '/' + file
            console.log(filePath)

            const streamFile = fs.createReadStream(filePath)
            streamFile.pipe(fs.createWriteStream('uploads/large-file/' + filename, {
                start: startPos
            })).on('finish', () => {
                countFile++
                if (files.length === countFile) {
                    fs.rm(nameDir, {
                        recursive: true
                    }, () => { })
                }
            })

            startPos += fs.statSync(filePath).size
        })
    }


    @Post('type/:type')
    @UseInterceptors(FileInterceptor('file', {
        storage: storage,
        limits: {
            fileSize: 1024 * 1024 * 200 // 200MB max
        },
        fileFilter(req, file, cb) {
            const uploadType = req.params.type;
            const extName = path.extname(file.originalname).toLowerCase();

            const allowedTypes = {
                'img': ['.jpg', '.png', '.gif'],
                'video': ['.mp4', '.avi', '.mov', '.mkv', '.webm'],
                'document': ['.pdf', '.doc', '.docx', '.txt', '.xlsx'],
                'audio': ['.mp3', '.wav', '.flac', '.aac']
            };

            if (allowedTypes[uploadType]?.includes(extName)) {
                cb(null, true);
            } else {
                cb(new BadRequestException(`Invalid file type for ${uploadType} upload!`), false);
            }
        }
    }))
    uploadByType(
        @Param('type') type: string,
        @UploadedFile() file: Express.Multer.File
    ) {
        return {
            message: `${type} uploaded successfully`,
            type: type,
            path: file.path,
            filename: file.filename,
            originalName: file.originalname,
            size: file.size
        };
    }
}