import { Link, useParams } from 'react-router-dom'

export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>()

  return (
    <section>
      <h1>Application #{id}</h1>
      <Link to="/applications">← Back to applications</Link>
    </section>
  )
}
