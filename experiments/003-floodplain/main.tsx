import { mountFloodplain } from './App'
import './styles.css'

const root = document.getElementById('root')
if (!root) throw new Error('Missing floodplain root')
mountFloodplain(root)
