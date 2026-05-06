import { program } from 'commander';
import { getConfig, mergeArgs, loadConfigFile } from './config';
import { getCache } from './db';
import { DataAggregator } from './engine';
import { getTTSController } from './display/tts';
import { getAudioHelper } from './display/audio-helper';
import { startServer } from './server';
import fs from 'fs';
import path from 'path';

export function runCLI() {
  program
    .name('shift-handoff-screen')
    .description('护士站交班大屏自动刷新看板')
    .version('1.0.0');

  // start command - start the server
  program
    .command('start')
    .description('启动交班大屏服务')
    .option('-p, --port <number>', '端口号', (v) => parseInt(v), 3000)
    .option('-s, --shift <type>', '班次类型 (day/night/evening)')
    .option('-d, --dept <name>', '科室名称')
    .option('-i, --interval <ms>', '刷新间隔(毫秒)')
    .option('--tts', '启用TTS语音播报')
    .option('--no-tts', '禁用TTS语音播报')
    .option('--mock', '使用模拟数据')
    .option('--no-mock', '使用真实数据源')
    .action(async (options) => {
      console.log('[CLI] 启动交班大屏服务...');

      // Merge args with config
      const config = mergeArgs({
        port: options.port,
        shift: options.shift,
        dept: options.dept,
        interval: options.interval,
        tts: options.tts !== undefined ? options.tts : true,
        mock: options.mock !== undefined ? options.mock : true
      });

      console.log(`[CLI] 配置: 端口=${config.port}, 班次=${config.shiftType}, 科室=${config.department}, Mock=${config.mockMode}, TTS=${config.ttsEnabled}`);

      // Initialize database
      const cache = getCache();
      cache.init();
      console.log('[CLI] 数据库初始化完成');

      // Start HTTP server
      startServer(config);
    });

  // query command - query historical records
  program
    .command('query')
    .description('查询历史班次记录')
    .option('-s, --shift <type>', '班次类型 (day/night/evening)')
    .option('-d, --dept <name>', '科室名称')
    .option('-f, --format <format>', '输出格式 (table/json)', 'table')
    .action(async (options) => {
      const config = getConfig();

      console.log(`[CLI] 查询历史记录: 班次=${options.shift || config.shiftType}, 科室=${options.dept || config.department}, 格式=${options.format}`);

      const aggregator = new DataAggregator();
      const items = await aggregator.getItems(options.dept || config.department, options.shift || config.shiftType);

      if (options.format === 'json') {
        console.log(JSON.stringify(items, null, 2));
      } else {
        // Table format
        console.log('\n床号 | 患者姓名 | 类别 | 内容 | 优先级 | 时间');
        console.log('--- | --- | --- | --- | --- | ---');
        for (const item of items) {
          console.log(`${item.bedNumber} | ${item.patientName} | ${getCategoryLabel(item.category)} | ${item.content.substring(0, 30)}... | ${getPriorityLabel(item.priority)} | ${item.time}`);
        }
        console.log(`\n总计: ${items.length} 条`);
      }
    });

  // list command - list current shift todo
  program
    .command('list')
    .description('列出当前班次待办')
    .option('-d, --dept <name>', '科室名称')
    .option('-s, --shift <type>', '班次类型')
    .action(async (options) => {
      const config = getConfig();

      const aggregator = new DataAggregator();
      const items = await aggregator.getItems(options.dept || config.department, options.shift || config.shiftType);

      console.log(`\n=== ${config.department} 交班待办 ===`);
      for (const item of items) {
        const priorityIcon = item.priority === 'HIGH' ? '🔴' : item.priority === 'MEDIUM' ? '🟡' : '🔵';
        console.log(`${priorityIcon} [${item.category}] ${item.patientName} (${item.bedNumber}): ${item.content}`);
      }
      console.log(`\n共 ${items.length} 条待办`);
    });

  // tts-test command - test TTS
  program
    .command('tts-test')
    .description('测试TTS语音播报')
    .action(async () => {
      console.log('[CLI] 测试TTS语音播报...');

      const audioHelper = getAudioHelper();
      if (!audioHelper.isAvailable()) {
        console.log('[CLI] TTS不可用，跳过测试');
        return;
      }

      try {
        await audioHelper.speak('这是一条测试消息。护士站交班大屏语音播报系统正常工作。');
        console.log('[CLI] TTS测试完成');
      } catch (error) {
        console.error('[CLI] TTS测试失败:', error);
      }
    });

  // import command - import data
  program
    .command('import')
    .description('导入数据到缓存')
    .option('-f, --file <path>', '数据文件路径')
    .option('-t, --type <type>', '数据类型 (orders/appointments/billing)')
    .action(async (options) => {
      if (!options.file) {
        console.error('[CLI] 错误: 请指定数据文件路径 (-f, --file)');
        return;
      }

      const dataType = options.type || 'orders';
      console.log(`[CLI] 导入数据: 文件=${options.file}, 类型=${dataType}`);

      try {
        const filePath = path.resolve(options.file);
        if (!fs.existsSync(filePath)) {
          console.error(`[CLI] 错误: 文件不存在: ${filePath}`);
          return;
        }

        const content = fs.readFileSync(filePath, 'utf-8');
        const data = JSON.parse(content);

        const cache = getCache();
        cache.init();

        if (dataType === 'orders') {
          cache.saveOrders(data);
        } else if (dataType === 'appointments') {
          cache.saveAppointments(data);
        } else if (dataType === 'billing') {
          cache.saveBilling(data);
        }

        console.log(`[CLI] 成功导入 ${data.length} 条记录`);
      } catch (error) {
        console.error('[CLI] 导入失败:', error);
      }
    });

  program.parse(process.argv);

  // If no command was provided, show help
  if (!process.argv.slice(2).length) {
    program.outputHelp();
  }
}

function getCategoryLabel(category: string): string {
  switch (category) {
    case 'orders': return '医嘱';
    case 'appointments': return '检查';
    case 'billing': return '欠费';
    default: return category;
  }
}

function getPriorityLabel(priority: string): string {
  switch (priority) {
    case 'HIGH': return '高';
    case 'MEDIUM': return '中';
    case 'LOW': return '低';
    default: return priority;
  }
}