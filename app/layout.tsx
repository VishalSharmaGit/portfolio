import './globals.css'
import {Space_Grotesk,JetBrains_Mono} from 'next/font/google'
const sans=Space_Grotesk({subsets:['latin'],variable:'--font-sans'})
const mono=JetBrains_Mono({subsets:['latin'],variable:'--font-mono'})
export const metadata={title:'Portfolio | AI & Workflow Automation Engineer'}
export default function L({children}:{children:React.ReactNode}){return <html lang="en" className={`${sans.variable} ${mono.variable}`}><body>{children}</body></html>}
