"use client"
import {useSearchParams} from "next/navigation"
import {useState, useEffect} from "react"
import {UserPlus} from "lucide-react"

export default function Search(){
	const searchParams= useSearchParams()

	const [users, setusers] = useState(null)

	const query = searchParams.get("q") || ""
	useEffect(()=>{
		if (!query) return
		async function fetchdata(){
			const res = await fetch(`/api/search/search?q=${query}`)
			const data = await res.json()
			console.log(data)
			if (data.users.length!==0){
				setusers(data.users)
			}else{
				setusers(null)
			}
		}
		fetchdata()
		
	}, [query])
	const addfriend= async (usr)=>{
		const res = await fetch(`/api/search/addfriend?u=${usr}`)
		const data = await res.json()
		if (!data.success){
			alert("cannot add friend")
		}
	}
	return (
		<div className="pt-30 h-screen w-screen bg-[#fff8e7]">
			{users!==null ? (
				<div className="py-30 px-50 flex flex-col justify-center items-center gap-3">
					{users.map((user, index)=>(
						<div key={index} className="font-bond w-full rounded-xl h-15 bg-[#ffffff] border-2 border-[#e4dfc9] flex items-center">
							<img className="h-10 m-2 rounded-full aspect-square" src={user.profile_pic} alt="user"/>
							{user.username}
							<UserPlus className="relative ml-auto m-5 cursor-pointer" onClick={()=>addfriend(user.username)}/>
						</div>
					))}
				</div>
			) : (<div className="text-3xl text-center w-full h-full flex justify-center items-center">No result found</div>)
			}
		</div>
	)
}
