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
const WorkbenchPage = lazy(() => import('../pages/WorkbenchPage'))
const UnityRoadmapPage = lazy(() => import('../pages/UnityRoadmapPage'))

/** Primary navigation streamlined to 5 focused studio pillars. */
export const appRoutes: AppRoute[] = [
  { path: '/', element: <HomePage /> },
  { path: '/projects', element: <ProjectsPage />, navLabel: '作品' },
  { path: '/projects/:id', element: <ProjectDetailPage /> },
  { path: '/archive', element: <ArchivePage />, navLabel: '文章' },
  { path: '/learn', element: <LearnPage />, navLabel: 'Unity 专栏' },
  { path: '/unity-roadmap', element: <UnityRoadmapPage /> },
  { path: '/workbench', element: <WorkbenchPage />, navLabel: '工作台' },
  { path: '/about', element: <AboutPage />, navLabel: '关于' },
  { path: '/post/:slug', element: <PostPage /> },
  { path: '/unity-daily', element: <UnityDailyPage /> },
  { path: '/quiz', element: <QuizPage /> },
  { path: '/play', element: <PlayPage /> },
  { path: '/play/pong', element: <PongPage /> },
  { path: '/stats', element: <StatsPage /> },
  { path: '*', element: <NotFoundPage /> },
]

export const primaryNavRoutes = appRoutes.filter(
  (route): route is AppRoute & { navLabel: string } => Boolean(route.navLabel),
)
