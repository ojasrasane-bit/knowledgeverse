import { createRoot } from 'react-dom/client'
import App from './App'
import { AddBook, Review } from './ui/Contribute'
import './index.css'
createRoot(document.getElementById('root')!).render(location.hash === '#add' ? <AddBook /> : location.hash === '#admin' ? <Review /> : <App />)
