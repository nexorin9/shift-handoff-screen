import { runCLI } from './cli';
import { getConfig, loadConfigFile } from './config';
import { initCache } from './db';

// Main entry point
function main() {
  console.log('[Main] 护士站交班大屏启动...');

  // Load config file if exists
  loadConfigFile('./data/config.json');

  // Initialize database
  try {
    initCache();
    console.log('[Main] 数据库初始化完成');
  } catch (error) {
    console.error('[Main] 数据库初始化失败:', error);
    process.exit(1);
  }

  // Setup signal handlers for graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n[Main] 收到退出信号，正在关闭...');
    process.exit(0);
  });

  process.on('uncaughtException', (error) => {
    console.error('[Main] 未捕获的异常:', error);
    // Still try to exit gracefully
    process.exit(1);
  });

  // Run CLI
  runCLI();
}

main();