import type { JobHandlerRegistry } from '../../types';

/**
 * 学生端后台任务注册表（后续由学生端同学在此目录新增知识点提取、双报告生成等任务）
 * 第一阶段先放置基座自检任务 ping_test
 */
export const studentJobHandlers: JobHandlerRegistry = {
  async ping_test({ updateProgress }) {
    await updateProgress(25, '学生测试任务已领取');
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await updateProgress(75, '学生测试任务处理中');
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { pong: true, domain: 'student' };
  },
};
