import { Navigate } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'

// Protects /admin pages so only admin users can open them
function Adminroute(props) {
  const store = useStore()

  if (!store.user) {
    return <Navigate to="/login" replace={true} />
  }

  if (!store.isAdmin) {
    return <Navigate to="/" replace={true} />
  }

  return props.children
}

export default Adminroute