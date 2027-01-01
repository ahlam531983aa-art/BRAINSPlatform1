import { Navigate,useLocation } from 'react-router-dom';
interface Props {to:string}
export default function CanonicalRedirect({to}:Props){const {search,hash}=useLocation();return <Navigate replace to={`${to}${search}${hash}`}/>;}
