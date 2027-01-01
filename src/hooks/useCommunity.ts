import { useQuery } from '@tanstack/react-query';
import { getChallenges,getChallenge,discussion,challengeResults,getGifts,getWinners } from '@/lib/community';
export const useChallenges=(owner=false)=>useQuery({queryKey:['cms','challenges',owner],queryFn:()=>getChallenges(owner),refetchInterval:15000});
export const useChallenge=(id:string)=>useQuery({queryKey:['cms','challenge',id],queryFn:()=>getChallenge(id),enabled:Boolean(id),refetchInterval:15000});
export const useDiscussion=(id:string,owner=false,enabled=true)=>useQuery({queryKey:['cms','discussion',id,owner],queryFn:()=>discussion(id,owner),enabled:Boolean(id)&&enabled,refetchInterval:10000});
export const useChallengeResults=(id:string)=>useQuery({queryKey:['cms','challenge-results',id],queryFn:()=>challengeResults(id),enabled:Boolean(id),refetchInterval:15000});
export const useGifts=(id:string)=>useQuery({queryKey:['cms','challenge-gifts',id],queryFn:()=>getGifts(id),enabled:Boolean(id)});
export const useWinners=(id:string)=>useQuery({queryKey:['cms','challenge-winners',id],queryFn:()=>getWinners(id),enabled:Boolean(id)});
