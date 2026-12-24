export const ROUTES = {
  home: '/',
  task: '/task/:taskId',
  taskPrefix: '/task/',
  wildcard: '*',
} as const

export const buildTaskPath = (slug: string) => `${ROUTES.taskPrefix}${slug}`
