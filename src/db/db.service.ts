import { Inject, Injectable } from '@nestjs/common';
import { access, readFile, writeFile } from 'fs/promises';
import type { DbModuleOptions } from './db.module';

@Injectable()
export class DbService {

    @Inject('OPTIONS')
    private options: DbModuleOptions

    async write(obj: Record<string, any>) { //save database options
        await writeFile(this.options.path, JSON.stringify(obj || []), {
            encoding: 'utf-8'
        })
    }

    async read() {
        const filePath = this.options.path;
        try {
            await access(filePath)
            const data = await readFile(filePath, {
                encoding: 'utf-8'
            })
            const parsed = JSON.parse(data)
            // Đảm bảo trả về array
            return Array.isArray(parsed) ? parsed : []
        } catch (error) {
            // File không tồn tại hoặc lỗi đọc -> trả về array rỗng
            return []
        }
    }
}
