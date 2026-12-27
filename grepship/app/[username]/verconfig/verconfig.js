"use client"
import {useState, useEffect} from "react"
import {useRouter} from "next/navigation"
export default function Verconfig({username}){
	const router = useRouter()
	const [otp, setotp] = useState("")
	const [error,seterror] = useState("")
	useEffect(()=>{
		const fetchdata = async ()=>{
			const res = await fetch(`/api/user/${username}/config`)
			const data = await res.json()
			seterror(!data.config ? "You don't have any config to reset" : "")
		}
		fetchdata()
	},[])
	const verotp=async(e)=>{
		e.preventDefault()
		console.log(otp.length)
		if (error){
			return
		}
		if (!otp || otp.length!==6) {
			seterror("Invalid OTP")
			return
		}
		const res = await fetch(`/api/user/${username}/checkotp`, {method:"POST", headers:{"Content-Type": "application/json",}, body:JSON.stringify({otp:otp})})
		const data = await res.json()
		if (data.error){
			alert(data.error)
			router.push(`/${username}`)
		}
		if (data.message){
			alert(data.message)
			router.push(`/${username}`)
		}
		
	}
	return (<div className="pt-50 px-90 pb-20 bg-[#fff8e7] min-h-screen h-auto w-full flex overflow-auto">
		<div className="bg-[#ffffff] w-full rounded-4xl border border-[#e4dfc9] flex justify-center items-center">
			<form className="flex flex-col w-full h-full py-10 px-16 justify-center items-center" onSubmit={(e)=>verotp(e)}>
				<label htmlFor="pin" className="text-4xl w-full font-extrabold text-[#26351f] text-center">Enter your OTP</label>
				<input id="pin" className="mt-5 m-2 pl-2 text-lg w-50 h-10 font-semibold font-['Courier_New',monospace] tracking-wide text-center border border-[#b5c49a] text-[#26351f] focus:outline-none bg-[#f4f7ed] rounded-lg" value={otp} onChange={(e)=>setotp(e.target.value)}/>
				{error && <p className="w-50 h-7 py-1 text-xs text-red-500 border border-red-500 bg-red-300  rounded-lg text-center">{error}</p>}
				<input maxLength={6} className="bg-green-500 h-10 p-2 w-50 rounded-xl mt-5 cursor-pointer" value="submit" type="submit"/>
			</form>
		</div>
	</div>)
}
