import fs from 'fs';
import path from 'path';
import { Config } from './types';

const DEFAULT_CONFIG: Config = {
  host: 'localhost',
  port: 3000,
  shiftType: 'day',
  department: '内科',
  refreshInterval: 60000,
  ttsEnabled: true,
  mockMode: true
};

let configInstance: Config = { ...DEFAULT_CONFIG };

export function getConfig(): Config {
  return { ...configInstance };
}

export function loadConfigFile(filePath: string): Config {
  try {
    const absolutePath = path.resolve(filePath);
    if (fs.existsSync(absolutePath)) {
      const content = fs.readFileSync(absolutePath, 'utf-8');
      const jsonConfig = JSON.parse(content);
      configInstance = { ...DEFAULT_CONFIG, ...jsonConfig };
    } else {
      console.log(`[Config] 配置文件不存在: ${absolutePath}，使用默认配置`);
    }
  } catch (error) {
    console.error(`[Config] 加载配置文件失败: ${filePath}`, error);
  }
  return getConfig();
}

export function mergeArgs(args: {
  port?: number;
  shift?: string;
  dept?: string;
  interval?: number;
  tts?: boolean;
  mock?: boolean;
}): Config {
  if (args.port !== undefined) {
    configInstance.port = args.port;
  }
  if (args.shift !== undefined) {
    configInstance.shiftType = args.shift;
  }
  if (args.dept !== undefined) {
    configInstance.department = args.dept;
  }
  if (args.interval !== undefined) {
    configInstance.refreshInterval = args.interval;
  }
  if (args.tts !== undefined) {
    configInstance.ttsEnabled = args.tts;
  }
  if (args.mock !== undefined) {
    configInstance.mockMode = args.mock;
  }
  return getConfig();
}

export function setConfig(config: Partial<Config>): Config {
  configInstance = { ...configInstance, ...config };
  return getConfig();
}

export function resetConfig(): Config {
  configInstance = { ...DEFAULT_CONFIG };
  return configInstance;
}