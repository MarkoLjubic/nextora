import { Link } from 'react-router-dom'
import styles from './NotFoundPage.module.css'

export function NotFoundPage() {
  return (
    <section className={styles.page}>
      <h1>404 – No such page</h1>
      <Link to="/">Home</Link>
    </section>
  )
}
