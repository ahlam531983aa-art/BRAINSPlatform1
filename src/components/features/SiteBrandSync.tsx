import { useEffect } from 'react';
import { useSiteSettings } from '@/hooks/useCms';
import { hexToHsl,whiteContrast } from '@/lib/brandColors';
export default function SiteBrandSync(){const {data}=useSiteSettings();useEffect(()=>{for(const [key,variable] of [['brand_primary','--owner-brand-primary'],['brand_accent','--owner-brand-accent']]){const value=String(data?.[key]||'');const hsl=hexToHsl(value);if(hsl&&whiteContrast(value)>=4.5)document.documentElement.style.setProperty(variable,hsl);else document.documentElement.style.removeProperty(variable);}},[data]);return null;}
