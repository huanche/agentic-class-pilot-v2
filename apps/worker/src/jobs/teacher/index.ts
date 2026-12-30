import type { JobHandlerRegistry } from '../../types';

/**
 * 教师端后台任务注册表（后续由教师端同学在此目录新增造课、教材解析、导出等任务）
 * 第一阶段先放置基座自检任务 ping_test
 */
export const teacherJobHandlers: JobHandlerRegistry = {
  async ping_test({ updateProgress }) {
    await updateProgress(25, '教师测试任务已领取');
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await updateProgress(75, '教师测试任务处理中');
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { pong: true, domain: 'teacher' };
  },
};
