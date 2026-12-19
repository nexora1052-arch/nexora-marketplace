// DATA LAYER (prototype). Replace the body of these functions with API calls to a real backend.
// LocalStorage is per-browser, unsecured and NOT shared between users. Never put passwords here.
import {SEED} from '../data/seed'
const K='nexora_db_v1'
export const load=()=>{try{return JSON.parse(localStorage.getItem(K))||SEED}catch{return SEED}}
export const save=db=>{try{localStorage.setItem(K,JSON.stringify(db))}catch{}}
export const uid=p=>p+Math.random().toString(36).slice(2,9)
