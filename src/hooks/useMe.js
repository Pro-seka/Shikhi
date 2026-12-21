import { createContext, useContext } from 'react'
import { people } from '../utils/uniData.js'

// Who is using the app. The prototype switches between sample people; real sign-in replaces this.
export const Me = createContext(people[0])
export default () => useContext(Me)
