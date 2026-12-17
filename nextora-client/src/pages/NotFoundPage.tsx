import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="auth-page">
      <h1>404 – No such page</h1>
      <Link to="/">Home</Link>
    </section>
  )
}
