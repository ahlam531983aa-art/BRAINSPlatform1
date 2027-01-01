import { createContext,useContext,type ReactNode } from 'react';
const HomeTitleContext=createContext<string|undefined>(undefined);
interface Props {title?:string;children:ReactNode}
export function HomeTitleProvider({title,children}:Props){return <HomeTitleContext.Provider value={title}>{children}</HomeTitleContext.Provider>;}
export const useHomeTitle=()=>useContext(HomeTitleContext);
