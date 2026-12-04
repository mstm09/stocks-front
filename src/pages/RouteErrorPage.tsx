import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { Button } from '@/components/ui/button'

/**
 * 画面の組み立て中にエラーが起きたときに出す画面（FE-30）。
 * これがないと、React Router の既定の画面（英語）が出て、上のメニューも消える。
 * routes.tsx で Layout の中に置くので、上のメニューは残り、ほかの画面へ移れる。
 */
export function RouteErrorPage() {
  const error = useRouteError()
  return (
    <div role="alert" className="space-y-3">
      <h1 className="text-xl font-semibold">エラーが起きました</h1>
      <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-destructive">
        {errorText(error)}
      </p>
      <div className="flex items-center gap-4">
        <Button onClick={() => window.location.reload()}>再読み込み</Button>
        <Link to="/" className="text-sm underline underline-offset-4">
          ホームへ戻る
        </Link>
      </div>
    </div>
  )
}

function errorText(error: unknown): string {
  if (isRouteErrorResponse(error)) return `${error.status} ${error.statusText}`
  if (error instanceof Error && error.message) return error.message
  return '原因の分からないエラーです'
}
