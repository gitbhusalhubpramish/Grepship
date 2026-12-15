"use client"
import {useState, useEffect} from "react"
export default function ProfilePage({username}){
	
	const [userdta, setuserdta] = useState(null)
	const [user, setuser] = useState(null)
	console.log(username)
	return (
		<div className="pt-50 p-20 bg-[#FFF8E7] h-screen w-full">
			<div>
				<div className="flex">
					<div><img src={userdta?.profile_pic} alt="user"/></div>
					<div>{username}</div>
				</div>
				<div><div>{userdta?.friends.length()} friends</div></div>

			</div>
		</div>
	)
}
