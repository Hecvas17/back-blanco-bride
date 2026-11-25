import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { promises as fs } from 'fs';
import { join, resolve } from 'path';

export const MAX_REFERENCIA_BYTES = 10 * 1024 * 1024;
export const REFERENCIA_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export interface ReferenceUploadFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

export interface StoredReferenceFile {
  objectKey: string;
  absolutePath: string;
}

@Injectable()
export class PedidosReferenciasStorageService {
  private readonly root: string;

  constructor(config: ConfigService) {
    this.root = resolve(config.get<string>('REFERENCIAS_DIR') ?? join(process.cwd(), 'uploads', 'referencias'));
  }

  async save(pedidoId: string, file: ReferenceUploadFile): Promise<StoredReferenceFile> {
    await fs.mkdir(this.root, { recursive: true });
    const extension = file.mimetype === 'image/jpeg' ? '.jpg' : file.mimetype === 'image/png' ? '.png' : '.webp';
    const objectKey = join(pedidoId, `${randomUUID()}${extension}`);
    const absolutePath = this.safePath(objectKey);
    await fs.mkdir(resolve(this.root, pedidoId), { recursive: true });
    await fs.writeFile(absolutePath, file.buffer, { flag: 'wx' });
    return { objectKey, absolutePath };
  }

  async read(objectKey: string): Promise<Buffer> {
    try {
      return await fs.readFile(this.safePath(objectKey));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') throw new NotFoundException('Archivo de referencia no encontrado');
      throw error;
    }
  }

  async remove(objectKey: string | null): Promise<void> {
    if (!objectKey) return;
    await fs.rm(this.safePath(objectKey), { force: true });
  }

  private safePath(objectKey: string): string {
    const root = this.root.endsWith('/') ? this.root : `${this.root}/`;
    const target = resolve(this.root, objectKey);
    if (!target.startsWith(root)) throw new NotFoundException('Archivo de referencia no encontrado');
    return target;
  }
}
