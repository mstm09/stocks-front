import type { ComponentType } from 'react'
import { Navigate, type RouteObject } from 'react-router'
import { Layout } from '@/components/Layout'
import { Loading } from '@/components/Status'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RouteErrorPage } from '@/pages/RouteErrorPage'

/**
 * 画面を、そのURLを開いたときに読み込む（FE-32）。全画面を最初にまとめて読み込まないので、最初の表示が軽くなる。
 * ホーム・ページがない・エラーの画面は小さいので、最初から読み込む。
 */
function page<K extends string>(
  load: () => Promise<Record<K, ComponentType>>,
  name: K,
): () => Promise<{ Component: ComponentType }> {
  return async () => ({ Component: (await load())[name] })
}

/**
 * URLと画面の対応表。画面を増やすときは、ここに1行足す。
 * Layout（共通の枠）の中に、URLに合った画面が入る。
 */
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    // Layout 自体が壊れたときの最後の受け皿（メニューは出せない）
    errorElement: <RouteErrorPage />,
    // 最初に開いた画面を読み込んでいるあいだに出す
    hydrateFallbackElement: <Loading />,
    children: [
      {
        // 各画面のエラーは、ここで受ける。Layout（上のメニュー）は残る（FE-30）
        errorElement: <RouteErrorPage />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'candidates', lazy: page(() => import('@/pages/CandidatesPage'), 'CandidatesPage') },
          { path: 'stocks/:code', lazy: page(() => import('@/pages/StockDetailPage'), 'StockDetailPage') },
          { path: 'market', lazy: page(() => import('@/pages/MarketPage'), 'MarketPage') },
          { path: 'trades', lazy: page(() => import('@/pages/TradesPage'), 'TradesPage') },
          { path: 'trades/:id', lazy: page(() => import('@/pages/TradeDetailPage'), 'TradeDetailPage') },
          { path: 'stats', lazy: page(() => import('@/pages/StatsPage'), 'StatsPage') },
          // 前の「口座」画面のURL。成績の画面へ移す
          { path: 'portfolio', element: <Navigate to="/stats" replace /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]
