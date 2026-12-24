export const ROUTES = {
  home: '/',
  assistant: '/assistant',
  task: '/task/:taskId',
  taskPrefix: '/task/',
  wildcard: '*',
} as const

export const buildTaskPath = (slug: string) => `${ROUTES.taskPrefix}${slug}`
