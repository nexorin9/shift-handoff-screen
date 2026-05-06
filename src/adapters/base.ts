import { IDataAdapter } from '../types';

export abstract class BaseAdapter<T> implements IDataAdapter<T> {
  protected mockMode: boolean = true;

  constructor(mockMode: boolean = true) {
    this.mockMode = mockMode;
  }

  abstract load(): Promise<T[]>;
  abstract transform(data: any[]): T[];
  abstract fetch(department: string, shiftType?: string): Promise<T[]>;

  protected async loadJsonFile<T>(filePath: string): Promise<T[]> {
    const fs = await import('fs');
    const path = await import('path');
    const fullPath = path.resolve(__dirname, filePath);

    if (!fs.existsSync(fullPath)) {
      console.warn(`[BaseAdapter] 文件不存在: ${fullPath}`);
      return [];
    }

    try {
      const content = fs.readFileSync(fullPath, 'utf-8');
      return JSON.parse(content) as T[];
    } catch (error) {
      console.error(`[BaseAdapter] 解析JSON失败: ${fullPath}`, error);
      return [];
    }
  }
}