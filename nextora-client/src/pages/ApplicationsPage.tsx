import { Link } from 'react-router-dom'

export function ApplicationsPage() {
  return (
    <section>
      <h1>Applications</h1>
      <ul>
        <li>
          <Link to="/applications/1">Application #1</Link>
        </li>
        <li>
          <Link to="/applications/2">Application #2</Link>
        </li>
      </ul>
    </section>
  )
}
