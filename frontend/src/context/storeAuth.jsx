import {create} from 'zustand'
const storeAuth = create((set)=>({
    token:null,
    rol:null,
    setToken:(token)=>set({token}),
    setRol:(rol)=> set({rol}),
    clearToken:()=>set({token:null}),

}),
    {name:"auth-token"}
)
export default storeAuth