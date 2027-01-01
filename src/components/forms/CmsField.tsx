import { useFormContext } from 'react-hook-form';
import { AlertCircle } from 'lucide-react';
interface Props { name:string; label:string; type?:string; multiline?:boolean }
export default function CmsField({name,label,type='text',multiline}:Props){const {register,getFieldState,formState}=useFormContext();const error=getFieldState(name,formState).error;return <label className="cms-field">{label}{multiline?<textarea rows={4} {...register(name)}/>:<input type={type} {...register(name)}/>} {error&&<span className="field-error"><AlertCircle size={16}/>{error.message}</span>}</label>;}
