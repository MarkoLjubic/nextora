import { useAuth } from '../../contexts/AuthProvider'

export function ProfilePage() {
  const { user } = useAuth()

  return (
    <section>
      <h1>Profile</h1>
      <p>Name: {user?.name}</p>
      <p>Email: {user?.email}</p>
    </section>
  )
}
