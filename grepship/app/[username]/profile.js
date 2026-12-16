"use client"
import {useState, useEffect} from "react"
import {notFound} from "next/navigation"
export default function ProfilePage({username}){
	
	const [userdta, setuserdta] = useState(null)
	const [user, setuser] = useState(null)
	
	useEffect(()=>{
		const fetchdata = async ()=>{
			const res = await fetch("/api/auth/me")
			const data = await res.json()
			if (!res.ok){
				console.log(res)
				return
			}
			//console.log(data)
			//console.log(res)
			setuser(data.user)
			//console.log(user)
		}
		fetchdata()
	},[])
	useEffect(()=>{
		const fetchdata= async ()=>{
			const res = await fetch(`/api/users/${username}`)
			const data = await res.json()
			if (!res.ok){
				console.log(res)
				return
			}
			setuserdta(data.user)
		}
	},[username])
	//console.log(username)
	return (
		<div className="pt-50 p-20 bg-[#FFF8E7] min-h-screen h-auto w-full flex overflow-auto gap-5">
			{user?.username === username && (
				<div className="w-1/3 h-full bg-[#ffffff] border border-[#e4dfc9] h-auto rounded-3xl flex flex-col gap-3 min-h-full h-auto">
					<div className="h-12 w-full">Public Profile</div>
					<div className="h-12 w-full">Profile configuration</div>
					<div className="h-12 w-full">Logout</div>
				</div>
			)}
			<div className="flex-1 p-10 px-50 bg-[#ffffff] border border-[#e4dfc9] h-auto rounded-3xl min-h-full h-auto">
				<div className="flex">
					<div><img src={userdta?.profile_pic} alt="user"/></div>
					<div>{username}</div>
				</div>
				<div className=""><div>{userdta?.friends.length()} friends</div></div>

			</div>
		</div>
	)
}
