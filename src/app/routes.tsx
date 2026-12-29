import { lazy, type ReactNode } from 'react'
import HomePage from '../pages/HomePage'

export interface AppRoute {
  path: string
  element: ReactNode
  navLabel?: string
}

const UnityDailyPage = lazy(() => import('../pages/UnityDailyPage'))
const PostPage = lazy(() => import('../pages/PostPage'))
const LearnPage = lazy(() => import('../pages/LearnPage'))
const ArchivePage = lazy(() => import('../pages/ArchivePage'))
const AboutPage = lazy(() => import('../pages/AboutPage'))
const QuizPage = lazy(() => import('../pages/QuizPage'))
const PlayPage = lazy(() => import('../pages/PlayPage'))
const PongPage = lazy(() => import('../pages/PongPage'))
const StatsPage = lazy(() => import('../pages/StatsPage'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'))
const ProjectsPage = lazy(() => import('../pages/ProjectsPage'))
const ProjectDetailPage = lazy(() => import('../pages/ProjectDetailPage'))
const GameUnreleasedPage = lazy(() => import('../pages/GameUnreleasedPage'))
const WorkbenchPage = lazy(() => import('../pages/WorkbenchPage'))
const UnityRoadmapPage = lazy(() => import('../pages/UnityRoadmapPage'))
const InterviewVaultPage = lazy(() => import('../pages/InterviewVaultPage'))

/** 主导航精简聚焦 5 大核心板块，其余深层页面保留可访问路由 */
export const appRoutes: AppRoute[] = [
  { path: '/', element: <HomePage /> },
  { path: '/projects', element: <ProjectsPage />, navLabel: '作品' },
  { path: '/projects/:id', element: <ProjectDetailPage /> },
  { path: '/projects/:id/unreleased', element: <GameUnreleasedPage /> },
  { path: '/archive', element: <ArchivePage />, navLabel: '文章' },
  { path: '/unity-roadmap', element: <UnityRoadmapPage />, navLabel: 'Unity 路线图' },
  { path: '/workbench', element: <WorkbenchPage />, navLabel: '工作台' },
  { path: '/about', element: <AboutPage />, navLabel: '关于' },
  { path: '/learn', element: <LearnPage /> },
  { path: '/post/:slug', element: <PostPage /> },
  { path: '/unity-daily', element: <UnityDailyPage /> },
  { path: '/quiz', element: <QuizPage /> },
  { path: '/play', element: <PlayPage /> },
  { path: '/play/pong', element: <PongPage /> },
  { path: '/stats', element: <StatsPage /> },
  { path: '/interview-vault', element: <InterviewVaultPage /> },
  { path: '*', element: <NotFoundPage /> },
]

export const primaryNavRoutes = appRoutes.filter(
  (route): route is AppRoute & { navLabel: string } => Boolean(route.navLabel),
)
